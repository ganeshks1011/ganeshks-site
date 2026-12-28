"""Comic scripts and scenes. Order is reading order; number is position.

Existing comics keep their original dialogue and captions. Their old
subtitles became the extra line (title text). Trend comics are spread
across 2026, roughly one per month, in reading order.
"""
from datetime import date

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
        "date_iso": "2025-10-06",
        "date_label": "6 Oct 2025",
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
        "date_iso": "2025-11-17",
        "date_label": "17 Nov 2025",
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
        "date_iso": "2025-12-09",
        "date_label": "9 Dec 2025",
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


def trend(slug, date_iso, title, description, title_text, panels, caption=None):
    label = date.fromisoformat(date_iso).strftime("%-d %b %Y")
    return {
        "slug": slug, "title": title, "date_iso": date_iso,
        "date_label": label, "series": TREND,
        "description": description, "caption": caption,
        "title_text": title_text, "panels": panels,
    }


COMICS += [
    trend(
        "approve", "2026-01-20", "Approve",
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
        "recovery", "2026-02-11", "Recovery",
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
        "memory", "2026-03-18", "Memories for sale",
        "RAM went up in price. Something had to be sold.",
        "The AI kept a copy of Summer 2019. It charges rent.",
        [
            panel([("How much for Summer 2019?", "right")],
                  svg_wrap(ground()
                           + f'<path d="M52 228 V96" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                           + screen(8, 34, 168, 62, ["MEMORIES", "FOR SALE"], 24)
                           + f'<rect x="96" y="150" width="128" height="78" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M96 166 h128" stroke="{INK}" stroke-width="3"/>'
                           + text(160, 200, "SUMMER 2019", 21)
                           + f'<rect x="108" y="104" width="104" height="46" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(160, 134, "FIRST CAR", 19)
                           + person(268, arms="down")
                           + person(352, arms="point", shirt=PAPER, flip=True),
                           "Boxes labelled Summer 2019 and First car under a Memories for sale sign."),
                  "A yard sale. Boxes of memories. A buyer asks about Summer 2019."),
            panel([("That.", "left")],
                  svg_wrap(ground() + person(110, arms="point")
                           + f'<rect x="240" y="146" width="104" height="30" rx="5" fill="{PAPER}" stroke="{INK}" stroke-width="4" transform="rotate(-10 292 161)"/>'
                           + "".join(f'<path d="M{252 + i * 16} 176 v10" stroke="{INK}" stroke-width="4"/>' for i in range(6))
                           + text(292, 167, "32GB RAM", 17, rotate=-10)
                           + person(348, arms="hold", shirt=PAPER, face_kind="o", flip=True),
                           "The seller points at the RAM stick in the buyer hand."),
                  "The price is the RAM stick in the buyer hand."),
            panel([("Worth it. I think.", "right"),
                   ("I cannot remember why.", "right")],
                  svg_wrap(ground()
                           + person(150, arms="carry", shirt=PAPER, flip=True)
                           + f'<rect x="52" y="132" width="104" height="72" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + text(104, 172, "SUMMER", 19) + text(104, 196, "2019", 19)
                           + f'<path d="M132 158 L96 190 M168 158 L150 196" stroke="{INK}" stroke-width="7" stroke-linecap="round" fill="none"/>'
                           + person(326, arms="hold", face_kind="flat")
                           + f'<rect x="282" y="138" width="88" height="30" rx="5" fill="{PAPER}" stroke="{INK}" stroke-width="4" transform="rotate(-12 326 153)"/>'
                           + "".join(f'<path d="M{292 + i * 14} 168 v9" stroke="{INK}" stroke-width="4"/>' for i in range(6))
                           + text(326, 159, "32GB RAM", 17, rotate=-12),
                           "The buyer carries the Summer 2019 box away. The seller hugs the RAM."),
                  "The buyer leaves with the box. The seller hugs the labelled RAM stick."),
        ],
    ),
    trend(
        "verified-human", "2026-04-14", "Verified human",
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
        "housework", "2026-05-19", "Tucked in",
        "A humanoid robot comes to help. It needs care.",
        "Every labor-saving device eventually needs a carer.",
        [
            panel([("I am here to do the housework.", "left")],
                  svg_wrap(ground()
                           + f'<path d="M300 228 V60 h84 v168" fill="none" stroke="{INK}" stroke-width="5"/>'
                           + robot(150, arms="down")
                           + f'<rect x="212" y="168" width="72" height="54" rx="8" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M232 168 v-14 h32 v14" fill="none" stroke="{INK}" stroke-width="4"/>'
                           + text(248, 202, "PILOT", 20),
                           "A robot with a suitcase at the front door."),
                  "A humanoid robot arrives with a suitcase labelled PILOT."),
            panel([("Comfy?", "right")],
                  svg_wrap(ground() + bed(24, 196, 250)
                           + f'<rect x="52" y="140" width="58" height="54" rx="12" fill="{WASH}" stroke="{INK}" stroke-width="5"/>'
                           + f'<circle cx="72" cy="162" r="5" fill="{INK}"/><circle cx="92" cy="162" r="5" fill="{INK}"/>'
                           + f'<path d="M70 180 h22" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + f'<path d="M81 140 v-18" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                           + f'<circle cx="81" cy="114" r="7" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M108 196 q70 -34 166 -6 l0 32 l-166 0 Z" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M138 184 q30 16 58 8" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
                           + f'<circle cx="202" cy="192" r="9" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M96 150 q-34 6 -40 34" fill="none" stroke="{INK}" stroke-width="3"/>'
                           + f'<rect x="44" y="182" width="18" height="26" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
                           + person(336, arms="down"),
                           "The man tucks the robot into bed. A cable runs to the wall."),
                  "Night. The robot is in bed, plugged in. The man checks on it."),
            panel([("It folded a towel today.", "left"),
                   ("It took a lot out of it.", "left")],
                  svg_wrap(ground() + bed(20, 198, 210)
                           + f'<path d="M104 200 q56 -26 126 -4 l0 26 l-126 0 Z" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<rect x="44" y="146" width="52" height="48" rx="11" fill="{WASH}" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M56 166 h10 M76 166 h10" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + text(122, 128, "z z", 26, fill=GREY)
                           + desk(268, 196, 112)
                           + f'<rect x="292" y="162" width="62" height="34" rx="5" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M292 179 h62" stroke="{INK}" stroke-width="3"/>'
                           + person(248, arms="hold", face_kind="flat"),
                           "The robot sleeps. The man folds a towel beside the bed."),
                  "The robot sleeps. Beside the bed, the man folds the laundry."),
        ],
    ),
    trend(
        "premium-simplicity", "2026-06-16", "Premium simplicity",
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


def crosswalk(x):
    stripes = "".join(
        f'<rect x="{x}" y="{150 + i * 22}" width="28" height="11" fill="{LIGHT}"/>'
        for i in range(4))
    return stripes + f'<path d="M{x - 8} 228 V140 M{x + 36} 228 V140" stroke="{GREY}" stroke-width="3" stroke-dasharray="7 8"/>'


def taxi(x, flip, shirt=PAPER, face_kind="flat"):
    """Driverless taxi, 168 wide, nose toward +x before flip. x is the tail."""
    sx = -1 if flip else 1
    return (
        f'<g transform="translate({x},0) scale({sx},1)">'
        f'<path d="M8 198 v-26 q0 -12 14 -14 l26 -26 q7 -8 20 -8 h44 q14 0 22 10 l22 24 q16 3 18 16 v24" '
        f'fill="{PAPER}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
        f'<path d="M54 158 l22 -24 h54 l20 24 Z" fill="{WASH}" '
        f'stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
        f'<rect x="70" y="150" width="34" height="26" rx="8" fill="{shirt}" stroke="{INK}" stroke-width="4"/>'
        f'<circle cx="48" cy="202" r="19" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="48" cy="202" r="6" fill="{INK}"/>'
        f'<circle cx="138" cy="202" r="19" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="138" cy="202" r="6" fill="{INK}"/>'
        + head_only(87, 140, 0.46, face_kind)
        + "</g>"
    )


COMICS += [
    trend(
        "final-round", "2026-07-21", "Final round",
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
        "protein", "2026-08-18", "Protein egg",
        "Two eggs. One label. Four dollars.",
        "I did not buy protein. I bought evidence that I am trying.",
        [
            panel([],
                  svg_wrap(ground()
                           + f'<path d="M36 194 h328" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
                           + f'<ellipse cx="118" cy="140" rx="42" ry="54" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + f'<ellipse cx="282" cy="140" rx="42" ry="54" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + text(118, 72, "EGG", 26) + f'<rect x="92" y="198" width="52" height="26" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>' + text(118, 218, "$1", 20)
                           + text(282, 60, "PROTEIN EGG", 34) + f'<rect x="256" y="198" width="52" height="26" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>' + text(282, 218, "$4", 20),
                           "Two identical eggs. One is labelled protein egg and costs more."),
                  "A shelf with two identical eggs. EGG $1. PROTEIN EGG $4."),
            panel([("Same egg.", "left")],
                  svg_wrap(ground() + person(96, arms="shrug", shirt=PAPER)
                           + desk(150, 198, 150)
                           + f'<ellipse cx="226" cy="164" rx="27" ry="34" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + person(344, arms="hold", face_kind="o", flip=True),
                           "At the checkout, the clerk says it is the same egg."),
                  "Checkout. The clerk points at the egg: same egg."),
            panel([("This one believes in me.", "left")],
                  svg_wrap(ground() + person(190, arms="hold")
                           + f'<ellipse cx="216" cy="146" rx="23" ry="30" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M204 156 L196 168" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                           + f'<circle cx="198" cy="166" r="8" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M286 84 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6 Z" fill="{INK}"/>'
                           + f'<path d="M96 64 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4 Z" fill="{INK}"/>',
                           "He hugs the protein egg."),
                  "He holds the egg with both hands, like it matters."),
        ],
    ),
    trend(
        "five-stars", "2026-09-15", "Representatives",
        "The cars are calm now. The passengers are not.",
        "We removed the drivers and kept the road rage. It just needed representatives.",
        [
            panel([],
                  svg_wrap(ground() + crosswalk(186) + taxi(8, False, shirt=SHIRT) + taxi(392, True),
                           "Two driverless taxis stop nose to nose at a crossing."),
                  "Two driverless taxis, nose to nose at a crossing. Nobody is driving."),
            panel([("My car had the right of way!", "left"),
                   ("Tell your car to grow a spine!", "right")],
                  svg_wrap(ground() + crosswalk(186)
                           + taxi(8, False, shirt=SHIRT, face_kind="worried")
                           + taxi(392, True, face_kind="worried"),
                           "Both passengers lean out of the windows, shouting."),
                  "The passengers lean out, shouting for their cars."),
            panel([],
                  svg_wrap(ground() + crosswalk(186)
                           + taxi(-14, False, shirt=SHIRT, face_kind="worried")
                           + taxi(414, True, face_kind="worried")
                           + person(200, arms="down", shirt=PAPER, s=0.6),
                           "A pedestrian crosses between the waiting taxis."),
                  "Both taxis wait. A pedestrian crosses between them, in no hurry."),
        ],
    ),
    trend(
        "the-bottom", "2026-10-20", "The bottom",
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
        "unverified", "2026-11-17", "Unverified",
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
        "probably-dave", "2026-12-12", "63% sure",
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
