# Project challenges

> For each challenge, write a concise first-person STAR story for interview preparation. State the context and goal, then explain the options considered, the chosen approach, and why. Include a concrete outcome or lesson, and mark ongoing work accurately. Use **Situation:**, **Task:**, **Action:**, and **Result:**. Keep it easy to scan and grounded in what actually happened.

## Improving problem descriptions with AI

**Situation:** The practice descriptions were intentionally short, but some were hard to follow.

**Task:** Improve clarity across the problem set without manually rewriting every description or losing requirements.

**Action:** I developed an AI prompt that organizes each problem around its behavior while keeping it concise. I then built an **AI eval** to check the rewrites. A deterministic script captures the original and current descriptions by problem, and the eval directs AI to compare them one at a time. I use findings to improve the prompt and eval as the work progresses.

**Result:** The snapshot and eval workflow is in place. An early comparison caught a rewrite that didn’t explicitly say to pass the **trimmed text** to `onSave`. The broader rewrite and evaluation are still in progress.

## Designing a reusable shortcut system

**Situation:** The practice editor needed keyboard shortcuts across many components, and I expected to keep adding more.

**Task:** Design shortcuts so that adding one is cheap, and its behavior and displayed label can't drift apart.

**Action:** I centralized shortcuts in two shared parts. One list defines each command: its name, its keys and when they apply. One registry tracks which commands the current page can run. A component registers a handler for a command when it appears and is removed when it goes away, so it never deals with keyboard events itself. A single page-wide listener matches each key press against the list and runs the registered handler. The command palette, help screen and tooltips read the same list, so they always show the real keys. Having one entry point also made page-wide rules simple: a dialog can block every shortcut except the one that closes it.

**Result:** Adding a shortcut takes one entry in the list and one registration in the component that handles it. The help screen picks it up automatically, and components stay free of key-handling code.

## Updating a problem without breaking saved work

**Situation:** Learners' code is saved in their browser, with no account or server copy. When I changed a problem's starter files, old saved files could mix with new starter files, and newly added files never reached anyone who had already started.

**Task:** Make sure everyone gets a working version of an updated problem, without building a sync system for a rare event.

**Action:** I compared four designs. Remembering which starter files a learner deleted covered only part of the problem. Storing only the learner's changes on top of the starter, as VS Code does with settings, and a three-way merge would both keep more work, but could still leave files that don't fit together. Copying the starter once would never deliver updates. I chose the simplest rule that always leaves a working problem: if the starter changed, start fresh from the new one. Each problem stores a short fingerprint of its starter, so a change resets only that problem. I chose a small, fast hash over SHA-256, because the browser's SHA-256 is asynchronous and the editor reads saved files synchronously. A rare collision only means someone keeps the old starter.

**Result:** A problem can be updated at any time, with no migration code and no versions to track by hand. The tradeoff is deliberate: a learner loses unfinished work on a problem that changed, and nothing else.

## Making the command palette easy to extend

**Situation:** The command palette could search problems in the current set, but there was no quick way to reach another set. It also had to handle several kinds of rows, such as commands, themes and problems, and each new kind made its main component longer.

**Task:** Add set switching without crowding the results, and keep the palette simple as more kinds of rows are added.

**Action:** My first idea was to search every problem in every set, but that would fill the results with problems from sets the learner isn't using. I chose one "Change set" command per set instead, and hid the current one. For the code, I compared keeping everything in the palette, moving the row builders out, and having every command build its own rows. The last was the most flexible, but more structure than two kinds of rows needed. I moved the rows out, and gave each kind one small definition that says how to recognize it and what to do when it's picked.

**Result:** Switching sets takes one step from anywhere. A new kind of row is a builder and one definition, and the palette no longer needs to know what each row does.

## Splitting a large change into reviewable steps

**Situation:** Moving a set of drills to a new problem format touched the data format, the editor and the problems themselves. AI agents wrote the code, and it was too much to review as one change.

**Task:** Break it up so that I could understand and approve every step.

**Action:** I split the work by dependency: shared groundwork first, then the features built on it, then the problems that use them. When agents started building several steps in parallel, I had the work redone in order, because each step relied on decisions that could still change in review.

**Result:** I could change an early decision before later steps were built on it. I also learned to state the order of work when I hand it to agents.

## Reviewing AI-written code by risk

**Situation:** AI agents were producing more code than I could read line by line. Tests catch broken behavior, but not a poor design choice or a decision I never asked for.

**Task:** Spend my review time on the parts that matter, without approving the rest blindly.

**Action:** I set up a review agent that looks for decisions instead of bugs. It compares each change with what I asked for, reports what I didn't approve, and ranks it by risk and by the cost to change it. I decide what to fix.

**Result:** I review a short, ranked list instead of every line, and still make the calls that shape the product. It found problems that no test had caught, such as pages briefly showing the wrong file names while loading.

## Removing state that never changes

**Situation:** Each practice problem has a Solution tab that runs the finished answer in a live preview. While reviewing its code, I noticed the solution's files were kept in React state, even though nothing ever updated them. I asked why.

**Task:** Find out what the state was for, and whether there was a simpler way.

**Action:** The preview rebuilds whenever it receives a new files object, even if the contents are the same. Creating that object during render would rebuild the preview on every render, so state was being used only to hold on to one copy. I first asked about moving it above the component, but each problem has different files, so they aren't known there. Then I looked at preparing it on the server, which already reads the solution files, and passing it in as a prop. I chose that.

**Result:** The component receives its files ready to use and has no state to explain. The preview rebuilds only when it is given new files. I now ask whether a value can change before putting it in state.

## Automating performance checks on every PR

**Situation:** The practice site should feel instant, but nothing measured its speed. A change could slow a page down and nobody would notice until a learner did.

**Task:** Show the speed of the pages each PR changes, with numbers I can trust, in a check fast enough to run on every PR.

**Action:** I first chose what to measure. The main number is how long until typing works in the editor, because that is when a learner can start. Around it I kept the standard metrics that each explain a different kind of slowness: when the first and main content show, how long the page is blocked, how fast the server answers, and how much the layout shifts. Lighthouse covers those, and a small browser script times the typing.

Then I decided how many page loads those numbers needed. The first version made 156 loads and took 17 minutes, so I made each group of loads justify itself:

- **Three loads per page instead of five.** One load can be slow by chance, and the middle of three ignores it. Every group of three from the first run's five desktop loads gave nearly the same middle value.
- **At most two problems per PR.** When more change, the check picks the two with the most changed lines, so the choice is always the same and favors the riskiest pages.
- **Three pages for shared code.** Problem pages performed almost the same, so the problem list and two problems that load differently cover the rest.
- **Four typing loads on one problem.** Typing times vary the most, so they get an extra load, but every problem uses the same editor.
- **Phone only for shared code, on one page.** This is a desktop product, and phone loads were the slowest to run.
- **No comparison with the live site.** It doubled every load, while a fixed goal for each metric already shows whether a page is fast enough. A manual run covers any live page.

I kept first and repeat visits separate, because the browser cache changes the result, and showed the full range next to each middle value.

**Result:** The largest check went from 156 loads to 29, and a PR that changes one problem needs 14. Every PR that changes the app gets a comment with its page speeds and a warning on anything over its goal, so I see a slow page before it ships. The lesson was that more measurements don't make a check better. Each one should be able to change a decision.
