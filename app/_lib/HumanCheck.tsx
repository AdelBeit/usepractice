"use client";

import Script from "next/script";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Ref } from "react";
import { TURNSTILE_SITE_KEY } from "./feedback";

type TurnstileOptions = { sitekey: string; size: "flexible"; callback: (token: string) => void; "expired-callback": () => void };

declare global {
  interface Window {
    turnstile?: { render: (container: HTMLElement, options: TurnstileOptions) => string; reset: (widget: string) => void; remove: (widget: string) => void };
  }
}

// A token works once. `take` waits for one if the check is not done yet, and `renew` starts a new check.
export type HumanCheckHandle = { take: (signal: AbortSignal) => Promise<string>; renew: () => void };

function createTokenSlot() {
  let token = "";
  let deliver: ((token: string) => void) | null = null;

  return {
    put(next: string) {
      if (deliver && next) deliver(next);
      else token = next;
    },
    take(signal: AbortSignal) {
      return new Promise<string>((resolve, reject) => {
        if (token) {
          resolve(token);
          token = "";
          return;
        }
        deliver = (next) => {
          deliver = null;
          resolve(next);
        };
        signal.addEventListener("abort", () => {
          deliver = null;
          reject(signal.reason);
        });
      });
    },
  };
}

export function HumanCheck({ ref }: { ref: Ref<HumanCheckHandle> }) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const [slot] = useState(createTokenSlot);
  const [loaded, setLoaded] = useState(false);

  useImperativeHandle(ref, () => ({
    take: slot.take,
    renew: () => {
      if (widget.current) window.turnstile?.reset(widget.current);
    },
  }), [slot]);

  useEffect(() => {
    const { turnstile } = window;
    if (!loaded || !turnstile || !container.current) return;
    const id = turnstile.render(container.current, { sitekey: TURNSTILE_SITE_KEY, size: "flexible", callback: slot.put, "expired-callback": () => slot.put("") });
    widget.current = id;
    return () => {
      widget.current = undefined;
      turnstile.remove(id);
    };
  }, [loaded, slot]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setLoaded(true)} />
      <div ref={container} />
    </>
  );
}
