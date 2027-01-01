# usePractice

React interview coding practice, by Clutch Up.

Pick a component or hook problem, write it in the browser editor, and run it right there. Your code is saved in your browser.

## Run it

```sh
yarn install
yarn dev
```

Other commands: `yarn test`, `yarn lint`, `yarn build`.

## Feedback form

"Send feedback" emails you through Resend, and Cloudflare Turnstile keeps bots out. To send from your own copy, set these in `.env.local`:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | A Resend key that can send |
| `FEEDBACK_TO_EMAIL` | The email address of that Resend account |
| `TURNSTILE_SECRET_KEY` | The Turnstile secret key, or `1x0000000000000000000000000000000AA` to test |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | The Turnstile site key. Not needed for `yarn dev` |

## Problems

Each problem is a folder in `app/_problems/component-practice/`. Authoring notes are in [app/component-practice/README.md](app/component-practice/README.md).

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md): free to use, change and share for noncommercial purposes. Commercial use needs permission.
