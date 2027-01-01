"use client";

import { Description, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { X } from "lucide-react";
import { Suspense, use, useId, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { BlockingDialog } from "./BlockingDialog";
import { useCommand } from "./command-registry";
import { APP_ID, APP_NAME, FEEDBACK_CODE_MAX_LENGTH, FEEDBACK_EMAIL_MAX_LENGTH, FEEDBACK_MESSAGE_MAX_LENGTH } from "./constants";
import { copyText } from "./copy-text";
import { FEEDBACK_ENABLED, feedbackText } from "./feedback";
import type { FeedbackRequest } from "./feedback";
import { HumanCheck } from "./HumanCheck";
import type { HumanCheckHandle, HumanCheckStatus } from "./HumanCheck";
import { takeScreenshot } from "./page-screenshot";
import { getSet, listPath, problemKey } from "./problem-set";
import type { SetId } from "./problem-set";
import { recentIssues } from "./recent-issues";
import { sendFeedback } from "./send-feedback";
import type { SendResult } from "./send-feedback";
import { readSavedCode } from "./useFiles";
import { useToast } from "./useToast";

const FIELD = "w-full rounded border border-current/50 bg-(--background) px-3 py-2 text-base";

const FALLBACK_BUTTON = "min-h-11 rounded border border-current/50 px-4 text-sm";

const ERRORS: Record<Exclude<SendResult, "sent">, string> = {
  failed: "Your feedback could not be sent. Your message is still here, so you can try again.",
  limited: "You can send feedback once every 10 minutes. Your message is still here, so you can try again later.",
};

const CHECK_UNAVAILABLE = "The check that keeps bots out could not load, so feedback can't be sent right now. An ad blocker may be stopping it.";

// The page as it was when the form opened.
type PageDetails = Pick<FeedbackRequest, "page" | "issues" | "code"> & { screenshot: Promise<string | null> };

function readPage(set: SetId): PageDetails {
  const page = location.pathname;
  const slug = page.slice(listPath(getSet(set)).length + 1).split("/")[0];
  return { page, issues: recentIssues(), code: readSavedCode(problemKey(set, slug)).slice(0, FEEDBACK_CODE_MAX_LENGTH), screenshot: takeScreenshot() };
}

function SaveScreenshotButton({ screenshot }: { screenshot: PageDetails["screenshot"] }) {
  const image = use(screenshot);

  function save() {
    const link = document.createElement("a");
    link.href = `data:image/jpeg;base64,${image}`;
    link.download = `${APP_ID}-screenshot.jpg`;
    link.click();
  }

  return (
    <button type="button" onClick={save} disabled={!image} title={image ? undefined : "No screenshot to save"} className={FALLBACK_BUTTON}>
      Save screenshot
    </button>
  );
}

// `encodedEmail` is in every page's HTML, so it is base64 to hide it from bots that collect addresses. It is not a secret.
export function FeedbackDialog({ set, encodedEmail }: { set: SetId; encodedEmail?: string }) {
  const id = useId();
  const humanCheck = useRef<HumanCheckHandle>(null);
  const [details, setDetails] = useState<PageDetails | null>(null);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "retrying" | SendResult>("idle");
  const [check, setCheck] = useState<HumanCheckStatus>("checking");
  const { show, node: toast } = useToast();
  const retrying = status === "retrying";
  const sending = status === "sending" || retrying;

  const submitOff = sending || check !== "ready" || message.trim() === "";

  useCommand("sendFeedback", () => setDetails(readPage(set)), FEEDBACK_ENABLED);

  // What was typed is kept, so closing the form by accident loses nothing.
  function close() {
    if (sending) return;
    setDetails(null);
    setStatus("idle");
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!details || !humanCheck.current || submitOff) return;
    const trap = String(new FormData(event.currentTarget).get("trap") ?? "");
    setStatus(status === "failed" ? "retrying" : "sending");
    const result = await sendFeedback({ ...details, screenshot: await details.screenshot, message, email, trap }, humanCheck.current);
    if (result === "sent") setMessage("");
    setStatus(result);
  }

  async function copyFeedback() {
    if (!details) return;
    const text = feedbackText({ ...details, message, email }, navigator.userAgent);
    const copied = await copyText(details.code ? `${text}\n\nCode:\n${details.code}` : text);
    show(copied ? "feedback copied" : "could not copy", copied);
  }

  // The box stays while trying again, so the form does not jump and a second failure is announced too.
  const notice = retrying ? "Sending it again..." : sending ? null : check === "unavailable" ? CHECK_UNAVAILABLE : status === "failed" || status === "limited" ? ERRORS[status] : null;

  const fallbackEmail = encodedEmail && (retrying || (!sending && (check === "unavailable" || status === "failed"))) ? atob(encodedEmail) : null;

  return (
    <BlockingDialog open={details !== null} onClose={close} className="relative z-40">
      <DialogBackdrop className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="relative w-full max-w-lg rounded-xl bg-(--background) p-6 shadow-2xl">
          <DialogTitle as="h2" className="mb-4 text-lg font-semibold">
            Send feedback
          </DialogTitle>
          <button
            type="button"
            onClick={close}
            disabled={sending}
            aria-label="Close"
            title="Close"
            className="absolute right-3 top-3 flex size-11 items-center justify-center rounded border-0 p-0 hover:bg-current/10"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
          {status === "sent" ? (
            <p role="status">Your feedback was sent. Thank you!</p>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-message`}>Message</label>
                <textarea
                  id={`${id}-message`}
                  aria-describedby={`${id}-attached`}
                  data-autofocus
                  required
                  rows={5}
                  maxLength={FEEDBACK_MESSAGE_MAX_LENGTH}
                  readOnly={sending}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className={FIELD}
                />
                <Description id={`${id}-attached`} className="text-sm opacity-80">
                  {details?.code
                    ? "Your code, a screenshot of this page and any recent errors will be sent with your message."
                    : "A screenshot of this page and any recent errors will be sent with your message."}
                </Description>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-email`}>Email (optional, if you want a reply)</label>
                <input
                  id={`${id}-email`}
                  type="email"
                  pattern=".+@.+\..+"
                  title="An address like name@example.com"
                  autoComplete="email"
                  maxLength={FEEDBACK_EMAIL_MAX_LENGTH}
                  readOnly={sending}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={FIELD}
                />
              </div>
              <input name="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
              <HumanCheck ref={humanCheck} status={check} onStatus={setCheck} />
              <div className={`grid transition-[grid-template-rows] duration-250 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none ${notice ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                {/* The padding leaves room for focus rings, which would be cut off. */}
                <div className="-m-1 flex min-h-0 flex-col gap-4 overflow-hidden p-1">
                  <div role="alert">
                    {notice ? (
                      <div className={`flex flex-col gap-2 rounded border p-3 text-sm ${retrying ? "border-current/30" : "border-(--error)/50 bg-(--error)/10"}`}>
                        <p className="grid *:[grid-area:1/1]">
                          <span>{notice}</span>
                          {/* Holds the height of the longer text, so the form does not move. */}
                          {retrying ? <span className="invisible">{ERRORS.failed}</span> : null}
                        </p>
                        {fallbackEmail ? (
                          <p>
                            You can also email it to{" "}
                            <a href={`mailto:${fallbackEmail}?subject=${APP_NAME}%20feedback`} className="break-all underline underline-offset-2">
                              {fallbackEmail}
                            </a>
                            .
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  {fallbackEmail ? (
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void copyFeedback()} className={FALLBACK_BUTTON}>
                        Copy feedback
                      </button>
                      <Suspense>{details ? <SaveScreenshotButton screenshot={details.screenshot} /> : null}</Suspense>
                    </div>
                  ) : null}
                </div>
              </div>
              {/* Not `disabled`, which would drop the keyboard focus while sending. */}
              <button type="submit" aria-disabled={submitOff} className="min-h-11 self-end rounded border border-current/50 px-4 aria-disabled:cursor-not-allowed aria-disabled:opacity-50">
                {sending ? "Sending..." : check === "checking" || check === "needs-click" ? "Checking..." : status === "failed" ? "Try again" : "Send feedback"}
              </button>
            </form>
          )}
          {toast}
        </DialogPanel>
      </div>
    </BlockingDialog>
  );
}
