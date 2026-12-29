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


def trend(slug, date_iso, title, description, title_text, panels, caption=None,
          series=TREND):
    label = date.fromisoformat(date_iso).strftime("%-d %b %Y")
    return {
        "slug": slug, "title": title, "date_iso": date_iso,
        "date_label": label, "series": series,
        "description": description, "caption": caption,
        "title_text": title_text, "panels": panels,
    }


COMICS += [
    trend(
        "approve", "2026-01-20", "Easier",
        "An AI agent does the work. A human does the approving.",
        "He's hitting 10,000 steps a day.",
        [
            panel([("Accept all cookies?", "left"), ("Approve.", "right")],
                  svg_wrap(ground() + desk(36, 192, 200) + laptop(64, 180, 140, [])
                           + robot(268, arms="point", s=0.62)
                           + person(348, arms="press", face_kind="flat", s=0.62)
                           + f'<rect x="316" y="150" width="64" height="30" rx="15" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(348, 171, "APPROVE", 15),
                           "The robot asks to accept all cookies. The man taps a small approve button."),
                  "Robot: accept all cookies? He taps APPROVE without looking."),
            panel([("Delete all your photos?", "left"), ("Approve.", "right")],
                  svg_wrap(ground()
                           + f'<rect x="36" y="150" width="250" height="62" rx="31" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + text(161, 190, "APPROVE", 34)
                           + robot(70, arms="point", s=0.55)
                           + person(330, arms="press", face_kind="flat")
                           + f'<path d="M330 150 q-40 10 -70 18" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>',
                           "The approve button now covers the desk. Delete all your photos? Approve."),
                  "A desk-sized APPROVE button. Delete all your photos? Approve."),
            panel([("Sell the house?", "left"), ("Approve.", "right")],
                  svg_wrap(ground()
                           + f'<rect x="20" y="196" width="360" height="30" rx="15" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + text(200, 218, "APPROVE", 20)
                           + robot(84, arms="point", s=0.62)
                           + f'<g transform="rotate(-8 150 150)"><rect x="108" y="132" width="84" height="36" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(150, 157, "SOLD", 24) + "</g>"
                           + person(300, arms="carry")
                           + f'<rect x="326" y="128" width="26" height="22" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + f'<path d="M352 134 q14 5 0 12" fill="none" stroke="{INK}" stroke-width="3.5"/>',
                           "The button covers the floor. He walks across it with coffee, clicking with each step."),
                  "The APPROVE button is the floor now. Every step clicks."),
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
            panel([],
                  svg_wrap(f'<rect x="150" y="8" width="100" height="52" rx="16" fill="{LIGHT}" stroke="{INK}" stroke-width="4"/>'
                           f'<rect x="150" y="196" width="100" height="52" rx="16" fill="{LIGHT}" stroke="{INK}" stroke-width="4"/>'
                           f'<rect x="96" y="56" width="208" height="144" rx="36" fill="{PAPER}" stroke="{INK}" stroke-width="6"/>'
                           + text(200, 118, "41%", 58) + text(200, 164, "recovery", 28),
                           "A giant watch face shows recovery 41 percent."),
                  "A giant watch face fills the panel: 41 percent."),
            panel([("Birthday party tonight?", "left"), ("Can't. I'm at 41%.", "right"),
                   ("Avoid joy.", "center")],
                  svg_wrap(ground() + bed(24, 196, 240) + head_only(108, 168, 0.55, "sleepy")
                           + phone(292, 52, 84, [], 20, rotate=6),
                           "Back in bed, replying to a birthday party text: can't, I am at 41 percent."),
                  "Back in bed. A phone shows a birthday text he is declining."),
        ],
    ),
    trend(
        "memory", "2026-03-18", "Summer 2019",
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
                           + f'<g transform="rotate(-12 214 158)"><rect x="186" y="144" width="56" height="28" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
                           + text(214, 164, "32GB RAM", 15) + "</g>"
                           + f'<rect x="108" y="104" width="104" height="46" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(160, 134, "FIRST CAR", 19)
                           + person(268, arms="down")
                           + person(352, arms="point", shirt=PAPER, flip=True),
                           "Boxes labelled Summer 2019 and First car under a Memories for sale sign."),
                  "A yard sale. Boxes of memories. A buyer asks about Summer 2019."),
            panel([("Deal.", "right")],
                  svg_wrap(ground() + person(110, arms="point")
                           + f'<rect x="240" y="146" width="104" height="30" rx="5" fill="{PAPER}" stroke="{INK}" stroke-width="4" transform="rotate(-10 292 161)"/>'
                           + "".join(f'<path d="M{252 + i * 16} 176 v10" stroke="{INK}" stroke-width="4"/>' for i in range(6))
                           + text(292, 167, "32GB RAM", 17, rotate=-10)
                           + person(348, arms="hold", shirt=PAPER, face_kind="o", flip=True),
                           "The seller points at the RAM stick in the buyer hand."),
                  "The price is the RAM stick in the buyer hand."),
            panel([("You loved that summer.", "left"),
                   ("Who are you?", "right")],
                  svg_wrap(ground()
                           + person(150, arms="carry", shirt=PAPER, flip=True)
                           + f'<rect x="52" y="132" width="104" height="72" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + text(104, 172, "SUMMER", 19) + text(104, 196, "2019", 19)
                           + f'<path d="M140 204 L104 204 M172 196 L156 208" stroke="{INK}" stroke-width="7" stroke-linecap="round" fill="none"/>'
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
            panel([],
                  svg_wrap(ground() + screen(28, 44, 250, 128, ["prove you are human", "type: necessary"], 26)
                           + person(340, arms="type"),
                           "A screen asks to type the word necessary."),
                  "A login screen: prove you are human, type necessary."),
            panel([("neccessary.", "left")],
                  svg_wrap(ground() + desk(50, 192, 210) + laptop(80, 180, 150, ["neccessary"])
                           + person(330, arms="type", face_kind="flat"),
                           "He types the word wrong on purpose."),
                  "He types neccessary, with the extra c, carefully."),
            panel([("thnak you", "right")],
                  svg_wrap(ground() + screen(28, 44, 240, 110, ["welcome, human", "verified"], 28)
                           + person(336, arms="down", face_kind="flat")
                           + f'<g transform="rotate(-10 340 62)"><rect x="294" y="46" width="92" height="34" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(340, 71, "HUMAN", 25) + "</g>",
                           "The screen welcomes him. A HUMAN stamp sits on his forehead."),
                  "Welcome, human. The stamp is on his forehead. He bows."),
        ],
    ),
    trend(
        "housework", "2026-05-19", "Tucked in",
        "A humanoid robot comes to help. It needs care.",
        "Every labor-saving device needs a carer.",
        [
            panel([("I'm here to do the housework.", "left")],
                  svg_wrap(ground()
                           + f'<path d="M300 228 V60 h84 v168" fill="none" stroke="{INK}" stroke-width="5"/>'
                           + robot(150, arms="down")
                           + f'<rect x="212" y="168" width="72" height="54" rx="8" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M232 168 v-14 h32 v14" fill="none" stroke="{INK}" stroke-width="4"/>'
                           + text(248, 202, "HOUSEWORK", 15),
                           "A robot with a suitcase at the front door."),
                  "A humanoid robot arrives with a suitcase labelled PILOT."),
            panel([("Five more minutes.", "left")],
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
            panel([],
                  svg_wrap(ground() + bed(16, 188, 230)
                           + f'<rect x="40" y="132" width="56" height="52" rx="12" fill="{WASH}" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M52 152 h10 M74 152 h10" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + f'<path d="M68 132 v-16" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                           + f'<circle cx="68" cy="108" r="7" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M96 188 q64 -30 150 -4 l0 30 l-150 0 Z" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M150 176 q40 14 74 2" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
                           + text(150, 112, "z z", 26, fill=GREY)
                           + head_only(280, 196, 0.55, "sleepy")
                           + f'<path d="M298 228 v-20 q44 -14 86 -2 v22 Z" fill="{LIGHT}" stroke="{INK}" stroke-width="4"/>',
                           "The robot sprawls in the bed. The man sleeps on the floor."),
                  "Robot in the bed, man on the floor under a thin blanket."),
        ],
    ),
    trend(
        "premium-simplicity", "2026-06-16", "Premium simplicity",
        "A phone that does almost nothing, beautifully.",
        "We removed friction for twenty years. Then sold it back.",
        [
            panel([("No apps. No feed.", "left")],
                  svg_wrap(ground() + person(92, arms="point", shirt=PAPER)
                           + phone(196, 84, 56, [])
                           + person(330, arms="down"),
                           "A salesperson shows a plain phone."),
                  "A plain phone on display. No apps, no feed."),
            panel([],
                  svg_wrap(ground() + person(92, arms="shrug", shirt=PAPER)
                           + phone(188, 76, 64, ["$999"], 26)
                           + person(330, arms="up", face_kind="o"),
                           "The plain phone costs 999 dollars."),
                  "The plain phone has a 999 dollar price tag."),
            panel([("Did you get my texts?", "left"),
                   ("No. That's the premium part.", "right")],
                  svg_wrap(ground() + person(96, arms="shrug", shirt=PAPER, face_kind="flat")
                           + person(306, arms="hold")
                           + phone(244, 118, 44, [], 20, rotate=-8),
                           "His friend asks if he got the texts. He did not. That is the premium part."),
                  "Friend got no reply. He holds the blank phone, proud."),
        ],
    ),
]


def crosswalk(x):
    stripes = "".join(
        f'<rect x="{x}" y="{150 + i * 22}" width="28" height="11" fill="{LIGHT}"/>'
        for i in range(4))
    return stripes + f'<path d="M{x - 8} 228 V140 M{x + 36} 228 V140" stroke="{GREY}" stroke-width="3" stroke-dasharray="7 8"/>'


def taxi(x, flip, shirt=PAPER, face_kind="flat"):
    """Waymo Zeekr-style robotaxi, 168 wide, nose toward +x before flip.

    Tall boxy pod van: short sloping nose, wraparound glass, black front
    mask with a headlight slit, roof lidar dome, corner sensor pods,
    sliding-door seams with no B-pillar, passenger seated behind an
    empty front seat and screen. No logo, no driver.
    """
    sx = -1 if flip else 1
    return (
        f'<g transform="translate({x},0) scale({sx},1)">'
        # body shell: vertical rear, flat roof, short sloping nose
        f'<path d="M16 204 V98 q0 -16 18 -17 l58 -2 q16 0 24 12 l36 52 q10 6 10 18 v43 Z" '
        f'fill="{PAPER}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
        # wraparound glass band
        f'<path d="M24 148 V102 q0 -9 11 -10 l54 -2 q11 0 17 8 l32 44 q3 5 -3 6 Z" '
        f'fill="{WASH}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
        # black front mask + headlight slit
        f'<path d="M130 146 l32 10 v16 h-34 Z" fill="{INK}"/>'
        f'<rect x="140" y="152" width="15" height="7" rx="3" fill="{PAPER}"/>'
        # sliding doors, no B-pillar, flush handles, door rail
        f'<path d="M56 88 v116 M102 86 v118" stroke="{GREY}" stroke-width="3"/>'
        f'<path d="M22 166 h132" stroke="{GREY}" stroke-width="3"/>'
        f'<circle cx="94" cy="160" r="3.5" fill="{INK}"/>'
        f'<circle cx="64" cy="160" r="3.5" fill="{INK}"/>'
        # roof lidar dome + sensor cylinder
        f'<path d="M50 82 a26 19 0 0 1 52 0 Z" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
        f'<rect x="68" y="54" width="16" height="13" rx="4" fill="{LIGHT}" stroke="{INK}" stroke-width="3"/>'
        # corner sensor pods, attached to the body
        f'<rect x="140" y="100" width="18" height="13" rx="6" fill="{LIGHT}" stroke="{INK}" stroke-width="3"/>'
        f'<rect x="5" y="96" width="17" height="13" rx="6" fill="{LIGHT}" stroke="{INK}" stroke-width="3"/>'
        # empty front seat screen; passenger sits behind it
        f'<rect x="108" y="118" width="20" height="15" rx="3" fill="{PAPER}" stroke="{GREY}" stroke-width="3"/>'
        f'<rect x="50" y="130" width="34" height="24" rx="8" fill="{shirt}" stroke="{INK}" stroke-width="4"/>'
        + head_only(67, 116, 0.42, face_kind)
        + f'<circle cx="46" cy="206" r="18" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="46" cy="206" r="6" fill="{INK}"/>'
        f'<circle cx="130" cy="206" r="18" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="130" cy="206" r="6" fill="{INK}"/>'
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
            panel([("Apply again. Angrier.", "right"),
                   ("Already did. 4,000 times.", "left")],
                  svg_wrap(ground() + desk(36, 192, 220) + laptop(66, 180, 160, ["4,000 sent"])
                           + person(330, arms="type", face_kind="flat"),
                           "He orders his agent to apply again. It already has, 4000 times."),
                  "The laptop already shows 4,000 applications sent."),
        ],
    ),
    trend(
        "protein", "2026-08-18", "Protein egg",
        "Two eggs. One label. Four dollars.",
        "I didn't buy protein. I bought evidence that I'm trying.",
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
            panel([("Same egg.", "left"), ("Shh. It doesn't know.", "right")],
                  svg_wrap(ground() + person(92, arms="shrug", shirt=PAPER)
                           + desk(146, 198, 140)
                           + f'<ellipse cx="218" cy="162" rx="28" ry="36" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + text(218, 120, "PROTEIN", 20)
                           + person(340, arms="hold", face_kind="worried", flip=True),
                           "At the checkout, the clerk says it is the same egg. He shields it."),
                  "Checkout. Clerk: same egg. He shields the protein egg."),
        ],
    ),
    trend(
        "five-stars", "2026-09-15", "Right of way",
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
            panel([("Sorry. He's new.", "left"),
                   ("Mine too.", "right")],
                  svg_wrap(ground() + crosswalk(186)
                           + taxi(-14, False, shirt=SHIRT, face_kind="worried")
                           + taxi(414, True, face_kind="worried")
                           + person(200, arms="down", shirt=PAPER, s=0.6),
                           "A pedestrian crosses. One passenger apologises for his robotaxi."),
                  "Both robotaxis wait. A pedestrian crosses. A passenger apologises for his car."),
        ],
    ),
    trend(
        "the-bottom", "2026-10-20", "The bottom",
        "The feed goes to court. The feed has no bottom.",
        "They finally put a warning on the feed. It was below the fold.",
        [
            panel([("2:47 AM. One more video.", "left")],
                  svg_wrap(ground() + person(140, arms="scroll", face_kind="sleepy")
                           + phone(196, 96, 58, ["play"], 20, rotate=-6),
                           "He scrolls his phone, half asleep."),
                  "Half asleep, still scrolling."),
            panel([("Court orders: phone down.", "left")],
                  svg_wrap(ground()
                           + f'<rect x="36" y="158" width="220" height="58" fill="{WASH}" stroke="{INK}" stroke-width="5"/>'
                           + head_only(146, 100, 0.62, "flat")
                           + f'<path d="M104 158 q8 -34 42 -34 q34 0 42 34 Z" fill="{INK}"/>'
                           + f'<path d="M176 140 L214 104" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                           + f'<g transform="rotate(-42 224 96)"><rect x="196" y="84" width="56" height="24" rx="6" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M208 84 v24 M240 84 v24" stroke="{INK}" stroke-width="4"/></g>'
                           + f'<ellipse cx="238" cy="156" rx="26" ry="7" fill="{LIGHT}" stroke="{INK}" stroke-width="3"/>'
                           + person(330, arms="scroll", face_kind="sleepy", s=0.62),
                           "A judge bangs the gavel. The defendant keeps scrolling."),
                  "Courtroom. Judge, gavel raised. Defendant still on his phone."),
            panel([("After this one.", "left")],
                  svg_wrap(ground()
                           + f'<rect x="28" y="166" width="190" height="50" fill="{WASH}" stroke="{INK}" stroke-width="5"/>'
                           + head_only(104, 122, 0.55, "sleepy")
                           + f'<path d="M74 166 q30 -18 60 0 Z" fill="{INK}"/>'
                           + phone(150, 108, 46, ["play"], 17, rotate=-6)
                           + person(308, arms="scroll", face_kind="sleepy", s=0.66)
                           + phone(240, 112, 42, ["play"], 16, rotate=6),
                           "Judge and defendant both scroll. After this one."),
                  "Both of them scrolling now, judge included."),
        ],
    ),
    trend(
        "unverified", "2026-11-17", "Unverified",
        "A phone checks what is real. Then it checks him.",
        "The sunset has appealed.",
        [
            panel([("AI detector. Watch.", "left")],
                  svg_wrap(ground() + phone(56, 30, 150, ["AI DETECTOR", "cat: 98% AI"], 22)
                           + f'<circle cx="131" cy="104" r="30" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M108 86 l-7 -20 l20 9 M154 86 l7 -20 l-20 9" fill="{PAPER}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                           + f'<circle cx="120" cy="102" r="3.5" fill="{INK}"/><circle cx="142" cy="102" r="3.5" fill="{INK}"/>'
                           + f'<path d="M122 116 q9 7 18 0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
                           + f'<path d="M104 138 l54 -16 l6 18 l-54 16 Z" fill="{LIGHT}" stroke="{INK}" stroke-width="3"/>'
                           + text(131, 140, "MAYOR", 16, rotate=-16)
                           + person(322, arms="scroll", face_kind="flat"),
                           "His phone labels a cat mayor video AI, 98 percent."),
                  "Cat mayor video. Phone: AI? 98%."),
            panel([("Nice sunset.", "right")],
                  svg_wrap(ground()
                           + f'<rect x="36" y="30" width="230" height="170" fill="none" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M151 30 v170 M36 115 h230" stroke="{GREY}" stroke-width="3"/>'
                           + f'<circle cx="151" cy="168" r="40" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'
                           + f'<path d="M44 186 h214" stroke="{INK}" stroke-width="4"/>'
                           + phone(292, 60, 76, ["sunset", "87% AI"], 19, rotate=5)
                           + person(330, arms="point", face_kind="flat", s=0.62),
                           "He points his phone at a real sunset through the window. AI, 87 percent."),
                  "Real sunset, real window. Phone: AI? 87%."),
            panel([("I'm barely real.", "right")],
                  svg_wrap(ground() + phone(56, 30, 150, ["me: 51% AI"], 24)
                           + head_only(131, 118, 0.62, "flat")
                           + person(322, arms="shrug", face_kind="flat"),
                           "A selfie. The phone is 51 percent sure he is AI."),
                  "Selfie on the phone: AI? 51%. He shrugs."),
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
    trend(
        "until-friday", "2026-12-28", "Until Friday",
        "An AI builds the admin system. It works for exactly one person.",
        "One user. Retention: 100%.",
        [
            panel([("AI built my admin system.", "left"),
                   ("Works perfectly.", "left")],
                  svg_wrap(ground() + desk(36, 192, 220)
                           + laptop(66, 180, 160, ["AI ADMIN"], 24)
                           + f'<path d="M196 150 l8 8 l16 -18" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
                           + person(330, arms="point"),
                           "A laptop shows AI ADMIN with a big tick. The man points at it, proud."),
                  "The laptop says AI ADMIN, ticked. He points at it, proud."),
            panel([("It won't let me in.", "center"),
                   ("Works for me.", "right")],
                  svg_wrap(ground() + desk(28, 192, 200)
                           + laptop(56, 180, 150, ["ACCESS", "DENIED"], 25)
                           + person(262, arms="shrug", shirt=PAPER, face_kind="worried")
                           + person(352, arms="shrug", face_kind="flat", s=0.62),
                           "The friend is locked out. The man shrugs."),
                  "ACCESS DENIED for the friend. A shrug: works for me."),
            panel([("Just be me until Friday.", "right")],
                  svg_wrap(ground() + desk(24, 192, 190)
                           + laptop(48, 180, 140, ["welcome,", "admin"], 24)
                           + person(228, arms="type", shirt=PAPER, face_kind="flat")
                           + f'<circle cx="203" cy="98" r="8" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + f'<path d="M212 118 q16 10 32 0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
                           + f'<g transform="rotate(-6 234 68)">'
                           f'<rect x="200" y="28" width="68" height="80" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           f'<path d="M200 28 h68 v80 h-68 Z M206 34 h56 v68 h-56 Z" fill="none" stroke="{LIGHT}" stroke-width="2"/>'
                           f'<circle cx="234" cy="62" r="20" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           f'<path d="M218 52 q12 -10 26 -7 M222 45 q10 -6 20 -3" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
                           f'<circle cx="227" cy="60" r="2.6" fill="{INK}"/><circle cx="241" cy="60" r="2.6" fill="{INK}"/>'
                           f'<path d="M227 72 h14" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
                           f'<path d="M212 108 l8 -14 h28 l8 14 Z" fill="{SHIRT}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
                           f'<path d="M268 108 l-12 -2 l4 -12 Z" fill="{LIGHT}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/></g>'
                           + person(326, arms="down", face_kind="flat")
                           + f'<rect x="296" y="122" width="18" height="42" fill="{PAPER}"/>'
                           + f'<path d="M314 142 L292 94 L270 48" stroke="{INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
                           + f'<path d="M270 48 l-8 -6 M270 48 l2 -10" stroke="{INK}" stroke-width="4" stroke-linecap="round" fill="none"/>',
                           "He holds a printed photo of his own face over his friend's face while the friend types."),
                  "A printed photo of his face, held over his friend's face. The friend types."),
        ],
        series="Building with AI",
    ),
    trend(
        "reply-all", "2026-12-28", "Reply all",
        "One email asks everyone to stop replying all. Everyone replies.",
        "The meeting invite also went to everyone.",
        [
            panel([("That should fix it.", "right")],
                  svg_wrap(ground() + desk(24, 196, 230)
                           + laptop(34, 184, 210, ["TO: EVERYONE (200)", "Please stop", "replying all."], 22)
                           + f'<g transform="rotate(-8 150 52)"><rect x="96" y="34" width="108" height="34" fill="none" stroke="{SHIRT}" stroke-width="4"/>'
                           + text(150, 60, "SENT", 26, fill=SHIRT) + "</g>"
                           + f'<rect x="252" y="170" width="26" height="24" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + f'<path d="M284 174 q14 4 0 14 M264 158 q4 -8 0 -14 M276 158 q4 -8 0 -14" fill="none" stroke="{GREY}" stroke-width="3" stroke-linecap="round"/>'
                           + person(336, arms="type", shirt=LIGHT, flip=True)
                           + f'<path d="M336 118 l-7 12 l7 34 l7 -34 Z" fill="{INK}"/>',
                           "The boss sends an email: please stop replying all."),
                  "Boss at a laptop. The email says: please stop replying all."),
            panel([("It's fixing it loudly.", "left")],
                  svg_wrap(ground()
                           + screen(14, 8, 206, 66, ["INBOX  47", "12 \u2192 31 \u2192 47"], 28)
                           + f'<rect x="196" y="96" width="118" height="44" rx="20" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(255, 126, "Got it.", 24)
                           + f'<rect x="250" y="146" width="128" height="44" rx="20" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
                           + text(314, 176, "Thanks!", 24)
                           + f'<rect x="150" y="196" width="196" height="44" rx="20" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(248, 226, "Please remove me.", 23)
                           + f'<rect x="238" y="52" width="64" height="40" rx="18" fill="{WASH}" stroke="{INK}" stroke-width="3.5"/>'
                           + text(270, 79, "+1", 23)
                           + f'<rect x="316" y="34" width="70" height="40" rx="18" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + text(351, 61, "Same.", 21)
                           + phone(28, 118, 46, ["47"], 20, rotate=-6)
                           + f'<path d="M18 130 l-8 -6 M84 124 l8 -8 M20 176 l-9 2" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
                           + person(116, arms="facepalm", face_kind="worried", s=0.58),
                           "The inbox counter reads 47. Replies say got it, thanks, please remove me."),
                  "Inbox: 47. Got it. Thanks! Please remove me."),
            panel([("Meeting tomorrow about this.", "right")],
                  svg_wrap(ground() + desk(24, 196, 230)
                           + laptop(34, 184, 210, ["MEETING TOMORROW", "about this email"], 23)
                           + f'<rect x="64" y="128" width="150" height="40" rx="10" fill="{SHIRT}" stroke="{INK}" stroke-width="4"/>'
                           + text(139, 157, "REPLY ALL", 25, fill=PAPER)
                           + f'<path d="M224 138 l24 10 l-24 10 Z" fill="{PAPER}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
                           + text(139, 50, "200 invited", 26)
                           + person(336, arms="type", shirt=LIGHT, flip=True)
                           + f'<path d="M336 118 l-7 12 l7 34 l7 -34 Z" fill="{INK}"/>',
                           "The boss types again. The reply all button is highlighted."),
                  "The boss hits reply all again, for the meeting."),
        ],
    ),
    trend(
        "four-fifty", "2026-12-28", "$4.50",
        "A coffee receipt meets six approvers.",
        "Six people approved nothing for $4.50. That's $0.75 of approval each.",
        [
            panel([("Simple one.", "right")],
                  svg_wrap(ground()
                           + f'<rect x="52" y="18" width="150" height="196" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + text(127, 58, "COFFEE", 27)
                           + text(127, 104, "$4.50", 40)
                           + f'<path d="M74 132 h106 M74 156 h106 M74 180 h70" stroke="{LIGHT}" stroke-width="5" stroke-linecap="round"/>'
                           + f'<path d="M52 214 l13 10 l13 -10 l13 10 l13 -10 l13 10 l13 -10 l13 10 l13 -10 l13 10 l13 -10 l13 10 l7 -6" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
                           + f'<rect x="222" y="150" width="44" height="38" rx="6" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M266 158 q22 6 0 24 M234 138 q5 -10 0 -18 M252 138 q5 -10 0 -18" fill="none" stroke="{GREY}" stroke-width="3.5" stroke-linecap="round"/>'
                           + f'<path d="M244 108 v-34 M230 88 l14 -16 l14 16" fill="none" stroke="{SHIRT}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
                           + text(244, 214, "uploaded", 20, fill=GREY)
                           + person(336, arms="point", s=0.66),
                           "A receipt for one coffee, $4.50. He points at it, pleased."),
                  "One receipt. Coffee, $4.50. Simple one."),
            panel([("It's coffee.", "left")],
                  svg_wrap(ground()
                           + head_only(52, 52, 0.4, "flat") + head_only(112, 52, 0.4, "flat")
                           + head_only(172, 52, 0.4, "flat") + head_only(232, 52, 0.4, "flat")
                           + head_only(292, 52, 0.4, "flat") + head_only(352, 52, 0.4, "flat")
                           + f'<path d="M78 52 h8 M138 52 h8 M198 52 h8 M258 52 h8 M318 52 h8" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + text(52, 16, "?", 24, fill=GREY) + text(172, 16, "?", 24, fill=GREY)
                           + text(292, 16, "?", 24, fill=GREY)
                           + text(238, 104, "6 approvers, 0 approvals", 23)
                           + screen(150, 122, 228, 84, ["9 attachments", "receipt for the receipt"], 22)
                           + person(72, arms="shrug", face_kind="worried", s=0.62),
                           "Six approvers in a chain. The form wants 9 attachments and a receipt for the receipt."),
                  "Six approvers. Nine attachments. A receipt for the receipt."),
            panel([("Cheaper to keep it as art.", "right")],
                  svg_wrap(ground()
                           + f'<rect x="46" y="16" width="190" height="190" fill="{WASH}" stroke="{INK}" stroke-width="7"/>'
                           + f'<rect x="76" y="36" width="130" height="150" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + text(141, 74, "COFFEE", 24)
                           + text(141, 116, "$4.50", 36)
                           + f'<g transform="rotate(-9 141 156)"><rect x="66" y="136" width="150" height="40" fill="none" stroke="{INK}" stroke-width="4"/>'
                           + text(141, 165, "REJECTED", 27) + "</g>"
                           + f'<path d="M60 0 L110 16 M226 0 L176 16" stroke="{LIGHT}" stroke-width="10" stroke-linecap="round"/>'
                           + f'<rect x="246" y="52" width="140" height="56" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + text(316, 78, "Coffee, $4.50", 20) + text(316, 101, "REJECTED, 2026", 18)
                           + f'<path d="M40 208 q100 -24 200 0" fill="none" stroke="{SHIRT}" stroke-width="5" stroke-linecap="round"/>'
                           + f'<path d="M40 226 v-44 M240 226 v-44" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                           + person(336, arms="crossed", face_kind="flat", s=0.6),
                           "The rejected receipt hangs framed on the wall like art."),
                  "Framed on the wall, stamped REJECTED. Art now."),
        ],
    ),
    trend(
        "worth-it", "2026-12-28", "Worth it",
        "A 4 PM coffee. Two lines on a chart. One verdict at 2 AM.",
        "Decaf is just coffee with the volume turned down.",
        [
            panel([],
                  svg_wrap(ground()
                           + f'<circle cx="40" cy="36" r="17" fill="{WASH}" stroke="{INK}" stroke-width="3.5"/>'
                           + f'<path d="M40 8 v-6 M14 36 h-6 M66 36 h6 M22 18 l-5 -5 M58 18 l5 -5" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
                           + text(98, 48, "4 PM", 30)
                           + person(64, arms="hold", s=0.66)
                           + f'<rect x="92" y="156" width="38" height="32" rx="6" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
                           + f'<path d="M130 164 q18 5 0 18 M102 146 q4 -9 0 -16 M118 146 q4 -9 0 -16" fill="none" stroke="{GREY}" stroke-width="3.5" stroke-linecap="round"/>'
                           + f'<path d="M140 36 v150 h230" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + f'<path d="M148 176 C220 150 300 110 362 66" fill="none" stroke="{SHIRT}" stroke-width="5" stroke-linecap="round"/>'
                           + f'<path d="M148 186 C230 182 310 140 362 40" fill="none" stroke="{INK}" stroke-width="5" stroke-dasharray="9 8" stroke-linecap="round"/>'
                           + text(252, 96, "alertness", 22, fill=SHIRT)
                           + text(316, 34, "regret", 22)
                           + text(330, 210, "tonight \u2192", 19, fill=GREY),
                           "4 PM. A coffee next to a chart: alertness rising, regret rising faster."),
                  "4 PM coffee. Alertness up. Regret up faster."),
            panel([],
                  svg_wrap(ground() + bed(24, 190, 236)
                           + head_only(66, 164, 0.58, "o")
                           + f'<circle cx="118" cy="128" r="6" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
                           + f'<circle cx="134" cy="110" r="9" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
                           + f'<ellipse cx="150" cy="78" rx="32" ry="22" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + f'<rect x="137" y="67" width="26" height="20" rx="4" fill="{PAPER}" stroke="{INK}" stroke-width="3.5"/>'
                           + text(52, 40, "\u2605", 20, fill=GREY) + text(96, 26, "\u2605", 16, fill=GREY)
                           + text(150, 44, "\u2605", 18, fill=GREY)
                           + text(338, 44, "2 AM", 30)
                           + f'<path d="M252 22 a20 20 0 1 0 14 34 a15 15 0 1 1 -14 -34" fill="{LIGHT}" stroke="{INK}" stroke-width="3.5"/>'
                           + f'<path d="M196 66 v92 h176" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + f'<path d="M204 148 C260 132 320 108 364 88" fill="none" stroke="{SHIRT}" stroke-width="5" stroke-linecap="round"/>'
                           + f'<path d="M204 156 C270 152 330 116 364 76" fill="none" stroke="{INK}" stroke-width="5" stroke-dasharray="9 8" stroke-linecap="round"/>'
                           + f'<circle cx="338" cy="98" r="13" fill="none" stroke="{INK}" stroke-width="4"/>',
                           "2 AM. Wide awake in bed. On the chart, the regret line has crossed alertness."),
                  "2 AM. Wide awake. The lines have crossed."),
            panel([],
                  svg_wrap(ground()
                           + f'<path d="M56 30 v168 h280" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                           + f'<path d="M66 186 C150 156 240 112 326 62" fill="none" stroke="{SHIRT}" stroke-width="5" stroke-linecap="round"/>'
                           + f'<path d="M66 194 C160 188 250 140 326 38" fill="none" stroke="{INK}" stroke-width="5" stroke-dasharray="9 8" stroke-linecap="round"/>'
                           + f'<circle cx="272" cy="88" r="15" fill="none" stroke="{INK}" stroke-width="4"/>'
                           + text(150, 128, "worth it", 34, rotate=-4)
                           + f'<path d="M96 142 q54 8 108 -4" fill="none" stroke="{SHIRT}" stroke-width="4" stroke-linecap="round"/>'
                           + text(286, 52, "2 AM", 22, fill=GREY)
                           + f'<path d="M312 104 l24 -32 l10 8 l-24 32 l-14 4 Z" fill="{WASH}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
                           + person(356, arms="point", face_kind="flat", s=0.62, flip=True),
                           "He writes worth it under the point where the lines cross."),
                  "Under the crossing point, in pen: worth it."),
        ],
    ),
]
