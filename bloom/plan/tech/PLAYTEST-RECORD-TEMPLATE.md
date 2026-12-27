# Playtest record template (PR-107 device, PR-109 human, PR-171)

One record per real-device / fresh-player session, filed in the PRD
and PR-171 in the same change. Headless runs are never a playtest.
Validate with `node scripts/playtest-record.mjs <file>`.

- Build tag:
- Device: (model, OS, browser / installed PWA)
- Evidence class: device / fresh-player / Ganesh playtest
- Session minutes:
- First-loop time s: (new players; blank otherwise)
- Tap-success estimate:
- Checklist: pass/fail per item (first tap, sell->buy->plant,
  zoom/pan, sheets, boy contact feel, music, offline reload,
  install, postcard QR scan, save-file share, reduced motion,
  landscape) — counts: pass __ / fail __
- Felt good:
- Confused: (verbatim where possible: what they tapped, expected)
- Flat or janky:
- Changed next: (named fixes, severity P0/P1/P2)
- Verdict: pass / fail / blocked (Ganesh's word for device, OD-10)
