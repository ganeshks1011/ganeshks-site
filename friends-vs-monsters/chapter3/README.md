# Friends Versus Monsters — R3F + Rapier refactor

Chapters 1+2 parity build; Chapter 3 plugs in here once Bujji designs it.
v10 vanilla build stays live at `/friends-vs-monsters/` until this passes
parity + touch tests and Bujji playtests it at `/friends-vs-monsters/chapter3/`.

Stack: Vite, strict TypeScript, React 19, three, @react-three/fiber,
@react-three/drei, @react-three/rapier (WASM physics), zustand.
ACES tone mapping, soft shadows, local Poly Haven HDRI (no runtime CDN).

## Run / build / verify
```bash
npm install
npm run dev          # local dev server
npm run typecheck    # strict TS, no any
npm run lint         # eslint, zero warnings
npm run build        # vite build + publish index.html/assets into chapter3/
npm run test:e2e     # headless Chromium: stages, movement, touch, save migration
```

## Where things live
See `../ARCHITECTURE.md` (module map, state flow, save format),
`../CONTEXT.md` (Bujji's design rules + bug history), `../AGENTS.md`
(stack, asset and coding rules). Chapter 3 = new file in `src/stages/`
plus a stage name in `src/constants.ts`; do not invent its design.
