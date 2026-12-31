import * as ReduxToolkit from "@reduxjs/toolkit";
import * as ReactQuery from "@tanstack/react-query";
import * as React from "react";
import * as JsxRuntime from "react/jsx-runtime";
import * as ReactDOM from "react-dom";
import * as ReactRedux from "react-redux";
import * as Zustand from "zustand";
import * as ApiControls from "./ApiControls";
import * as mockApi from "./mock-api";
import * as QueryDemo from "./QueryDemo";
import * as RenderCounter from "./RenderCounter";

export const RUNTIME_MODULES: Record<string, unknown> = {
  react: React,
  "react-dom": ReactDOM,
  "react/jsx-runtime": JsxRuntime,
  "@tanstack/react-query": ReactQuery,
  zustand: Zustand,
  "@reduxjs/toolkit": ReduxToolkit,
  "react-redux": ReactRedux,
  "../_lib/mock-api": mockApi,
  "../_lib/ApiControls": ApiControls,
  "../_lib/QueryDemo": QueryDemo,
  "../_lib/RenderCounter": RenderCounter,
};
