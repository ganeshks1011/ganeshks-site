# Comic quality spec

Date: 28 Dec 2026.
This spec replaces transcript-based council scoring.
Use it to decide: ship, rewrite, or remove a comic on ganeshks.com.

## 1. What a good comic is

Funny = relatable + surprise + safe.

- Relatable: the reader thinks "that is me" in one second.
- Surprise: the last panel breaks the pattern the first panels built.
- Safe: something goes wrong, but nobody is really harmed.
  Too safe is boring. Too real is uncomfortable.

A smile is good. A laugh is a bonus.
Most good strips earn a knowing smile and a share, not a loud laugh.

## 2. The two gates

A comic must pass both gates. Fail one gate: rewrite or remove.

Gate 1, relatable to a larger crowd:

- The crowd is general adult internet users.
- The crowd is not developers, AI-news readers, or a subculture.
- The reader must recognise the situation with no setup.

Gate 2, earns a real smile:

- Funniness median 7 or more in image-only review (section 4).
- The story lands. The reader can retell it correctly.
- A laugh is a bonus. A polite smile alone does not pass.

## 3. Scoring rubric

Each reviewer scores each comic on five items.

Funniness, 0 to 10:

- 8: would send it to a friend.
- 7: knowing smile, would share it. This is the pass mark.
- 5: polite smile. Not enough.
- 3: does not land.

Relatability, 0 to 10, plus a recognised-by estimate:

- 10: almost everyone has lived this.
- 7: most phone and office adults recognise it at once.
- 5: one subculture recognises it.
- 3: insiders only.
- Recognised-by: the share of a general crowd, in percent,
  who would recognise the situation at once.

Lands: yes or no. One "no" fails the comic.

Retell: the reviewer retells the story in their own words,
from the image alone. A wrong or confused retell fails the comic.

Reaction: laugh, smile, or neither. Record the split.
Do not call smiles laughs in reports.

### Thresholds

Remove the comic if any of these is true:

- Median relatability is 5 or less.
- Median recognised-by is under 40 percent.
- 2 of 3 reviewers vote remove for niche-ness.
- Funniness median is under 7 after the loop in section 5.
- Any reviewer retell is wrong, or lands is no.

Borderline relatability (median 6, recognised-by 40 to 60 percent)
keeps the comic only if it passes the funniness gate.

## 4. Image-only verification

Review the image. Never review the transcript.

- Give each reviewer only the cropped strip image.
- Use a neutral file name, for example `comic-01.png`.
- Do not give the title, slug, date, extra line, concept,
  trend brief, alt text, or prior scores.
- Crop out page chrome, navigation, and buttons.
  The strip panels are the comic.
- Use 2 or 3 fresh reviewers per comic per round.
- Use reader lenses, for example: general phone user,
  non-tech parent, office worker who does not follow AI news.
  Lenses are instructions. The image stays clean.
- One confused reader fails the comic. Do not average it away.
- Score the extra line only after the strip verdict, or not at all.
  The extra line must not rescue a strip that does not land.

Why: on 28 Dec 2026, transcript scoring gave funniness 7.1 to 7.7.
Image-only review of the same comics gave mostly 5 to 6.5.
In 48 image-only reads there were 0 laughs, 38 smiles, 10 neither.
Transcript scoring inflates. Image review does not.

## 5. Per-comic loop

Run this loop for each comic. Keep a record per comic.

1. Audit: image-only review (section 4).
2. Feedback: name the exact panel, line, or prop where it dies.
   Generic notes do not count. "Sharpen the punchline" is not feedback.
3. Improve: rewrite or redraw in response to the feedback.
4. Re-audit: fresh reviewers, image only, no prior versions.
5. Repeat to a maximum of 3 rounds.

Rules:

- Ship only a version that passes both gates.
- Never ship a rewrite that scores worse than the current version.
- After 3 rounds with no pass: remove the comic,
  or record a named stop with the remaining defect.
- Comics that pass round 1 still get feedback recorded,
  and one improvement check. Do not skip them.
- Comics Ganesh supplied: flag with evidence, do not rewrite silently.
  Removal needs his word.

## 6. Craft rules

- One idea per comic. If it needs explaining, it dies.
- Specific beats general. "2:47 AM" beats "late at night".
- The final panel shows absurd behaviour.
  It does not state the thesis.
- Escalation is causally clear. Each panel follows from the last.
  A random jump reads as noise, not surprise.
- The title must not spoil the punchline.
- The extra line is a second payoff. It never rescues the strip.
- Dialogue uses contractions. People speak like people.
  Simplified Technical English must not leak into speech.
- Nothing comes after the punchline.
- Share test: would a reader send it to a friend and say "this is you"?
- The comic explains itself. No transcript is needed.

## 7. Art rules

- Wobbly hand-drawn stick figure: round head, small hair tuft,
  dot eyes, simple smile.
- Blue shirt `#2e86ab` is the only colour.
  Everything else is black ink on white, greys allowed.
- Full-length black trousers.
- Legible at 390 px phone width.
- It is always clear who speaks.
- Props are readable at strip size. If a prop needs a label
  to be understood, redraw the prop.
- No emoji icons.

## 8. Worked examples, 28 Dec 2026

Pass both gates:

- The bottom: relatability 9, recognised-by 85 percent,
  funniness 7.5. Late-night phone scrolling, "2:47 AM".
  Specific, universal, behaviour in the last panel.
- Verified human: relatability 8, recognised-by 80 percent,
  funniness 7. "Prove you are human" checks need no setup.

Borderline, kept on funniness:

- Easier: relatability 6, recognised-by 55 percent, funniness 7.
- Recovery: relatability 6, recognised-by 45 percent, funniness 7.

Fail, niche:

- Summer 2019: relatability 3, recognised-by 20 percent.
  RAM prices need insider knowledge. Removed.
- Until Friday: relatability 4, recognised-by 25 percent.
  Admin access permissions are not a larger-crowd situation. Removed.

Fail, relatable but not funny:

- Tucked in: relatability 7, recognised-by 65 percent, funniness 5.
  Removed. Relatable alone does not pass.

Fail, unclear:

- Right of way: funniness 4. The pedestrian appears only in
  panel 3. The apology target is unclear. Removed.
- Approve, first version: "We're a bakery now", then
  "We're a funeral home now", with no cause between them.
  The jump read as random. Ganesh did not understand it.
- Easier, the rewrite: the Approve button grows from desk size
  to floor size. Ship the update, delete the backups, sell the house.
  Each step follows from the last click. Funniness 5 to 7. Kept.

Result of the 28 Dec 2026 cull: 16 comics to 5.
Survivors: Easier, Recovery, Verified human, Premium simplicity,
The bottom.

## 9. Reader feedback

- Every comic reader has Funny / Not funny vote buttons.
- One vote per comic per device. The vote can change.
- The archive page shows per-comic counts. That is the results view.
- Vote data can reopen a keep or remove decision.
- Small samples are signal, not verdict.
  Do not remove or restore a comic on a handful of votes.

## 10. Removal mechanics

- Add the slug to `REMOVED_SLUGS` in `comics/build_comics.py`.
- Keep the comic data and scenes in source. Removal is reversible.
- The removed URL redirects to `/comics`.
- Archive, navigation, random, feed, sitemap, and vote counts
  show survivors only. Renumber survivors, keep dates and order.
- Update the homepage strip and minis to survivors only.
- Leave vote data in place. Do not widen vote rules for a removal.

## 11. Decision table

| Relatable gate | Smile gate | Decision |
|---|---|---|
| Pass | Pass | Ship |
| Pass | Fail | Rewrite in the loop, then remove |
| Fail | Pass | Rewrite for a larger crowd, then remove |
| Fail | Fail | Remove |
| Borderline (6) | Pass | Ship, watch vote data |
| Borderline (6) | Fail | Remove |

## 12. Reviewer checklist, copy per comic

```text
Comic (neutral id):
Reviewer lens:
Image only, no transcript: yes / no
Funniness /10:
Relatability /10:
Recognised-by %:
Lands: yes / no
Retell, own words:
Reaction: laugh / smile / neither
Knowledge demanded:
Who is excluded:
Death panel / line / prop:
What works:
Exact change to make:
Keep / rewrite / remove:
```

## 13. Ship checklist

```text
[ ] Both gates pass in image-only review
[ ] Retell correct from every reviewer
[ ] Title does not spoil the punchline
[ ] Extra line is a second payoff, strip lands without it
[ ] Legible at 390 px, speaker always clear
[ ] Vote buttons present, counts in archive
[ ] Feed, sitemap, archive, homepage agree
```
