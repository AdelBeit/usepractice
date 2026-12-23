import { resetLayout } from "./tab-layout";
import { resetFiles } from "./useFiles";

// Puts every file back to the starter and closes or reopens tabs as they began.
export function resetProblem(problem: string) {
  resetFiles(problem);
  resetLayout(problem);
}
