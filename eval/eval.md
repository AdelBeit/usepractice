# Problem description evaluation

If `eval/canonical.json` is missing, create it before rewriting descriptions. Run this from the repository root with the original descriptions checked out.

```bash
yarn eval:snapshot:descriptions --canonical
```

This creates the baseline once. To recover it after editing, copy `eval/snapshot.mjs` into the same path in a temporary checkout of the pre-rewrite commit. Run `node eval/snapshot.mjs --canonical` there and copy the generated `eval/canonical.json` back.

After rewriting, regenerate `eval/current.json` in your working checkout.

```bash
yarn eval:snapshot:descriptions
```

The default command overwrites only `current.json`. Both JSON files are local and group problems by set and slug.

For each problem in `current.json`, one at a time:

1. Find the original using the same set and slug in `canonical.json`.
2. Read the original and current descriptions. Check the starter code when the rewrite omits the component or function name, inputs, or types already supplied there.
3. Compare every original requirement with the rewrite. Check behavior, inputs, output, defaults, edge cases, validation, error messages, keyboard and focus behavior, and accessibility where applicable. Check for added or changed requirements as well as missing ones.
4. Record a result for that problem: pass, or a specific requirement that was lost, changed, added, or is unclear. Include the relevant original and current wording for an issue.
5. Use the problem’s existing context, including its starter code, mock API, and preview, to interpret requirements. Do not expand concise requirements to enumerate hypothetical cases when their meaning is clear in context. If an ambiguity prevents an accurate comparison, or a regression is found, pause and discuss it with the user before continuing.

Evaluate the rewrite against these writing goals as well: group requirements by behavior, state, or step when useful; use short sentences and familiar language; keep descriptions concise and understandable; avoid repeating signatures already clear in the starter code; and do not add features or implementation guidance. Preserve the original requirements even when a shorter description would be possible. Mark a description as **Pass — unchanged** when it is concise and its requirements are clear from the wording and starter code. Pause for ambiguity only if the available context leaves open what a correct solution must do.

After all problems have been reviewed, summarize the results by problem, including any unresolved questions. A semantic review is required; matching words alone cannot establish that requirements were preserved.
