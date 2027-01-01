"use client";

import Script from "next/script";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Ref } from "react";
import { FEEDBACK_CHECK_TIMEOUT_MS } from "./constants";
import { TURNSTILE_SITE_KEY } from "./feedback";

type TurnstileOptions = { sitekey: string; size: "flexible"; callback: (token: string) => void; "expired-callback": () => void; "error-callback": () => boolean; "before-interactive-callback": () => void };

declare global {
  interface Window {
    turnstile?: { render: (container: HTMLElement, options: TurnstileOptions) => string; reset: (widget: string) => void; remove: (widget: string) => void };
  }
}

// A token works once. `take` waits for one if the check is not done yet, and `renew` starts a new check.
export type HumanCheckHandle = { take: (signal: AbortSignal) => Promise<string>; renew: () => void };

export type HumanCheckStatus = "checking" | "ready" | "unavailable";

function createTokenSlot(onStatus: (status: HumanCheckStatus) => void) {
  let token = "";
  let deliver: ((token: string) => void) | null = null;

  return {
    put(next: string) {
      if (deliver && next) return deliver(next);
      token = next;
      onStatus(next ? "ready" : "checking");
    },
    take(signal: AbortSignal) {
      return new Promise<string>((resolve, reject) => {
        if (token) {
          resolve(token);
          token = "";
          onStatus("checking");
          return;
        }
        const receive = (next: string) => {
          deliver = null;
          resolve(next);
        };
        deliver = receive;
        signal.addEventListener("abort", () => {
          // By now a later call may be the one waiting.
          if (deliver === receive) deliver = null;
          reject(signal.reason);
        });
      });
    },
  };
}

function createTimeLimit(onExpire: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => clearTimeout(timer);
  return {
    start() {
      stop();
      timer = setTimeout(onExpire, FEEDBACK_CHECK_TIMEOUT_MS);
    },
    stop,
  };
}

// `onStatus` must stay the same function between renders.
export function HumanCheck({ ref, onStatus }: { ref: Ref<HumanCheckHandle>; onStatus: (status: HumanCheckStatus) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const [slot] = useState(() => createTokenSlot(onStatus));
  const [limit] = useState(() => createTimeLimit(() => onStatus("unavailable")));
  const [loaded, setLoaded] = useState(false);

  useImperativeHandle(ref, () => ({
    take: slot.take,
    renew: () => {
      if (!widget.current) return;
      limit.start();
      window.turnstile?.reset(widget.current);
    },
  }), [slot, limit]);

  useEffect(() => {
    limit.start();
    return limit.stop;
  }, [limit]);

  useEffect(() => {
    const { turnstile } = window;
    if (!loaded || !turnstile || !container.current) return;
    const id = turnstile.render(container.current, {
      sitekey: TURNSTILE_SITE_KEY,
      size: "flexible",
      callback: (token) => {
        limit.stop();
        slot.put(token);
      },
      "expired-callback": () => {
        limit.start();
        slot.put("");
      },
      // The person may take a while to click.
      "before-interactive-callback": limit.stop,
      // Turnstile keeps trying by itself, so this can still turn into "ready". True means the error is handled.
      "error-callback": () => {
        limit.stop();
        onStatus("unavailable");
        return true;
      },
    });
    widget.current = id;
    return () => {
      widget.current = undefined;
      turnstile.remove(id);
      slot.put("");
    };
  }, [loaded, slot, limit, onStatus]);

  const fail = () => {
    limit.stop();
    onStatus("unavailable");
  };

  // Next also calls onReady when the form opens again after the script was blocked.
  const onReady = () => (window.turnstile ? setLoaded(true) : fail());

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={onReady} onError={fail} />
      <div ref={container} />
    </>
  );
}
