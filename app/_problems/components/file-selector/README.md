---
name: FileSelector
tier: intermediate
topics: useState
order: 630
---
Prop `root`: a tree of `{ id, name, children? }` (a node with `children` is a folder).

- Show the tree. Clicking a folder expands or collapses it.
- Every folder and file has a checkbox.
- Checking a folder checks everything inside it. Unchecking it unchecks everything inside.
- A folder is checked only while all its children are. Unchecking any child unchecks the folder.
