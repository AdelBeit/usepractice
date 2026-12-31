import * as ReduxToolkit from "@reduxjs/toolkit";
import * as ReactQuery from "@tanstack/react-query";
import * as UserEvent from "@testing-library/user-event";
import * as React from "react";
import * as JsxRuntime from "react/jsx-runtime";
import * as ReactDOM from "react-dom";
import * as ReactRedux from "react-redux";
import * as Zustand from "zustand";
import * as ApiControls from "./ApiControls";
import * as mockApi from "./mock-api";
import * as QueryDemo from "./QueryDemo";
import * as RenderCounter from "./RenderCounter";
import * as TestRunner from "./test-runner";
import * as TestingLibraryReact from "./testing-library-react";

export const RUNTIME_MODULES: Record<string, unknown> = {
  react: React,
  "react-dom": ReactDOM,
  "react/jsx-runtime": JsxRuntime,
  "@tanstack/react-query": ReactQuery,
  zustand: Zustand,
  "@reduxjs/toolkit": ReduxToolkit,
  "react-redux": ReactRedux,
  vitest: TestRunner.vitest,
  "@testing-library/react": TestingLibraryReact,
  "@testing-library/user-event": UserEvent,
  "../_lib/mock-api": mockApi,
  "../_lib/ApiControls": ApiControls,
  "../_lib/QueryDemo": QueryDemo,
  "../_lib/RenderCounter": RenderCounter,
};
