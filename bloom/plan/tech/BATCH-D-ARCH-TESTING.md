# Batch D disposition — architecture/testing (2026-12-27)

Scope: PR-090..110, PR-142, PR-143, PR-150, PR-155, PR-164,
PR-165, PR-171. Lane: tests/, scripts/, docs, package.json,
src/core/, src/gallery/ only. No commit, no deploy, no build bump.
Evidence class: headless/code only. Device/player rows stay owed.

| PR | Disposition | Evidence / blocker |
|---|---|---|
| PR-090 stack | fixed (gate) | arch-audit pins majors + Pixi v7 API ban; chunk naming left to coordinator build |
| PR-091 preload | partial | deploy-check asserts preload=2/gameplay=4 sheets + precache; honouring preload `false` in initPixi is app-lane, owed |
| PR-092 deps | fixed (gate) | runtime=pixi.js only, dev allowlist, @pixi/ui|sound import ban |
| PR-093 components | fixed in lane | boundary ratchet (195), gallery split uiCards.ts, gallery factory coverage incl. Dog + Indicator factories |
| PR-094 contract | fixed in lane | UIComponentBase.setInterval + ControllerBase.scheduleInterval registries; timer-site ratchet for legacy owners; migrating legacy timers is owner-lane |
| PR-095 inheritance | covered | core unit tests: lifecycle/component/controller/facing |
| PR-096 any shims | ratcheted | any=1940, __raw per-file baselines (21 files); grew +3 any during parallel batches, re-baselined and flagged; zero needs owner lanes |
| PR-097 clean code | gate + core cleanup | TODO/FIXME owner ban; format.ts constants/readable, injected clock |
| PR-098 graphics | gate | bare removeChildren ban; destroy idempotence tested |
| PR-099 agent arch | gate | LLM endpoint/agent-invoke ban in arch-audit; no surface built |
| PR-100 typecheck | gate | ci-gates arch+typecheck+unit before e2e; .github workflow call is coordinator (repo root) |
| PR-101 build-check | fixed in lane | deploy-check: bundle hashed, assets name+size, HTML, SW tag, precache entries, manifest sheets; wired into ci build-check |
| PR-102 e2e matrix | extended | 360/430 width checks, HUD/word budgets, headless frame median; tap-accuracy/update-flow still owed |
| PR-103 visual | extended | visual-diff --strict; baselines NOT seeded (human review owed), gate advisory |
| PR-104 unit | extended | core + arch suites wired into test:unit; test:coverage script added |
| PR-105 100-plot | blocked | scripted pass exists; human real-device run + normal-speed segment owed (PR-107/151) |
| PR-106 deploy | tooling fixed | bump-build dry-run/--write all 4 tag homes; tag consistency in arch-audit; commit/push/live = coordinator |
| PR-107 iPhone | blocked | template + validator ready; real-iPhone checklist owed, Ganesh verdict OD-10 |
| PR-108 disposition | fixed | this table |
| PR-109 human visual | partial | landscape 844x390 + dog facings in components e2e; 5 naive players owed; gallery visual change needs reviewer loop (parent) |
| PR-110 shipped state | partial | headless gates only; device owed, no deploy in this batch |
| PR-142 animation | partial | headless median frame <=50ms check; device fps/feel owed |
| PR-143 clarity | fixed (gate) | HUD+chrome <=25%, words <=20 e2e; FOMO copy ban in arch-audit |
| PR-150 phase 0 | partial | gates/docs match code in lane; first-action + device confirmation owed |
| PR-155 phase 5 | blocked | sequencing: after Phase 4 decision; proposal template enforces before/after fields |
| PR-164 discovery | fixed | discovery-audit per-level table, DISCOVERY-AUDIT.md, ci gate; played check owed |
| PR-165 scope creep | fixed | PROPOSAL-TEMPLATE.md gate fields, arch-audit asserts template |
| PR-171 playtest record | tooling fixed | PLAYTEST-RECORD-TEMPLATE.md + validator (headless rejected); first real record owed |

## Explicit blocked evidence needed

1. Real iPhone (PR-107/105/110/142/150): checklist in template,
   verdict Ganesh OD-10. Headless frame/budget numbers are not fps
   or feel proof.
2. Five naive players (PR-109): first-action protocol, records via
   playtest template.
3. Visual baselines (PR-103): human review of tests/visual/, then
   `node tests/visual-diff.mjs --update`; switch ci to --strict.
4. Reviewer loop for gallery change (Dog row, indicators, uiCards
   split): capture card-animals/card-garden after components run,
   independent reviewer, P0/P1 disposition. Builder cannot self-review.
5. Owner-lane code: preload-false handling (PR-091), legacy timer
   migration (PR-094), any/__raw zero (PR-096), .github workflow
   calling `npm run ci` (PR-100/106).
6. Integration re-measure: ratchet baselines were measured while
   parallel batches edited src/; re-run `npm run audit` after merge
   and lower baselines if counts fell. Do not raise without naming
   the change that grew them.
