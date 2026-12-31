import { PracticeIndex } from "../_lib/PracticeIndex";

// Reads a cookie, so this route may block instead of showing a fallback.
export const instant = false;

export default function Page() {
  return <PracticeIndex setId="component-practice" />;
}
