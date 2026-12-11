import type { Metadata } from "next";
import { WarmUp } from "../_lib/WarmUp";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return <WarmUp />;
}
