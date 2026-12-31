// @vitest-environment node
import path from "node:path";
import { expect, it } from "vitest";
import { getProblems } from "./problems";
import { readSolution, readStarter } from "./starter-files";

it("gives learners the real code of shared files, never a link or a version number", () => {
  for (const { slug, entry } of getProblems("projects")) {
    const dir = path.join(process.cwd(), "app/_problems/projects", slug);
    for (const { name, text } of [...readStarter(dir, entry), ...(readSolution(dir, entry) ?? [])]) {
      expect(text, `${slug}: ${name}`).not.toMatch(/-shared\/|\.v\d+"/);
    }
  }
});
