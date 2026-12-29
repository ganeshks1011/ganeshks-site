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
cards present.

## v2 (2026-12-28, same day)

Ganesh steers: support HEIC, support auto crop, remove the site
header, highlight local-only. Shipped: header removed from this page;
black "100% local" banner under the headline; HEIC/HEIF decode with
native decode first and a lazy-loaded vendored heic2any fallback
(1.3 MB, only fetched for HEIC files browsers cannot open); auto crop
on photo load and via button, using lazy-loaded vendored pico.js +
facefinder cascade (241 KB), re-applied on country/document change
until the user drags/zooms manually; India passport now exports the
Passport Seva 630x810 px upload size with an 80-85% face guide, and
Singapore exports 400x514 px.

Verified headless, no page errors: a real 600x800 HEIC converted
on-device and downloaded as a 630x810 JPG; auto crop found the face
in two real portraits and landed the crown on the guide line for
India passport, then re-lined-up on switching to US. The HEIC sample
has no face and correctly fell back to manual crop. Real-iPhone check
still owed (pinch, camera capture, HEIC from Photos, download).

V2 reviewer: mobile 7.5/10, desktop 7/10, no P0. P1s fixed: banner
copy cut to two short lines and full container width, duplicate
"No upload" eyebrow removed, desktop download row sticky. Rejected:
small brand breadcrumb (Ganesh asked for the header gone), desktop
step numbers (photo-first is deliberate, badges carry order), spec
note bold (already title-only).
