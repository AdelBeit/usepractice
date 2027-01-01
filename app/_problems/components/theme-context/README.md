---
name: ThemeProvider
tier: intermediate
topics: context, effects, localStorage
order: 840
---
`ThemeProvider` and `useTheme()` returning `{ theme, resolvedTheme, setTheme }`.

- `theme` is `"light"`, `"dark"` or `"system"` (default). `resolvedTheme` is `"light"` or `"dark"`, and `"system"` follows `prefers-color-scheme` live.
- `setTheme` saves to `localStorage` (`theme`). Read it after mount and ignore invalid values.
- Set `document.documentElement.dataset.theme` to `resolvedTheme`. `useTheme` outside the provider throws.
