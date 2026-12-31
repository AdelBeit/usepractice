import { configure, getQueriesForElement, prettyDOM } from "@testing-library/dom";
import type { BoundFunctions , queries } from "@testing-library/dom";
import { createElement, useEffect } from "react";
import type { ComponentType, ReactElement, ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";

// What learner code gets for `import ... from "@testing-library/react"`. The real one needs React's `act`, which the production build of React leaves out.
export * from "@testing-library/dom";

type Wrapper = ComponentType<{ children: ReactNode }>;
type RenderOptions = { wrapper?: Wrapper; container?: HTMLElement };

// Longer than the default second, since the slow mock requests take more than that.
const WAIT_TIMEOUT_MS = 5000;

function flush<Result>(run: () => Result): Result {
  let result!: Result;
  flushSync(() => {
    result = run();
  });
  return result;
}

configure({
  asyncUtilTimeout: WAIT_TIMEOUT_MS,
  eventWrapper: flush,
  // The default message includes the whole page's HTML, which is slow to build and hides the reason.
  getElementError: (message) => new Error(message ?? "The element was not found."),
});

const mounted = new Map<HTMLElement, Root>();
let stage: HTMLElement | null = null;

// Where rendered components go. Queries look only in here, so they never match the text of this site.
export function setTestStage(element: HTMLElement | null) {
  stage = element;
}

function getStage() {
  if (!stage) throw new Error("Rendering only works inside a test.");
  return stage;
}

export const screen = new Proxy({} as BoundFunctions<typeof queries>, {
  get: (_target, name) => (name === "debug" ? () => console.log(prettyDOM(getStage())) : Reflect.get(getQueriesForElement(getStage()), name)),
});

export function render(ui: ReactNode, { wrapper, container = getStage().appendChild(document.createElement("div")) }: RenderOptions = {}) {
  const root = mounted.get(container) ?? createRoot(container);
  mounted.set(container, root);
  const show = (next: ReactNode) => flushSync(() => root.render(wrapper ? createElement(wrapper, null, next) : next));
  show(ui);
  return {
    ...getQueriesForElement(getStage()),
    container,
    baseElement: getStage(),
    rerender: show,
    unmount: () => flushSync(() => root.unmount()),
    asFragment: () => document.createRange().createContextualFragment(container.innerHTML),
    debug: () => console.log(prettyDOM(container)),
  };
}

export function renderHook<Result, Props>(useHook: (props: Props) => Result, { initialProps, ...options }: RenderOptions & { initialProps?: Props } = {}) {
  const result = { current: undefined as Result };
  function Hook({ props }: { props: Props }): null {
    const value = useHook(props);
    useEffect(() => {
      result.current = value;
    });
    return null;
  }
  const element = (props: Props): ReactElement => createElement(Hook, { props });
  const { rerender, unmount } = render(element(initialProps as Props), options);
  return { result, unmount, rerender: (props?: Props) => rerender(element(props as Props)) };
}

export async function act<Result>(run: () => Result | Promise<Result>) {
  const result = await flush(run);
  flushSync(() => {});
  return result;
}

export function cleanup() {
  for (const [container, root] of mounted) {
    flushSync(() => root.unmount());
    container.remove();
  }
  mounted.clear();
}
