# Sansad Showdown: editable local game project

This project rebuilds the playable local game from recovered JavaScript and a
React interface. The former browser bundle was the recovery input, not a build
dependency of the editable engine. This is recovered source, not the creator’s
original TypeScript, comments, or server project. Some internal names are still
short where their purpose could not be established safely.

## Run it

Use Node.js 22.12+.

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

`npm run game:sync` compiles the source without starting Vite. The normal build
and dev commands run it automatically. Do not edit generated files in
`public/assets/` or root `index.html`; they are ignored by Git and regenerated.

## Edit gameplay

| Feature | File |
| --- | --- |
| React screens, character select, HUD and controls | `src/ui/` and `src/GameShell.jsx` |
| Browser game bootstrap | `src/main.jsx` and `src/engine/document.html` |
| Combat state, CPU and ordinary move timing | `src/engine/runtime/06-move-clips-and-hit-timing.js`, `13-combat-movement-and-scene.js`, and `14-combat-loop-and-cpu.js` |
| Fighter profiles and stats | Search `fighterProfiles` in `src/engine/runtime/` |
| Custom supers, including Dhruv, Deepam, Kenneth and the other custom fighters | `src/engine/runtime/11-custom-fighter-supers.js` |
| Attack input rules and move duration | `src/engine/rules/attack-rules.js` |
| Original cinematic variants loaded on demand | `src/engine/chunks/` |
| Arena geometry and effects | `src/engine/runtime/00-bootstrap-and-campus.js` and `01-arena-layout-and-stage-effects.js` |
| Game stylesheet and static informational pages | `src/engine/styles/game.css` and `src/pages/` |
| Custom models, portraits, and audio mapping | `characters/` and `tools/game-build/fighter-assets.mjs` |

For example, edit Dhruv’s floor effects in `11-custom-fighter-supers.js`, run
`npm test`, and refresh the preview. The generated engine and all recovered
lazy chunks have source maps back to the actual editable files.

`src/engine/files.json` defines section order and the runtime URL for each
chunk. Engine sections share the original module scope and must not be imported
individually. Keep order when adding a section; the source assembler checks
the entire engine as a module before emitting it. Three.js and the Draco
decoder are vendored libraries under `public/assets/`; they are not the game
engine. The older snapshots and patch tools are provenance and rigging
references only; normal development does not execute the mirror installer.

## Limits

Local character selection, stages, controls, and CPU fights run without a
separate game server. Private APIs for sign-in, purchases, matchmaking, and
account sync are not part of the browser source and have not been reconstructed.
This project is kept local.
