---
name: AppShell
tier: intermediate
topics: state, effects, localStorage, document title
order: 420
---
A small app frame.

- A header button `Toggle sidebar`, and a sidebar `<nav>` with `Home`, `Reports` and `Settings` buttons. The current one has `aria-current="page"`.
- The main area shows an `<h2>` with the current page (Home first), and `document.title` is `{page} | Shell`.
- Save the sidebar state in `localStorage` (`shellSidebar`). Closed means the nav is not rendered. Escape closes it.
