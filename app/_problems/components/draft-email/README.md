---
name: DraftEmail
tier: beginner
topics: useState, useEffect
order: 240
---
A textarea and two buttons, `Cancel` and `Send`.

- Save the text to `localStorage` under `draftEmail` as you type. Load it when the component mounts.
- Cancel: clear the textarea and the saved draft.
- Send: add an entry (locale date and content) to a history list below, then clear the textarea and the saved draft.
