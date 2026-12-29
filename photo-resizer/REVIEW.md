# Photo Resizer review

Built 2026-12-28. Free passport/visa photo resizer, all countries
(198 entries incl. Hong Kong, Taiwan, Kosovo, Palestine), processed
on-device with Canvas. No upload, no account.

## Reviewer loop

Round 1 (independent reviewer, screenshots 390x844 + 1280x900): 6.0/10.
P0s: add-photo below fold on mobile; sample did not fit head guide;
desktop step order 1-3-2; presets conflicted with country selection;
slider thumb/value mismatch. All fixed: shorter hero, presets and
download options collapsed, guide oval endpoints on crown/chin lines,
sample framing computed from the selected spec, sticky download rail,
chip highlights when it matches the country size, zoom range 50-250%.

Round 2 (fresh reviewer): 7.2/10, no P0. P1s fixed after: badge row
removed, oval side arcs removed (crown/chin/centre lines only),
state-neutral India/Canada/UAE notes, desktop photo column first and
sticky with viewport-capped canvas, mobile nav Bio clip hidden under
480px, control grid labels shortened and Change photo demoted.

Rejected with evidence: default-country complaint (screenshots used
?country=IN and ?country=US deep links, no location detection);
site-wide header tap targets (shared library, out of scope here).

## Verified

Headless Chromium flow, no page errors: 198 countries; India visa
exports 600x600 JPG; 60 KB limit honoured; Canada passport 591x827
and 4x6 print sheet download; custom 1080x1080 px; home and projects
cards present. Real-iPhone check still owed (pinch, camera capture,
HEIC decode, download to Files/Photos).
