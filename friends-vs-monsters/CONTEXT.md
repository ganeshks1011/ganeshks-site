# CONTEXT.md — Friends Versus Monsters design context

Read this before changing gameplay. Bujji (8) is the designer; Cookie builds.

## Rules Bujji set
- Add features only when Bujji and Cookie both like the idea. He designs, one step at a time.
- Moral: best friends / teamwork wins together against the monsters.
- Easy first, then harder brain-game.
- No full-screen button (it did not work). No jump scares. No emoji in game UI.
- Do not call Bujji "boss". Do not add buttons he did not ask for
  (he rejected Unstuck / Go-to-museum buttons Dec 25: fix root causes).
- Touch first: he plays on iPad. Hold-drag joystick, big JUMP/USE, drag camera.
- Chapter 3 design is Bujji's and not yet given. Scaffold only until he says.

## Chapter flow (parity target)
Chapter 1: title/name -> walk 44 m path -> field -> pet shop (elephant free,
cat $10, dog $25, owl $50, penguin $75, fish $100, coati $150, dragon $500)
-> first-person soccer-field spray fights (3 monsters, HP 3..7 by round,
rewards $5/$10/$20/$50/$100/$200/$400, spikes dodged by moving)
-> home hub + inside land map (land 1/6..6/6, prices $10/$25/$50/$100/$200/$400,
no backyard pool) -> bank only after all 6 land (first-person rooms:
key in office plant, box in storage cabinet, tools in hallway toolbox,
closet hiding, police chase 5 s escape else caught -$10 home,
vault needs key+box+tools, +$500 and golden key).
Chapter 2: vault golden key unlocks boat at home pond dock, sail both ways,
shared save (name/money/pets/land/hearts). Island temple 3 brain puzzles
(symbol tiles Sun-Leaf-Wave +$50; 4 statues glow, counter "of 4", +$75;
levers 2,4,8,16,32 +$100) -> gate opens -> chase from Chapter 1 enemies,
fall into Lagoon World (enemies laugh, become friends) -> Monster King
speech "Muhahahahaha! You will have 3 challenges to complete!"
(1 Pearl Hop 5 pearls, 2 Shell Memory 5 shells, 3 Lagoon Race 6 gates)
-> Friends Trio Museum heist (exact name; guards with vision cones,
hide behind exhibits, 10 gold bars +$50 each, escape to turtle)
-> giant turtle ride -> Monster King boss (HP 18, hearts refill at 12/6,
win $750, replay $250) -> Chapter 3 locked teaser.
Restart Chapters 1 and 2 button (pause + chapter select, confirm):
keeps name, resets money/pets/land/chapters, elephant free again.

## Movement bug history (never repeat)
- v8: lagoon deep water splash-teleported the player back every 1.2 s;
  museum door unreachable ("it's not letting me", "I can't move!").
- v9: boardwalk + wadeable water + joystick takeover, but GitHub Pages
  max-age=600 kept his iPad on v8; fix looked broken.
- v10 (live, Bujji confirmed "It worked"): cache version guard +
  self-update check, title shows version, deep water only slows (0.52x)
  and NEVER teleports, spawn depenetration, raw-touch joystick with
  newest-touch takeover, overlays pointer-events none, save self-heal.
Lessons: version every deploy and show it; movement must never be
input-locked by banners/state; pets never collide with the player;
spawn points clear of colliders; test touch in every stage.

## Chapter 3 design (Bujji, Dec 26, 2026 evening)
Bujji: "You add the objectives that matches the game." Objectives HUD
must match each step, in order:
1. Sled boat through snow to Gummy the penguin's house (Gummy is our
   friend). Objective: "Ride the sled boat to Gummy's house."
2. Gummy gives a quick tour, about 20 seconds, then the doorbell
   rings. Objective: "Follow Gummy's tour."
3. Evil ice cream truck driver at the door (not scary, no jump
   scares). Run upstairs, take a good look at the rooms.
   Objective: "Run upstairs and search the rooms."
4. Find the window, escape the bad guys.
   Objective: "Escape through the window."
5. Steal the ice cream truck; crazy parkours the player can do,
   Gummy drives. Objective: "Parkour with the truck. Follow Gummy
   driving." Fall = gentle respawn, no punishment.
6. Drive to the police station. Objective: "Find a Calvin Moore
   potion."
7. Potion is in a vent; screwdriver in the sleeping policeman's
   hand; sneak, take screwdriver, open vent, get potion.
   Objectives: "Find the screwdriver." / "Open the vent." /
   "Take the Calvin Moore potion."
8. Potion destroys the ice cream truck (fun splash/poof, not a
   scary explosion). Objective: "Use the potion on the ice cream
   truck."
9. Abandoned building to find parents (Bujji's parents, "mine and
   both"), find them, Chapter 3 complete, Chapter 4 locked teaser.
   Objective: "Find your parents in the abandoned building."
Unlock after Chapter 2 boss (ch2Done) or chapter select; shared save
(name/money/pets) carries. Easy first, then harder parkour. Existing
touch joystick/JUMP/USE only, no new buttons.
Movement lesson Dec 26: pointer-event-only joystick left Bujji unable
to move on his real iPad ("Good elephant but I still can't move").
Raw touch events with window tracking by identifier (v10 pattern) are
mandatory for joystick, buttons and camera. Synthetic PointerEvent
e2e hid it; e2e must use raw CDP touch.
Jump lesson Dec 27: Bujji "I can fly while I jump" — grounded was
inferred from |velocity.y| < 0.8, true again at jump apex, so a
second jump fired mid-air. Grounded now comes only from a downward
Rapier ray under the feet; one jump per ground contact, coyote
0.14 s, no air jump, holding JUMP/Space (auto-repeat ignored)
cannot fly. Same morning "jumping over the first log" (chase):
square BoundaryWalls halfExtent 8 put an invisible wall at z=8,
just past the first log at z=10 (spawn z=16). Long stages need
halfExtentZ rectangles. Logs have forgiving 0.5 m colliders under
0.84 m visuals; one normal jump (apex ~1.1 m) clears them.
App Dec 27: Bujji "Can you make our game an app" / "let's build
the app first" — refactor is an installable PWA (manifest,
standalone landscape, elephant icons, service worker precache
versioned with ?v=, offline after first load, title-screen hint
Share -> Add to Home Screen only when not standalone). No new
gameplay buttons. "Spacecraft 28" is "the world we're in" per
Bujji, likely Chapter 4 theme; do not build until he designs it.
Museum lesson Dec 27: Bujji "I can't move inside the friends trio
museum" — square BoundaryWalls halfExtent=10 put an invisible wall
at z=10, entry spawn z=11 was trapped behind it (same trap as chase
log). BoundaryWalls must be a rectangle matching the stage ground
(halfExtentZ + centerZ for offset grounds), never a square guessed
from one axis. Audit found same trap in world (path z=-36 behind
z=-13 wall) and Gummy's house (tour/rooms/window z=-20..-22 behind
z=-21 wall); temple exit and bank walls also sat inside visible
walls. All fixed v6; regression tests/museum-e2e.mjs raw-touch.
House/first-person Dec 27: Bujji "Just make the house realistic"
then "Then make me in first person again". Gummy's house rebuilt
in src/stages/gummyHouse.tsx with CC0 Poly Haven PBR textures
(plank siding, stone, slate roof, snow, wood floor; MANIFEST),
pitched snow roof, chimney smoke, warm windows, furnished rooms
(fireplace, sofa, kitchen, beds), same colliders/waypoints/window
escape. All Chapter 3 stages (snow/truck/police/building) are now
first person: kid eye height 1.3 m, raw-touch drag look (drag up
looks up), gentle sensitivity, joystick move relative to look,
hero hidden, elephant beside-ahead. Regression
tests/gummy-house-e2e.mjs raw-touch.
Fresh-app lessons Dec 27: Bujji installed the PWA, iOS gave it
separate storage, "It shows ch 2 and 3 locked!" Chapter select now
always opens Chapters 1/2/3 (title + select hint "All chapters
open"); story unlock flow in-game unchanged, Chapter 4 stays
locked until designed. Same day "level 2 fight with no fight
buttons": SPRAY/JUMP/joystick/crosshair were present in fight and
boss, but the fight monster strafed out of the 0.55 rad aim cone
and spray had no visible stream, so the button felt dead. Aim
assist widened (fight 0.9, boss 0.85 rad), monster strafe clamped
+-7 m, visible water SprayStream while SPRAY held. Regression
tests/fresh-chapters-e2e.mjs: empty localStorage, chapters 1/2/3
start, fight+boss raw-touch SPRAY hits.
Home buttons lesson Dec 27: Bujji "I don't see keep fighting
monsters button and the bank one" — v10 home had both as action
buttons; refactor hid fight behind shop->field and bank at a far
corner interactable with no building. Home hub now has two big
equal bottom-centre buttons, exact labels "Keep fighting monsters"
(red) and "Bank" / "Bank locked N/6" (gold border, drawn lock,
dark gold when locked, toast explains land), short objective
pointing below, bank building facade at the bank spot, USE hidden
at home when nothing to use. Regression
tests/home-buttons-e2e.mjs raw-touch: locked bank stays home +
toast, fight button reaches fight, land 6 bank reaches bank.

## Chapter 4 design (Bujji, Dec 28, 2026) "Park Clown"
Bujji: "now let's make ch 4 in friends vs monsters", name
"Park clown is the next chapter name". Both-like steps, in order:
1. "clown comes when mom says go to the park Let's go! And when dad
   and mom uses the bathroom monster should Kiddnap us" — Mom says
   go to the park, play slide/swings, Dad and Mom use the bathroom,
   clown monster kidnaps us. NO jump scare here (the one-jumpscare
   exception was Survival Land Ch2 only): clown walks in slowly,
   in plain sight, squeaky shoes.
2. Kidnap "To his house" (clown house).
3. Escape: "by digging with a bomb" (Tamil voice note) — kid-safe
   cartoon BOOM, stars and dirt, tunnel, nobody hurt.
4. "Go to our car again and trying to get on the bad guys spaceship"
5. Spaceship flies "to Malta national lake" ("old Virgo" was a joke).
6. "We go on a kayak to secretly get them then when they spot us we
   keep chasing them" + Cookie idea Bujji liked: "monsters need to
   run around the world like your idea" — kayak chase through buoy
   gates country to country (Malta, Italy, Greece, Egypt, India),
   elephant SPRAY slows the monsters, catch the spaceship key end.
Objectives HUD matches each step in kid words (CH4_OBJECTIVES in
src/stages/chapter4.tsx). Chapter select: Chapters 1-4 all open;
starting Ch4 brings the elephant best friend (owned, free) for spray.
Save fields ch4Step (0-12) / ch4Done, additive, old saves load.
Stages: park / clownhouse / spaceship / malta, third person so the
clown, kayak and elephant spray are visible. Shaped props (clown,
car, spaceship, kayak, bomb) logged in MANIFEST; no new downloads.
Regression tests/chapter4-e2e.mjs raw-touch full playthrough.

Harder pass (Bujji voice Dec 28, 2026, refactor v11): "chapter four
is good. But chapter four kind of sounds too easy. And we need like
the monsters to attack us." Monster attacks added, easy first then
harder: clown house 2 monsters chase (speed up per step), spaceship
2 guards faster, kayak splash throws + shrinking gate timers
(32/27/22/19/16s) + smaller gates + faster monsters per country.
Every attack telegraphed (lean-back, !, red strike ring, "Monster
attack! Move or SPRAY!"); hold SPRAY stuns (STUNNED label, tilt,
stars); attackers keep north-side slots so south escape gap stays
open, never surround/trap; 3 hearts, bonk/splash/time-up costs one,
zero refills, nobody sent back; no jump scare. Same big button:
tap uses, hold sprays. Regression tests/chapter4-e2e.mjs now checks
attack hit heart loss, spray stun, guard attack, kayak stun+timer,
full completion, zero errors.

Entry fix (Bujji Dec 29, 2026, refactor v12): "Why is the penguin
not showing me the tour? And I don't see the clown. Nor the park."
Root cause: chapter cards only reset a finished chapter, so a
mid-chapter save entered the start stage with a later step and the
tour/clown prompts gated off; spawns also sat far from first targets.
Fix: title has direct "Gummy Penguin Tour" / "Park Clown Park"
buttons, cards named "Chapter 3: Gummy Penguin Tour" / "Play Park
Clown", starting a chapter always resets its step to 0, spawns face
the sled boat (RIDE ready) and Mom at the park (TALK ready),
GUMMY'S HOUSE / GUMMY / PARK / SLIDE / SWINGS / CLOWN labels, clown
visible far by the bathroom from park start (walks in step 2 only).
Regression tests/entry-v12-e2e.mjs fresh + mid-chapter old save.
