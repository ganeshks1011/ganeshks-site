# Homepage / city / levels / daily / PWA / slip / poster

Local server only, nothing staged/committed/deployed. No service
worker, no account.

## Homepage
Title (gold SLIP / white LINE), one-line goal, 3 icon chips
(Swipe to turn / Break sight / Garage hides), chase hero card
(square thumb crop + city car preview), collapsed Map row
(city + Lx + cleared/100), daily chip, install button (only
when Android prompt available or iOS), dynamic Start
("Continue Seattle L17" / "Start Paris L1"). Zero-state hidden:
no streak/ghost/cleared text at zero. Evidence
evidence/homepage-390.png (previous played Paris wins).

## City sheet + levels
Tap Map -> vertical scroll list, 14 cities with level,
cleared/100, progress bar, Last played / Nearest tags. Order:
previous played, then nearest (timezone), then registry.
Below: L1-L100 grid for picked city, locked disabled with lock,
cleared check, boss every 10, current highlighted; picking a
level remembers it per city and updates Start. Unlocks +
lastLevel persist in each city's own save; previous played
city saved on human level start and wins next boot.
Evidence city-sheet-390.png, level-grid-390.png.

## Progression L21-L100
Campaign generated to 100/city (L6-20 table unchanged).
District-of-5 sawtooth, boss every 10, theme districts cycle
(one-way/camera/garage/night), police skill scales with caps
(reaction floor 0.13, cone cap 165, mistake floor 0.025,
count cap 6, radio/heat floors), alternate exit on district
tests. Balance at high levels is unproven by playtest; caps
keep it from extrapolating linearly.

## Daily + share
Daily = date-hash fixed city + level (1-40) + seed, same for
everyone that day, tappable chip starts it. Share URL now
carries &seed=; boot parses map/level/seed and Start uses it.

## PWA / install / after-level
manifest.webmanifest (standalone, theme #070d18), icons
192/512/maskable/apple-touch from poster chase crop, theme +
apple metas. Android beforeinstallprompt captured; iOS
instructions sheet (Share -> Add to Home Screen); hidden when
standalone. After finishing a level: dismissible save prompt
once ever via localStorage slipline-install-prompt-seen.
Evidence install-ios-390.png; prompt visible in slip shot.

## Busted slip
100dvh sizing, safe-area padding, sticky button row,
short-viewport compaction, showResult auto-scrolls to buttons.
Evidence ../slipline-busted-slip/evidence/busted-toolbar-390.png
at 390x734 (844 minus 110px Safari toolbar): slip + prompt +
Retry/Share/Home all visible, button bottom 707 < 734.

## Poster round-04
Recaptured staged chase with current cars, tighter crop
(zoom 3.35), darker roads, wet sheen, deeper shadows, stronger
headlight pool, gold SLIP / white LINE matching home.
Static 1200x630 + animated GIF/WebP installed to
games/slipline/share/, square thumb 640 for homepage card.
Evidence ../slipline-poster/round-04/evidence/ (poster,
contact sheet, capture).
