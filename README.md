# fullstacktics

Static one-page site for Fullstacktics: AI assistants (RAG over a client's own documents),
WhatsApp/web messaging agents with tool calls, and n8n / Make workflow automation.

Content spec lives in [JOURNEY.md](JOURNEY.md); the visual tokens are the `:root` blocks in `styles.css`.
No build step, no dependencies.

## Theme

Gruvbox, in three modes: **System** (default, follows `prefers-color-scheme`), **Light**, **Dark**.

- `html[data-theme="light" | "dark"]` forces a mode; with no attribute the OS decides.
- The choice is stored in `localStorage.theme`. An inline script in `<head>` applies it before
  first paint, so there's no flash of the wrong theme.
- The header switch is a `role="radiogroup"` with arrow-key support (`assets/site.js`).
- Dark tokens appear twice in `styles.css` (`[data-theme="dark"]` and the
  `prefers-color-scheme: dark` block). Change both together.

## Agent trace

The terminal (`<aside class="trace">`) shows a sample agent run, labelled as an illustration.

- On wide screens (≥1100px) it is pinned in the empty right column. Each
  `<span data-chapter="…">` types out as you scroll toward the section with the matching
  `data-station`, and scrolling back up rewinds it. The hero chapter types itself once on load.
- On narrow screens it sits after the hero and shows the whole run.
- Screen readers get a one-paragraph summary (`#trace-title`); the typed `<pre>` is `aria-hidden`.
- Keep trace lines ≤ 46 characters so they don't wrap on a 390px phone.

## Local preview

```bash
python3 -m http.server 4173
```
