---
name: AutosaveNote
tier: intermediate
topics: forms, effects, debounce, async
order: 860
---
Show a textarea labeled `Note` and a `<p role="status">` for save status.

- **Before editing** — Show `Saved`. Do not save on mount.
- **While typing** — Show `Unsaved changes`. Call `save(text)` 800 ms after the last keystroke.
- **Saving** — Show `Saving…`, then `Saved` on success if the text hasn’t changed. A late response must not overwrite a newer one.
- **Failure** — Show `Save failed` and a `Retry` button.
