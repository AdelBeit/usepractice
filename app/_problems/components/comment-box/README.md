---
name: CommentBox
tier: intermediate
topics: useActionState, form elements
order: 620
---
Use `useActionState` with a form action.

- A form with a text input named `comment` and an `Add` button.
- A valid submit appends the comment to a `<ul>` of `<li>`s and keeps the earlier ones.
- An empty or whitespace-only submit shows `Comment cannot be empty` and leaves the list alone.
- Before the first submit there are no comments and no error.
