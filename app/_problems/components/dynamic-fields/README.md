---
name: InviteForm
tier: intermediate
topics: forms, lists, validation
order: 920
---
Prop `onSubmit`, called with `{ email, role }[]`.

- A form `Invite teammates`. Each row has `Email 1`, `Role 1` (Viewer or Editor) and a `Remove 1` button (disabled with one row left).
- `Add another` appends a row (max 5). `Send invites` submits.
- Validate: each email is valid and unique (ignore case), with `Row 2: enter a valid email` or `Row 3: duplicate email`. Then `Sent 3 invites` (`Sent 1 invite` for one).
- Removing a middle row keeps the other rows' text.
