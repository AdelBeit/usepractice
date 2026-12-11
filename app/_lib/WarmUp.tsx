"use client";

import { useEffect } from "react";
import { warmUp } from "./warm-up";

export function WarmUp() {
  useEffect(() => {
    warmUp();
  }, []);
  return null;
}
