# Chapter 4 Park Clown reviewer loop (Dec 28, 2026)

Screenshots: `friends-vs-monsters-shots/ch4-*.png` (1180x820 iPad
landscape emulation). External Gemini/ChatGPT review did not run.

## Round 1: 3.5/10, do not ship
P0: world labels collide with objective banner; objectives too long;
generic USE button; clown unreadable, no arms/face visible, no grab;
kayak unreadable, player hidden, elephant standing on water,
monsters tiny, gate just two balls; no directional cue.
P1: elephant style clash, Mom/Dad identity, $0 HUD noise, sneak has
no guard picture, bomb already visible vs "find", blank props.

## Fixes applied
- Short one-verb objectives ("Talk to Mom.", "Pick up the bomb.",
  "Chase them! Hold SPRAY."); story text moved to toasts.
- Removed PARK/BATHROOM/CLOWN HOUSE/OUR CAR/SPACESHIP world labels;
  country label only on the current gate.
- Action button names the verb: TALK / OH NO / PICK UP / DIG /
  CRAWL / DRIVE / SNEAK / PADDLE / CATCH / FLY (Interactable.action).
- Clown faces the player, arms + white gloves + red grin added;
  walks in slowly in plain sight (no jump scare).
- Bouncing arrow over every objective marker ring.
- Kayak shrunk/flattened so the boy shows, paddle across his lap,
  wake behind; elephant gets its own boat; monsters scaled 1.55x;
  gate arch over the buoys; JUMP hidden in kayak.
- Mom/Dad hair + MOM/DAD labels; bathroom doors; blank park sign
  removed; DIG HERE label on the dirt X; guard monster + yellow
  vision cone at the spaceship ramp; $0 hidden in Chapter 4.
- Earlier builder fixes from first screenshots: clown house
  dollhouse open front + spawn inside (camera was behind the wall),
  clown linear walk (lerp tail made the kid wait), SPRAY range
  23 m wider than monster max lead, chapter cards scrollable.

Rejected with reason: replacing the photoreal elephant with a
cartoon one (licensed model is the established best friend across
Chapters 1-3; Bujji knows him), hiding the bomb for a search
(Bujji's design is dig-with-bomb escape, not a hunt; objective now
honestly says pick up), five-word cap on every banner where the
place name matters ("Malta lake. Get in the kayak.").

## Round 2: 6.0/10, hold for three quick fixes
Park 7, clown grab 5, clown house 6, spaceship 6, kayak 6.5.
P0s: clown face covered by its label + stale "Wait by the bathroom"
objective; USE generic on park/bomb screens; duplicate spaceship
labels. Fixes: clown label raised above hat, objective becomes
"The clown grabbed us!" on arrival, action button HELP (was OH NO).
USE generic in those two screenshots was because the player was not
yet in range; in range it reads TALK / PICK UP and turns orange
(verified in e2e nearest-interactable flow). Spaceship prompt label
kept as the in-range prompt under the objective.
P1s accepted for Bujji playtest: player small vs elephant, capsule
people, elephant style, kayak standing pose, Malta label, ring
colours. His reaction outranks another blind pass (reviewer).

## Round 3: 6.5/10, SHIP for Bujji playtest, no P0
Park 7.5, clown 6.5, clown house 6, spaceship 5.5, kayak 6.5.
Stale-objective and OH NO P1s were already fixed after those
screenshots (objective "The clown grabbed us!", HELP verb).
Remaining P1 accepted for playtest: spaceship duplicate prompt +
dome crop + vision cone reads as blob, kayak no wake/spray arc in
still frame, player small, grey USE out of range. Watch Bujji at
clown grab and spaceship ramp.

## v11 monster attacks reviewer loop (Dec 28, 2026)
Round 1: 3.5/10, P0s remain. Attack had no readable telegraph in
stills (! on both monsters always, idle pose), spray arc read
backwards (monster spraying boy), stun existed only as text,
hearts tiny, SPRAY orange-red.
Fixes: ! only during windup, lean-back windup pose, red strike
ring at the player, counter cue "Monster attack! Move or SPRAY!",
STUNNED label + tilt + stars on stunned monsters, singular
"Stunned! Run now!" copy, hearts 27px, SPRAY blue, denser/bigger
spray droplets from beside the player. Accepted P1s: boy small vs
elephant/monsters (existing), capsule people, elephant style
clash, HUD pills shift when counter appears, spray origin partly
hidden behind furniture in clown house still. External
Gemini/ChatGPT review did not run.
Round 2: 4.7/10 do not ship (spray direction, which guard).
Round 3: 6.0/10, one P0 left, after table moved out of spray
sightline, ! only on nearest attacker, spray stream tube.
Round 4: 6.8/10, SHIP for Bujji playtest, no P0 visible, after
windup frame evidence (ch4-03d-windup.png: red strike ring around
boy, ! + red rings on winding monsters, south escape open) and
spray tube connecting boy to stunned monster. Remaining P1
accepted: boy small, capsule people, elephant style clash.
