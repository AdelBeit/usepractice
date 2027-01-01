"use client";

import { runCommand } from "./command-registry";
import { FEEDBACK_ENABLED } from "./feedback";

export function FeedbackFooter() {
  return FEEDBACK_ENABLED ? (
    <footer className="mx-4 border-t border-current/15 py-4 text-sm sm:mx-8 lg:mx-12">
      <button type="button" onClick={() => runCommand("sendFeedback")} className="min-h-11 border-0 px-0 underline underline-offset-2">
        Send feedback
      </button>
    </footer>
  ) : null;
}
