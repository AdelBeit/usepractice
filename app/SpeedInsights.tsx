"use client";

import { SpeedInsights as VercelSpeedInsights } from "@vercel/speed-insights/next";

// Automated speed checks and the preview frame inside a problem page are not visits.
const isVisit = (url: string) => !navigator.webdriver && !new URL(url).pathname.endsWith("/preview");

export function SpeedInsights() {
  return <VercelSpeedInsights beforeSend={(event) => (isVisit(event.url) ? event : null)} />;
}
