"use client";

import { Component, createElement, useEffect, useRef } from "react";
import type { ComponentType, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import type { UserModule } from "./user-module";

class PreviewBoundary extends Component<{ onError: (error: Error) => void; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

// Its own React root, so a crash in learner code shows in the result panel without Next's dev overlay recording it.
export function IsolatedPreview({ Harness, userModule, onError }: { Harness: ComponentType<{ userModule: UserModule }>; userModule: UserModule; onError: (error: Error) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const reportError = useRef(onError);

  useEffect(() => {
    reportError.current = onError;
  });

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    const child = document.createElement("div");
    parent.appendChild(child);
    const root = createRoot(child, {
      onCaughtError: () => {},
      onUncaughtError: (error) => console.warn("Preview crashed:", String(error)),
    });
    root.render(
      <PreviewBoundary onError={(error) => reportError.current(error)}>
        {createElement(Harness, { userModule })}
      </PreviewBoundary>,
    );
    return () => {
      setTimeout(() => {
        root.unmount();
        child.remove();
      });
    };
  }, [Harness, userModule]);

  return <div ref={host} data-learner-preview />;
}
