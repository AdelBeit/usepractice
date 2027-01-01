---
name: TagInput
tier: intermediate
topics: forms, lists, keyboard
order: 770
---
Props `initialTags`, `max` (5) and `onChange`.

- An input labeled `Add tag`. Enter or a comma adds a trimmed, lowercased tag. Ignore empty and duplicate tags. Enter never submits a surrounding form.
- Each tag has a `Remove {tag}` button (`aria-label`). Backspace on an empty input removes the last tag.
- At `max` the input is disabled and `Limit of 5 tags reached` shows.
