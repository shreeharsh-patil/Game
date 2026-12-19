# Sansad Showdown — Latest Live Mirror

Static mirror of the latest live deployment of **Sansad Showdown**
(<https://fightkaro.com/>, checked 17 Dec 2026), wrapped in a minimal Vite
project so it can be developed, checked, built and deployed as a static site.

The game itself is the upstream pre-built bundle (Vite + TypeScript +
Three.js), copied byte-for-byte from the live site. The original source is not
available; all game logic lives in the minified, content-hashed chunks under
`public/assets/`.

## What is in the mirror

| Part | Location | Notes |
|---|---|---|
| Main bundle | `public/assets/main-_enmwo5C.js` | Game logic, minified / pre-built. |
| Stylesheet | `public/assets/main-DMmy6fBF.css` | Minified CSS. |
| Shared chunks | `public/assets/types-BcWGTVRW.js`, `rooms-gTsKdpkn.js`, `three-JO4bes34.js` | Roster/types, rooms helpers, vendored Three.js. |
| Lazy chunks | `public/assets/*.js` | Loaded on demand; names are baked into `__vite__mapDeps`. |
| Audio / video / media | `public/assets/*` | 181 files total in `assets/` (hashed mp3, mp4, jpg, Draco decoder, etc.). |
| Models | `public/models/*.glb`, `public/models/mobile/*.glb` | 23 desktop + 23 mobile GLBs (20 roster fighters + `bull1`, `s400`, `shepherd` props). |
| Portraits | `public/faces/*.webp` | 20 faces. |
| Art | `public/art/nirmala.webp`, `public/art/mobile/nirmala.webp` | Nirmala super-move art. |
| Fonts | `public/fonts/*` | 5 local webfont files. |
| Pages | `index.html`, `about.html`, `how-to-play.html`, `fighters.html`, `faq.html`, `privacy.html`, `contact.html`, `delete-account.html` | Static site pages; links use clean URLs. |
| PWA / metadata | `public/sw.js`, `public/manifest.webmanifest`, icons, `robots.txt`, `sitemap.xml` | Service worker caches hashed `/assets/*` and `?v=`-versioned models/faces/art/fonts. |

Total: **271 files** in the mirror (identical to the live site minus the
Cloudflare-injected analytics beacon script, which is stripped from every HTML
file).

### Roster (20 fighters)

`modi`, `rahul`, `didi`, `trump`, `yogi`, `nitin`, `mbapu`, `ravi`, `lalu`,
`amit`, `dhruv`, `putin`, `kim_jong_un`, `melodi`, `hitler`,
`queen_elizabeth`, `akhilesh`, `vijay`, `amitabh`, `samay`.

## Project layout

```
index.html              clean copy of the latest live index.html
public/                 all other mirrored files, served at / unchanged
  assets/ models/ faces/ art/ fonts/ *.html icons sw.js manifest ...
tools/check-mirror.mjs  pre-build reference verifier
tools/add-character.mjs LEGACY — see "Legacy tooling"
tools/hash-assets.mjs   LEGACY — see "Legacy tooling"
characters/             old custom-fighter source (not in the latest mirror)
dist/                   output of npm run build
vercel.json             clean URLs, cache + security headers
```

`public/` does **not** contain `index.html`; the root `index.html` is the Vite
entry and is copied into `dist/` on build. Everything else in `public/` is
copied verbatim.

## Running and building

```sh
npm install          # installs Vite (only dev dependency)
npm run check        # verify every HTML/CSS/JS reference resolves in public/
npm run dev          # Vite dev server
npm run build        # check-mirror + vite build -> dist/
npm run preview      # serve dist/ locally
```

`npm run build` runs `tools/check-mirror.mjs` first. It currently verifies
~334 references: HTML `src`/`href`, CSS `url()`, literal `/assets/` paths,
relative chunk imports, model/face/art paths, and that every roster id has a
desktop model, mobile model and portrait. It deliberately skips the legacy
un-hashed paths `/assets/sfx/*`, `/assets/voice/*` and
`/assets/style-clips/*` that are still referenced inside the bundle but return
404 on the live site as well.

### Important: do not rename chunks

The upstream bundle already content-hashes every chunk name, and lazy imports
and `__vite__mapDeps` hard-code those exact names. Renaming files in
`public/assets/` breaks dynamic imports. Do **not** run `tools/hash-assets.mjs`
on this mirror and do not run any other asset-renaming step. If the game bundle
itself is ever edited, either keep the filename (and rely on the service
worker's build-version invalidation / normal cache revalidation) or update every
in-bundle reference at the same time.

## Backend / API limitation

The live game talks to a backend that is not part of the static site:

- `/api/auth` (Google sign-in)
- `/api/profile` (cloud profile sync)
- `/api/coins` (coin balance / sync)
- `/api/pay` (payments / shop purchases)
- `/api/room/ws` (online friend rooms)
- `/api/mm/*` (ranked matchmaking)

None of these are proxied or emulated here. Offline/guest play works: local
versus, character select, styles preview, fights, audio, models and the static
information pages all load from the mirror. API calls return 404 and the game
degrades to guest/offline behaviour; the only expected console errors in
preview are those 404s (e.g. `/api/profile?action=start`,
`/api/coins?action=start|sync`, `/api/auth?action=nonce`). Online rooms, ranked,
Google sign-in, purchases and cloud sync require the original backend.

## Service worker and deployment

`public/sw.js` is the upstream service worker verbatim. It caches same-origin
hashed `/assets/*` and versioned `/models|faces|art|fonts|video` requests,
always fetches pages from the network, and never touches `/api`.

`vercel.json` enables `cleanUrls` / `trailingSlash: false`, sets immutable
one-year cache headers on `/assets`, `/models`, `/faces`, `/art`, `/fonts`,
`no-cache` on `/sw.js`, and basic security headers. `npm run build` produces a
self-contained `dist/`; copy `vercel.json` alongside it for Vercel, or deploy
`dist/` to any static host (configure clean URLs there if you want `/about`
instead of `/about.html`).

## Decoded source (for reading)

`D:\Game\_decoded\` contains Prettier-formatted copies of all 25 JS chunks,
the CSS and the 8 HTML pages, plus `sw.js`. The main bundle becomes ~45,500
readable lines with character configs, API endpoints and fight/super logic
intact. It is a beautified version of the minified bundle — names are still
mangled and original TypeScript/comments are unrecoverable — and it is for
reading/searching only; `public/` and `dist/` still use the untouched minified
files. See `D:\Game\_decoded\README.md` for the line-number index.

## Legacy tooling (previous recovered build)

The previous Nov 2026 recovered build and the custom fighter work were
archived before installing the latest mirror:

- `D:\Game\_archive\custom-build-2026-12-15\` — old build with the `custom`
  fighter (`main-ckQCYBpM.js`, `custom.glb`, `custom-mobile.glb`,
  `custom.webp`, `custom-voice.mp3`).
- `D:\Game\_archive\pre-latest-root\` — old root snapshot.
- `D:\Game\_latest\` — clean latest live mirror (source of truth for the
  files copied into `public/` and the workspace root).
- `D:\Game\` root — synced latest static site (same files as `public/` plus
  root `index.html` and `vercel.json`).

`tools/add-character.mjs` and `tools/hash-assets.mjs` in this project target
the **old beautified bundle** (`main-B8x0sGzM.js`), not the latest minified
chunks. Their anchors do not match the new bundle, and the latest build has no
`custom` fighter. They are kept only for reference/archival reasons; see the
banner comments at the top of each file. `characters/custom/` and
`characters/custom.json` are likewise old source files not present in the
latest mirror and not included in `dist/`.

(The old recovered-build instructions — beautified `main-B8x0sGzM.js`,
`rooms-CRfnBsqC.js`, `three-BbEF-ZsN.js`, editing anchors for adding
characters — no longer apply to the latest mirror.)
