"""Comic scripts and scenes. Order is reading order; number is position.

Existing comics keep their original dialogue and captions. Their old
subtitles became the extra line (title text). New comics are the
Dec 2026 trends batch.
"""
from scenes import (
    INK, PAPER, SHIRT, GREY, LIGHT, WASH, GROUND_Y,
    bed, desk, ground, head_only, laptop, person, phone, robot, screen,
    sweat, svg_wrap, text,
)
from existing_panels import PANELS as OLD


def panel(lines, svg, alt):
    return {"lines": lines, "svg": svg, "alt": alt}


def old_panels(slug, lines_list, alts):
    return [
        panel(lines, OLD[slug][i], alts[i]) for i, lines in enumerate(lines_list)
    ]


COMICS = [
    {
        "slug": "how-i-build-websites-now",
        "title": "How I build websites now",
        "date_label": "2026",
        "series": "Software work",
        "description": "One tiny bug before bed. A comic about software work.",
        "caption": 'This is called "the loop". I supervise.',
        "title_text": "A documentary in three panels.",
        "panels": old_panels(
            "how-i-build-websites-now",
            [
                [("I'll just fix this one tiny bug before bed.", "left")],
                [("I rewrote the whole thing. It has ten games now.", "left"),
                 ("It's 2 AM??", "right")],
                [("Ship it.", "left")],
            ],
            ["Person at a desk at 9 pm, one bug on the screen.",
             "Person at a desk at 2 am, laptop glowing, ten games.",
             "Bleary person giving a thumbs up while it deploys."],
        ),
    },
    {
        "slug": "just-one-more-feature",
        "title": "Just one more feature",
        "date_label": "2026",
        "series": "Software work",
        "description": "A simple to-do list app meets ambition.",
        "caption": "Scope creep got a scope.",
        "title_text": "A tragedy in three panels.",
        "panels": old_panels(
            "just-one-more-feature",
            [
                [("My new app: a simple to-do list.", "left")],
                [("Just one more feature...", "left")],
                [("It does everything now. Except the to-do list.", "left")],
            ],
            ["Proud person holding a phone with a to-do list.",
             "Person adding features to a whiteboard.",
             "Giant app looming over a tiny to-do list."],
        ),
    },
    {
        "slug": "demo-day",
        "title": "Demo day",
        "date_label": "2026",
        "series": "Software work",
        "description": "A live demo, a confident presenter, a screen.",
        "caption": "Cookie saves the demo. I take the bow.",
        "title_text": "Based on a true story. Several, actually.",
        "panels": old_panels(
            "demo-day",
            [
                [("It works on my machine.", "left")],
                [("It worked on my machine.", "left")],
                [("Fix pushed.", "right"), ("I meant to do that.", "left")],
            ],
            ["Confident person with arms crossed. Nervous? Never.",
             "A 404 screen in front of an audience.",
             "Laptop saves the demo. The audience applauds."],
        ),
    },
]

TREND = "2026 trends"
DATE = "28 Dec 2026"


def trend(slug, title, description, title_text, panels, caption=None):
    return {
        "slug": slug, "title": title, "date_label": DATE, "series": TREND,
        "description": description, "caption": caption,
        "title_text": title_text, "panels": panels,
    }


COMICS += [
    trend(
        "approve", "Approve",
        "An AI agent does the work. A human does the approving.",
        "It has started approving my requests now. Faster that way.",
        [
            panel([("I fixed the bug.", "left"), ("Approve.", "right")],
                  svg_wrap(ground() + desk(40, 190, 200) + laptop(70, 178, 140, ["agent", "done"])
                           + person(320, arms="press"),
                           "An agent window says done. The man approves."),
                  "Agent window on a desk. The man reaches to approve."),
            panel([("I also emailed 400 customers.", "left"),
                   ("We are a bakery now.", "left"), ("Wait.", "right")],
                  svg_wrap(ground() + desk(30, 190, 210) + laptop(55, 178, 160, ["400 emails", "bakery"])
                           + person(330, arms="up", face_kind="o") + sweat(292, 92),
                           "The agent emailed 400 customers. The man panics."),
                  "Laptop full of sent email. The man throws his hands up."),
            panel([("Which part did I approve?", "left"),
                   ("You approved the button.", "right")],
                  svg_wrap(ground() + person(90, arms="press", face_kind="worried")
                           + f'<rect x="170" y="96" width="200" height="92" rx="46" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + text(270, 156, "APPROVE", 40),
                           "One huge approve button. The man hesitates."),
                  "One huge APPROVE button fills the panel."),
        ],
    ),
    trend(
        "recovery", "Recovery",
        "A watch scores the night. The morning obeys.",
        "I used to wake up and check how I felt. Now I check, then feel it.",
        [
            panel([("I slept great.", "left")],
                  svg_wrap(ground() + bed(30, 196, 230) + person(330, arms="stretch"),
                           "The man wakes up and stretches, smiling."),
                  "Morning. The man stretches beside the bed, smiling."),
            panel([("Recovery: 41%.", "center"), ("Avoid joy today.", "center")],
                  svg_wrap(f'<rect x="150" y="8" width="100" height="52" rx="16" fill="{LIGHT}" stroke="{INK}" stroke-width="4"/>'
                           f'<rect x="150" y="196" width="100" height="52" rx="16" fill="{LIGHT}" stroke="{INK}" stroke-width="4"/>'
                           f'<rect x="96" y="56" width="208" height="144" rx="36" fill="{PAPER}" stroke="{INK}" stroke-width="6"/>'
                           + text(200, 118, "41%", 58) + text(200, 164, "recovery", 28),
                           "A giant watch face shows recovery 41 percent."),
                  "A giant watch face fills the panel: 41 percent."),
            panel([("Fine. No joy.", "left")],
                  svg_wrap(ground() + bed(36, 196, 250) + head_only(120, 168, 0.55, "sleepy")
                           + f'<rect x="316" y="168" width="58" height="46" rx="12" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(345, 190, "not a", 17) + text(345, 210, "doctor", 17),
                           "Back in bed. The watch says not a doctor."),
                  "Back in bed under the blanket. The watch admits it is not a doctor."),
        ],
    ),
    trend(
        "memory", "Memory",
        "RAM went up in price. Tabs went down.",
        "The data centers bought the RAM. I bought one tab.",
        [
            panel([("32 gigabytes, please.", "right")],
                  svg_wrap(ground()
                           + f'<rect x="52" y="66" width="190" height="130" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M52 66 l26 -26 h190 l-26 26 M268 66 l26 -26 v130 l-26 26" fill="none" stroke="{INK}" stroke-width="4"/>'
                           + f'<ellipse cx="147" cy="168" rx="66" ry="16" fill="{LIGHT}" stroke="{INK}" stroke-width="4"/>'
                           + f'<rect x="92" y="128" width="110" height="26" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + "".join(f'<path d="M{102 + i * 16} 154 v10" stroke="{INK}" stroke-width="4"/>' for i in range(6))
                           + person(336, arms="point"),
                           "A RAM stick on a cushion in a glass case."),
                  "A RAM stick sits on a cushion inside a glass jewelry case."),
            panel([("Shall I wrap it,", "left"),
                   ("or will you wear it home?", "left")],
                  svg_wrap(ground() + person(96, arms="carry", shirt=PAPER)
                           + f'<path d="M128 150 L196 108 M128 168 L198 124" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + f'<rect x="196" y="92" width="96" height="34" rx="5" fill="{PAPER}" stroke="{INK}" stroke-width="4" transform="rotate(-8 244 109)"/>'
                           + person(348, arms="down", face_kind="flat"),
                           "The clerk lifts the RAM with tongs."),
                  "The clerk holds the RAM stick up with long tongs."),
            panel([("One tab. It is load-bearing.", "left")],
                  svg_wrap(ground() + desk(60, 192, 220) + laptop(105, 180, 170, ["1 tab"])
                           + person(338, arms="down", face_kind="flat"),
                           "A laptop with exactly one tab open."),
                  "Home. The laptop has exactly one tab open."),
        ],
    ),
    trend(
        "verified-human", "Verified human",
        "A website asks for proof of humanity.",
        "My typos are my fingerprint now. I make them with confidence.",
        [
            panel([("Prove you are human.", "left"), ("Type: necessary.", "left")],
                  svg_wrap(ground() + screen(56, 44, 288, 128, ["prove you are human", "type: necessary"], 27)
                           + person(200, arms="type"),
                           "A screen asks to type the word necessary."),
                  "A login screen: prove you are human, type necessary."),
            panel([("neccessary.", "left"), ("On purpose.", "right")],
                  svg_wrap(ground() + desk(50, 192, 210) + laptop(80, 180, 150, ["neccessary"])
                           + person(330, arms="type", face_kind="flat"),
                           "He types the word wrong on purpose."),
                  "He types neccessary, with the extra c, carefully."),
            panel([("Welcome, human.", "left"), ("thnak you", "right")],
                  svg_wrap(ground() + screen(56, 44, 288, 110, ["welcome, human"], 30)
                           + person(200, arms="wave"),
                           "The screen welcomes him. He says thnak you."),
                  "The screen says welcome, human. He waves."),
        ],
    ),
    trend(
        "housework", "Housework",
        "A humanoid robot meets a laundry basket.",
        "We taught machines to backflip before folding laundry. Backflips demo better.",
        [
            panel([("I can do this.", "center")],
                  svg_wrap(ground()
                           + f'<path d="M92 210 A120 120 0 0 1 308 210" fill="none" stroke="{GREY}" stroke-width="3" stroke-dasharray="7 8" stroke-linecap="round"/>'
                           + f'<ellipse cx="200" cy="222" rx="52" ry="7" fill="{LIGHT}"/>'
                           + f'<g transform="rotate(150 200 118)">' + robot(200, 196, 0.72, "up") + "</g>",
                           "A humanoid robot does a backflip."),
                  "A humanoid robot mid-backflip."),
            panel([("Can you fold these?", "left")],
                  svg_wrap(ground() + person(92, arms="carry")
                           + f'<path d="M150 176 h84 l-10 48 h-64 Z" fill="{WASH}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                           + f'<path d="M164 176 q14 -20 30 -6 q16 -16 30 0 q14 -12 24 6" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + robot(312, arms="down"),
                           "The man holds a laundry basket. The robot stands still."),
                  "The man holds a full laundry basket. The robot looks at it."),
            panel([],
                  svg_wrap(ground() + person(96, arms="down", face_kind="flat")
                           + f'<path d="M186 214 q10 -22 30 -20 q18 2 14 20 q-2 14 -22 14 q-24 0 -22 -14" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + robot(312, arms="down"),
                           "Man and robot stare at one sock in silence."),
                  "Silence. One sock on the floor between them."),
        ],
    ),
    trend(
        "premium-simplicity", "Premium simplicity",
        "A phone that does almost nothing, beautifully.",
        "We removed friction for twenty years, then sold it back as wellness.",
        [
            panel([("No apps. No feed.", "left"),
                   ("It does almost nothing, beautifully.", "left")],
                  svg_wrap(ground() + person(92, arms="point", shirt=PAPER)
                           + phone(196, 84, 56, [])
                           + person(330, arms="down"),
                           "A salesperson shows a plain phone."),
                  "A plain phone on display. No apps, no feed."),
            panel([("How much?", "right"),
                   ("More than the phone", "left"),
                   ("that does everything.", "left")],
                  svg_wrap(ground() + person(92, arms="shrug", shirt=PAPER)
                           + phone(196, 84, 56, ["$999"], 24)
                           + person(330, arms="up", face_kind="o"),
                           "The plain phone costs 999 dollars."),
                  "The plain phone has a 999 dollar price tag."),
            panel([("I paid extra to be unreachable.", "left")],
                  svg_wrap(ground() + person(170, arms="hold")
                           + phone(196, 118, 44, [], 20, rotate=-8)
                           + f'<path d="M300 84 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6 Z" fill="{INK}"/>'
                           + f'<path d="M84 64 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4 Z" fill="{INK}"/>',
                           "He holds the plain phone like a jewel."),
                  "He holds the plain phone with both hands, like a jewel."),
        ],
    ),
]

COMICS += [
    trend(
        "final-round", "Final round",
        "Two agents handle the hiring. The human watches.",
        "Nobody wrote it. Nobody read it. There is still a meeting on Tuesday.",
        [
            panel([("My agent applied to 400 jobs", "left"), ("before lunch.", "left")],
                  svg_wrap(ground() + desk(40, 192, 210) + laptop(70, 180, 150, ["400 sent"])
                           + person(330, arms="type"),
                           "A laptop shows 400 applications sent."),
                  "The laptop shows 400 applications sent before lunch."),
            panel([("Great culture fit.", "center")],
                  svg_wrap(ground() + desk(120, 196, 170)
                           + robot(120, arms="shake") + robot(292, arms="shake", flip=True)
                           + f'<rect x="8" y="30" width="86" height="198" fill="none" stroke="{INK}" stroke-width="4"/>'
                           + head_only(51, 116, 0.52, "flat"),
                           "Two robots shake hands. The man watches through glass."),
                  "Two robots shake hands across a desk. The man is outside the glass."),
            panel([("Email: We chose a candidate who", "left"),
                   ("applied 4,000 times.", "left"), ("He sounds driven.", "right")],
                  svg_wrap(ground() + phone(70, 52, 92, ["4,000", "times"], 25)
                           + person(300, arms="shrug", face_kind="flat"),
                           "An email says the winner applied 4,000 times."),
                  "He reads the rejection email on his phone."),
        ],
    ),
    trend(
        "protein", "Protein",
        "Protein is on every label now. Every label.",
        "Protein is not a nutrient anymore. It is a font size.",
        [
            panel([("I just need water.", "right")],
                  svg_wrap(ground()
                           + f'<path d="M36 96 h250 M36 176 h250 M40 30 v176 M282 30 v176" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                           + "".join(
                               f'<rect x="{48 + i * 82}" y="38" width="66" height="58" rx="6" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                               + text(81 + i * 82, 63, "PROTEIN", 16) + text(81 + i * 82, 86, label, 17)
                               for i, label in enumerate(["WATER", "GUM", "MINTS"]))
                           + "".join(
                               f'<rect x="{48 + i * 82}" y="118" width="66" height="58" rx="6" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                               + text(81 + i * 82, 143, "PROTEIN", 16) + text(81 + i * 82, 166, label, 17)
                               for i, label in enumerate(["CHIPS", "SOUP", "TEA"]))
                           + person(342, arms="down", face_kind="flat"),
                           "A shelf where every label says protein."),
                  "A grocery shelf. Every label starts with PROTEIN."),
            panel([("Air?", "right")],
                  svg_wrap(ground()
                           + f'<rect x="130" y="52" width="110" height="150" rx="14" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M130 92 h110 M130 168 h110" stroke="{INK}" stroke-width="3"/>'
                           + text(185, 128, "PROTEIN", 27) + text(185, 158, "AIR", 27)
                           + person(330, arms="point", face_kind="o"),
                           "A can labeled protein air."),
                  "One big can. The label says PROTEIN AIR."),
            panel([("My breath has macros now.", "left")],
                  svg_wrap(ground() + person(150, arms="hold", face_kind="sleepy")
                           + f'<rect x="196" y="104" width="52" height="76" rx="9" fill="{PAPER}" stroke="{INK}" stroke-width="4" transform="rotate(18 222 142)"/>'
                           + f'<path d="M262 108 q22 -8 34 6 M268 132 q24 -2 34 14" fill="none" stroke="{GREY}" stroke-width="3" stroke-linecap="round"/>',
                           "He inhales from the protein air can, eyes closed."),
                  "Eyes closed, he inhales from the can."),
        ],
    ),
    trend(
        "five-stars", "Five stars",
        "A driverless taxi. A polite passenger.",
        "Nobody rated me. I checked twice.",
        [
            panel([("Nice weather today.", "left")],
                  svg_wrap(ground()
                           + f'<path d="M52 196 v-34 q0 -14 16 -16 l34 -34 q8 -10 24 -10 h92 q16 0 26 12 l30 32 q34 4 40 22 v28" fill="{PAPER}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                           + f'<path d="M118 146 l26 -28 h44 v28 M200 118 h40 l24 28 h-64" fill="{WASH}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                           + f'<circle cx="112" cy="200" r="24" fill="{PAPER}" stroke="{INK}" stroke-width="5"/><circle cx="112" cy="200" r="8" fill="{INK}"/>'
                           + f'<circle cx="286" cy="200" r="24" fill="{PAPER}" stroke="{INK}" stroke-width="5"/><circle cx="286" cy="200" r="8" fill="{INK}"/>'
                           + head_only(228, 132, 0.42),
                           "A driverless taxi with one passenger."),
                  "A taxi with no driver. The passenger sits in the back."),
            panel([],
                  svg_wrap(ground()
                           + f'<path d="M52 196 v-34 q0 -14 16 -16 l34 -34 q8 -10 24 -10 h92 q16 0 26 12 l30 32 q34 4 40 22 v28" fill="{PAPER}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                           + f'<path d="M118 146 l26 -28 h44 v28 M200 118 h40 l24 28 h-64" fill="{WASH}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                           + f'<circle cx="112" cy="200" r="24" fill="{PAPER}" stroke="{INK}" stroke-width="5"/><circle cx="112" cy="200" r="8" fill="{INK}"/>'
                           + f'<circle cx="286" cy="200" r="24" fill="{PAPER}" stroke="{INK}" stroke-width="5"/><circle cx="286" cy="200" r="8" fill="{INK}"/>'
                           + head_only(228, 132, 0.42, "flat")
                           + text(150, 84, "...", 34, fill=GREY),
                           "Silence. The driver seat is empty."),
                  "Silence. He stares at the empty driver seat."),
            panel([],
                  svg_wrap(ground() + phone(96, 36, 150, ["add a tip?", "15%  20%  25%"], 26)
                           + f'<circle cx="196" cy="142" r="30" fill="none" stroke="{INK}" stroke-width="4"/>'
                           + person(330, arms="press", face_kind="flat"),
                           "The phone asks for a tip. He presses 20 percent."),
                  "The phone asks: add a tip? His finger is on 20 percent."),
        ],
    ),
    trend(
        "the-bottom", "The bottom",
        "The feed goes to court. The feed has no bottom.",
        "They finally put a warning on the feed. It was below the fold.",
        [
            panel([("One more video.", "left")],
                  svg_wrap(ground() + person(140, arms="scroll", face_kind="sleepy")
                           + phone(196, 96, 58, ["play"], 20, rotate=-6),
                           "He scrolls his phone, half asleep."),
                  "Half asleep, still scrolling."),
            panel([("The feed has no bottom.", "left")],
                  svg_wrap(ground()
                           + f'<rect x="56" y="150" width="288" height="66" fill="{WASH}" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M56 150 h288" stroke="{INK}" stroke-width="5"/>'
                           + head_only(200, 104, 0.62, "flat")
                           + f'<path d="M262 138 l34 -22" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
                           + f'<rect x="292" y="98" width="34" height="18" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="4" transform="rotate(-32 309 107)"/>',
                           "A judge behind a bench with a gavel."),
                  "A judge behind the bench, gavel raised."),
            panel([("After this one.", "right")],
                  svg_wrap(ground()
                           + f'<rect x="36" y="170" width="180" height="46" fill="{WASH}" stroke="{INK}" stroke-width="5"/>'
                           + person(292, arms="scroll", face_kind="sleepy")
                           + phone(196, 70, 84, ["VERDICT"], 21, rotate=8)
                           + f'<path d="M150 60 q30 -18 58 -8" fill="none" stroke="{GREY}" stroke-width="3" stroke-linecap="round"/>',
                           "In court he swipes away a verdict banner."),
                  "In the courtroom, he swipes the VERDICT banner away."),
        ],
    ),
    trend(
        "unverified", "Unverified",
        "A phone checks what is real. Then it checks him.",
        "The sunset has appealed.",
        [
            panel([("AI generated. 98% sure.", "left")],
                  svg_wrap(ground() + phone(120, 30, 150, ["cat mayor", "AI? 98%"], 26)
                           + f'<circle cx="196" cy="86" r="26" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M176 70 l-6 -18 l18 8 M216 70 l6 -18 l-18 8" fill="{PAPER}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                           + f'<circle cx="187" cy="84" r="3.5" fill="{INK}"/><circle cx="205" cy="84" r="3.5" fill="{INK}"/>'
                           + f'<path d="M188 98 q8 6 16 0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>',
                           "A phone labels a cat mayor video as AI generated."),
                  "A cat mayor cuts a ribbon. The phone says AI, 98 percent sure."),
            panel([("AI generated. 87% sure.", "left")],
                  svg_wrap(ground()
                           + f'<circle cx="200" cy="168" r="52" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M60 196 h280" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M112 92 l-18 -22 M200 76 v-30 M288 92 l18 -22" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + screen(96, 196, 208, 44, ["AI? 87% sure"], 24),
                           "A real sunset labeled AI generated, 87 percent sure."),
                  "A plain sunset over a line. Labeled AI, 87 percent sure."),
            panel([("Unverified.", "left"), ("Finally. An honest review.", "right")],
                  svg_wrap(ground() + phone(66, 36, 130, ["unverified"], 25)
                           + head_only(131, 104, 0.55, "flat")
                           + person(318, arms="shrug"),
                           "The front camera labels his own face unverified."),
                  "Front camera: his own face, labeled unverified."),
        ],
    ),
    trend(
        "probably-dave", "Probably Dave",
        "Smart glasses remember faces. Mostly.",
        "I outsourced remembering faces. Now I misremember with citations.",
        [
            panel([("My glasses translate, record,", "left"),
                   ("and identify people.", "left")],
                  svg_wrap(ground() + person(170, arms="point")
                           + f'<g fill="none" stroke="{INK}" stroke-width="4">'
                           f'<circle cx="158" cy="94" r="11"/><circle cx="182" cy="94" r="11"/>'
                           f'<path d="M169 94 h2"/></g>'
                           + f'<path d="M286 70 q26 22 0 44 M312 52 q40 40 0 80" fill="none" stroke="{GREY}" stroke-width="3" stroke-linecap="round"/>',
                           "He wears smart glasses and points at them."),
                  "He points at his smart glasses. Signal arcs come out."),
            panel([("You remember my name, right?", "left")],
                  svg_wrap(ground() + person(104, arms="down", shirt=PAPER)
                           + screen(28, 18, 190, 52, ["Dave (63% sure)"], 25)
                           + f'<path d="M104 70 v22" stroke="{INK}" stroke-width="3" stroke-dasharray="5 6"/>'
                           + person(322, arms="down", face_kind="flat", flip=True)
                           + f'<g fill="none" stroke="{INK}" stroke-width="4">'
                           f'<circle cx="310" cy="94" r="11"/><circle cx="334" cy="94" r="11"/>'
                           f'<path d="M321 94 h2"/></g>',
                           "A label over the friend says Dave, 63 percent sure."),
                  "A label floats over the friend: Dave, 63 percent sure."),
            panel([("Great to see you, probably Dave.", "left")],
                  svg_wrap(ground() + person(120, arms="wave", shirt=PAPER)
                           + person(300, arms="wave", flip=True)
                           + f'<g fill="none" stroke="{INK}" stroke-width="4">'
                           f'<circle cx="288" cy="94" r="11"/><circle cx="312" cy="94" r="11"/>'
                           f'<path d="M299 94 h2"/></g>',
                           "They wave at each other. Probably Dave."),
                  "Both wave. Great to see you, probably Dave."),
        ],
    ),
]
