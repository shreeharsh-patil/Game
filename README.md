# Sansad Showdown: customized browser game

This repository contains a playable Vite project built around a pinned, compiled
snapshot from [FightKaro](https://fightkaro.com/) with a React UI and separately maintained custom
fighters, moves, and local arena changes. It does **not** contain the original
unminified engine source or the original backend.

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

In the local game, use **J** to jab, **K** for a heavy attack, and **L** or **Space**
for a super with full Shakti. Local loopback hosts keep the full roster and
stage picker, including PCCE GOA. The existing hosted configuration shows
the custom roster. Online matchmaking, purchases, account login, and cloud
sync are not provided by this repository.

## Where to make changes

| Change | Edit |
| --- | --- |
| Menus, controls, and HUD | React components in `src/ui/`; engine startup in `src/main.jsx` |
| About, help, FAQ, privacy, and other information pages | React components in `src/pages/`, pre-rendered to HTML |
| Fighter name, stats, or roster integration | The fighter's `tools/*-roster.mjs`; Deepam is in `tools/game-build/deepam-roster.mjs` |
| Super-move animation, timing, or effects | The fighter's move file in `tools/` (for example `dhruv-encore.js`) and the associated `tools/test-*.mjs` |
| GLB, portrait, or sound mapping | `tools/game-build/fighter-assets.mjs` and the source assets in `characters/` |
| Stage and lighting | `tools/pcce-stage.js`, `tools/install-campus.mjs`, and `tools/game-build/visual-effects.mjs` |
| Order of bundle integration | `tools/game-build/assemble.mjs` |

The React shell renders the screens once before the compiled engine starts.
Combat, rendering, live HUD updates, and roster selection state still belong to
the existing engine. Keep its IDs and data attributes stable when editing JSX.

Do not hand-edit the generated information pages under `public/`,
`index.html`, or the two generated JS bundles under
`public/assets/`. Make the change in an editable module, then regenerate:

```sh
npm run game:sync
npm test
npm run build
git diff --stat
```

Commit the generated changes along with the source change. This keeps the
published game usable without running the assembly tool at runtime. The checks
fail if any generated file differs from the pinned input and current sources.
The assembly step validates models and produces matching cache versions for the
entry script, lazy import alias, and service worker. It does not read a parent
folder, fetch the live site, or change the network protocol.

The small upstream snapshot under `vendor/fightkaro/` is immutable input. The
other upstream runtime chunks and stock media are under `public/`. Their hashed
filenames are used by lazy imports; do not rename them. Historical rig exports
under `characters/` are retained for editing and comparison. Only files
selected in the fighter-assets manifest enter the custom runtime build.

This separates everything we can maintain directly from the compiled engine.
A full native refactor of the engine itself requires the original source, or
a separate reimplementation with gameplay parity tests.
