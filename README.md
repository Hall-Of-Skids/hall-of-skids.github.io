# doxbin

A doxbin-style pastebin. Dark, mono, red — paste, share, view.

Static site, no backend: pastes are stored in the browser's `localStorage`. Deployable to GitHub Pages as-is. No seeded pastes — the shelf starts empty.

## Pages

| File | What it does |
|---|---|
| `index.html` | Paste listing, search, counts |
| `new.html` | Create a paste (title, optional author, content) |
| `paste.html?id=<id>` | View a paste, copy, raw view |
| `rules.html` | Site rules |
| `404.html` | Not-found page |

## How it works

- `js/app.js` holds a tiny store (`localStorage`, key `doxbin.pastes.v1`)
- IDs are 8 chars from a crypto-random alphabet
- View counts increment on view
- Raw mode is `paste.html?id=<id>&raw=1` — chrome hidden, content only
- Content cap: 512 KB, validated on submit
- All rendering uses `textContent`, so paste content cannot inject HTML

## Deploy

Push to GitHub, then **Settings → Pages → Source:** `main`, `/ (root)`.

Live at `https://<user>.github.io/doxbin/`.

## Swap in a real backend

The store is three functions in `js/app.js`: `loadDb`, `saveDb`, `newId`. Point them at an API (fetch on load, POST on create) and the UI needs no changes.

## License

MIT
