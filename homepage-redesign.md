# Homepage redesign plan

A calmer problem list with more personality: numbered titles, quiet tags, tag filters and a textured background that follows the theme. No card grid, no side panels.

## Today

- `/` redirects to `/component-practice?set=component-practice`, rendered by `app/component-practice/page.tsx` in a `max-w-2xl` `<main>`.
- `ProblemList` (`app/_lib/ProblemList.tsx`) draws each problem as its own bordered row: checkbox, `12. Name`, then the topics as one truncated string.
- Component practice has 108 problems in three tiers, with 83 different topics. Drills is one untitled list on the same page.
- `body` is set to Arial in `app/globals.css`. Geist is loaded in `app/layout.tsx` but nothing uses its variables.

## Changes

### 1. List and rows

- Wrap the tiers in one solid panel: `rounded-xl border border-current/10 bg-(--panel)`.
- Drop each row's border and the `gap-2`. Highlight on hover and keyboard focus: `hover:bg-current/[0.04] focus-within:bg-current/[0.06]`.
- Add a thin line after every tenth row: `[&:nth-child(10n):not(:last-child)]:border-b border-current/10`.
- Show the number as `String(number).padStart(3, "0")` in small muted mono. Titles stay the strongest thing in the row. Numbers count across the whole set, so a tier can skip some.
- Keep topics small, muted and unboxed, truncated as now. Keep the checkbox and the line-through for done problems.

### 2. Tag filter chips

- New client component, `app/_lib/ProblemFilter.tsx`, inside `DoneProvider`. It takes `set` and `sections`, holds the selected tags and renders the chips and the tier sections.
- Chips sit above the panel. Show the 8 most common topics of the current set, with a "More" toggle for the rest.
- Chips are toggle buttons with `aria-pressed`. Selecting several shows problems that match any of them.
- While filtering, add "Showing 12 of 108" next to the done count, and hide empty tiers.
- Put the filtering function in `app/_lib/problem-set.ts`, splitting `item.tags` on `", "`, with tests in `problem-set.test.ts`.

### 3. Fonts

- Space Grotesk for titles, Space Mono (400 and 700) for numbers and tags.
- Load both with `next/font/google` in `app/component-practice/page.tsx`, so the editor pages don't change.

### 4. Background and theme tokens

Theme colors live in `THEMES` in `app/_lib/themes.ts`, and `themeCss()` turns them into CSS variables.

- Add `pattern` and `panel` to `ThemeColors`, to `PAGE_TOKENS` (otherwise they come out as `--syn-pattern` and `--syn-panel`) and to all six themes.
- Add a dot grid in `app/globals.css`, on a full-height wrapper around the homepage's `<main>`, not on `body`:

```css
.home-bg {
  min-height: 100dvh;
  background-color: var(--background);
  background-image: radial-gradient(var(--pattern) 1px, transparent 1px);
  background-size: 16px 16px;
}
```

Starting values, to be tuned by eye:

| Theme | `pattern` | `panel` |
| --- | --- | --- |
| GitHub Light | `#d8dee4` | `#ffffff` |
| GitHub Dark | `#21262d` | `#161b22` |
| One Dark Pro | `#3b404b` | `#2e333d` |
| Dracula | `#3c3f51` | `#2f3140` |
| Tokyo Night | `#2a2c3d` | `#1f2030` |
| Solarized Light | `#e4dcc3` | `#fffbef` |

A separate `panel` token is needed because the existing `surface` is darker than the page in several themes, so it would look sunken.

## Order of work

Each step can ship on its own: theme tokens and background, then panel and rows, then fonts, then filtering.

## Checks

- `yarn lint`, `yarn test`, `yarn build`.
- Look at all six themes, on a phone-width screen and by keyboard.
- Text on `--panel` stays readable in every theme, including the muted tags.

## Open questions

- Fonts: Space Grotesk with Space Mono, or Recursive (casual axis), or plain Inter with JetBrains Mono?
- Background: dot grid, or noise grain? Grain needs an SVG `feTurbulence` used as a mask over `--pattern`, because an SVG background image can't read CSS variables.
- Should several selected tags match any of them (planned) or all of them?
- Is 8 chips plus "More" right? Should overlapping topics (`state` and `useState`, `effects` and `useEffect`, `hooks` and `custom hook`) be merged first?
- Should the selected tags be kept in the URL, so a filtered list survives a reload?
