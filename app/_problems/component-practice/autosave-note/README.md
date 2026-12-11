---
name: AutosaveNote
tier: intermediate
topics: forms, effects, debounce, async
order: 860
---
Prop `save: (text) => Promise<void>`.

- A textarea labeled `Note` and a `<p role="status">`: `Saved`, then `Unsaved changes` as you type.
- 800 ms after the last keystroke call `save(text)`. Status `Saving…`, then `Saved` (only if the text didn't change meanwhile).
- On failure: `Save failed` and a `Retry` button. A late old response must not overwrite a newer one. No save on mount.
