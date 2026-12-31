---
name: ImageUploader
tier: advanced
topics: File API, drag and drop, discriminated unions, AbortController, cleanup
order: 1080
---
Props `upload(file, { onProgress, signal })` (returns `Promise<{ url }>`), `maxFiles` (3) and `maxSizeKb` (200).

**Choosing files**
- A drop zone `<label>` says `Drop images here or click to choose`. It has a hidden `<input type="file" multiple accept="image/*">` labeled `Choose images`.
- While files are dragged over it, show `Release to upload`, with no flicker when the pointer crosses its children.
- Each new batch replaces a `role="alert"` list of messages: `{name} is not an image`, `{name} is over 200 KB`, and `Only 3 images allowed` (once per batch) when the list already holds `maxFiles` files. The rest of the batch is still added.

**Uploads**
- Each file is an `<li>` with a thumbnail (`alt` is the name, from `URL.createObjectURL`), its name and a status: `Waiting`, `Uploading 40%`, `Uploaded`, `Failed: {message}` or `Canceled`. Model the status as a discriminated union.
- Run at most 2 uploads at once, in list order. A finished, failed or canceled upload frees its slot for the next waiting file.
- `Cancel {name}` (waiting or uploading) aborts through `signal`. `Retry {name}` (failed or canceled) goes back to waiting. `Remove {name}` is always there, and it aborts a running upload. An abort is never a failure.
- Revoke a preview URL when its file is removed. On unmount, abort every running upload, revoke every preview and set no state afterward.
