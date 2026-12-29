# Project challenges

## Making concise problems easier to understand

### Challenge

The practice problems were intentionally short, but some compressed several states and actions into a single sentence. In the InlineEdit exercise, for example, the description moved between viewing, editing, saving, and cancelling without clearly separating those modes. That made it harder to understand what to build.

### Approach

I chose to organize each description around its behavior, state, or steps when that makes it easier to read. I kept the descriptions concise and retained details such as validation, keyboard controls, focus, and accessibility. I also checked the starter code before repeating component names, props, or types that were already visible there.

I considered using a component-and-props line at the start of every problem. Some problems already communicate their inputs more clearly in their existing text, and others supply them in the starter code, so I chose the opening individually for each problem.

### Protecting requirements

Rewording can make a requirement less precise. An early InlineEdit rewrite said to call `onSave` when the value changed, but did not explicitly state what to pass. I revised it to say that `onSave` receives the trimmed text. The lesson was to check function arguments as well as whether a function is called.

To support that review, I captured the original descriptions in a canonical JSON snapshot grouped by problem set and slug. A script generates a separate current snapshot after edits. The evaluation compares each current description with its original one problem at a time, checking for lost, changed, or added requirements. It uses the starter code, preview, and mock API for context, and pauses for discussion when an ambiguity prevents an accurate comparison.

I considered a fully automated comparison, but a simple script can pair descriptions without deciding whether different wording preserves their meaning. The semantic comparison remains a separate review. The snapshot and description work is in progress on the `codex/description-eval` branch.
