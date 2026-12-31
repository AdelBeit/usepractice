# Component practice

react practice problems

- `starter.txt` is plain text, so it may be broken.
- `solution.tsx` is linted and type-checked. `rootDirs` in `tsconfig.json` makes its `../_lib` imports resolve, so a new problem set needs an entry there.
- A file that several parts of a project share lives in `app/_problems/projects/<project>-shared/`. Each part keeps a one-line `export * from` file that picks the version, and the learner sees the real code. `git grep restaurant-bill-shared/` lists which part uses what.
- `order` in a problem's frontmatter sets its number, so leave gaps.
- `demo: true` in the frontmatter adds an "Open the demo" button that runs the solution without showing its code.
- No tests: follow each problem's labels literally.
- `next dev` Strict Mode runs renders and mount effects twice. `app/_lib/RenderCounter.tsx` counts commits instead.
- A new library or `_lib` helper has no editor types until `app/api/ts-types/packages/route.ts` lists it.
