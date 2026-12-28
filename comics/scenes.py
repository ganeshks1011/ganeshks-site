"""SVG scene builders for comics. Ink #111, paper #fff, shirt #2e86ab, greys only.

Every scene is a 400x250 viewBox. Dialogue lives in HTML above the scene;
only labels that belong to objects (screens, signs, shelves) are drawn here.
"""

INK = "#111"
PAPER = "#fff"
SHIRT = "#2e86ab"
GREY = "#666"
LIGHT = "#d9d9d9"
WASH = "#f4f4f4"
HAND = "'Patrick Hand','Segoe Print','Comic Sans MS',cursive"
GROUND_Y = 228


def ground(y=GROUND_Y):
    return (
        f'<path d="M10 {y} q70 -5 140 -1 t140 -1 t100 -2" fill="none" '
        f'stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    )


def text(x, y, s, size=25, anchor="middle", fill=INK, rotate=0):
    rot = f' transform="rotate({rotate} {x} {y})"' if rotate else ""
    return (
        f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{HAND}" '
        f'font-size="{size}" fill="{fill}"{rot}>{s}</text>'
    )


ARMS = {
    "down": "M-27 54 q-14 26 -10 52 M27 54 q14 26 10 52",
    "crossed": "M-27 58 L24 86 M27 58 L-24 86",
    "point": "M-27 54 q-14 26 -10 52 M27 54 L62 30",
    "shrug": "M-27 54 L-58 30 M27 54 L58 30",
    "up": "M-27 54 q-20 -16 -16 -44 M27 54 q20 -16 16 -44",
    "hold": "M-27 54 L-6 84 M27 54 L6 84",
    "type": "M-27 54 L2 80 M27 54 L44 76",
    "wave": "M-27 54 q-14 26 -10 52 M27 54 q22 -20 14 -48",
    "facepalm": "M-27 54 q-14 26 -10 52 M27 54 q16 -34 -8 -52",
    "carry": "M-27 54 L-44 88 M27 54 L44 88",
    "press": "M-27 54 q-14 26 -10 52 M27 54 L58 62",
    "scroll": "M-27 54 L-4 82 M27 54 L10 84",
    "stretch": "M-27 54 q-26 -24 -20 -52 M27 54 q26 -24 20 -52",
    "flex": "M-27 54 q-30 -6 -34 -34 M27 54 q14 26 10 52",
    "reach": "M-27 54 L-58 66 M27 54 q14 26 10 52",
}


def face(kind):
    eyes = (
        f'<circle cx="-11" cy="-2" r="3.5" fill="{INK}"/>'
        f'<circle cx="11" cy="-2" r="3.5" fill="{INK}"/>'
    )
    if kind == "sleepy":
        eyes = (
            f'<path d="M-17 -2 h11 M6 -2 h11" stroke="{INK}" stroke-width="3.5" '
            f'stroke-linecap="round" fill="none"/>'
        )
    mouths = {
        "smile": "M-12 13 Q0 23 12 11",
        "flat": "M-10 16 h20",
        "worried": "M-10 19 Q0 12 10 19",
        "sleepy": "M-8 15 Q0 20 8 15",
    }
    if kind == "o":
        mouth = f'<ellipse cx="0" cy="16" rx="6" ry="8" fill="none" stroke="{INK}" stroke-width="3.5"/>'
    else:
        mouth = (
            f'<path d="{mouths.get(kind, mouths["smile"])}" fill="none" '
            f'stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
        )
    brows = ""
    if kind == "worried":
        brows = (
            f'<path d="M-18 -14 l12 5 M18 -14 l-12 5" stroke="{INK}" '
            f'stroke-width="3.5" stroke-linecap="round"/>'
        )
    return eyes + mouth + brows


def person(x, y=GROUND_Y, s=0.72, arms="down", face_kind="smile", shirt=SHIRT, flip=False):
    """Stick figure with feet on y. Local head centre is the origin."""
    top = y - 186 * s
    sx = -s if flip else s
    return f'''<g transform="translate({x},{top}) scale({sx},{s})">
<circle cx="0" cy="0" r="32" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>
<path d="M-28 -12 q16 -14 34 -10 M-22 -22 q14 -8 28 -4 M26 -18 q8 -2 12 -8" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
{face(face_kind)}
<rect x="-27" y="40" width="54" height="66" rx="14" fill="{shirt}" stroke="{INK}" stroke-width="5"/>
<g stroke="{INK}" stroke-width="7" stroke-linecap="round" fill="none"><path d="{ARMS[arms]}"/></g>
<path d="M-12 106 L-15 176 M12 106 L15 176" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>
<ellipse cx="-18" cy="181" rx="12" ry="6" fill="{INK}"/>
<ellipse cx="18" cy="181" rx="12" ry="6" fill="{INK}"/>
</g>'''


def head_only(x, y, s=0.62, face_kind="smile"):
    return f'''<g transform="translate({x},{y}) scale({s})">
<circle cx="0" cy="0" r="32" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>
<path d="M-28 -12 q16 -14 34 -10 M-22 -22 q14 -8 28 -4" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
{face(face_kind)}</g>'''


def robot(x, y=GROUND_Y, s=0.72, arms="down", flip=False):
    top = y - 186 * s
    sx = -s if flip else s
    arm_paths = {
        "down": "M-30 54 L-48 104 M30 54 L48 104",
        "shake": "M-30 54 L-48 104 M30 54 L64 78",
        "up": "M-30 54 L-56 8 M30 54 L56 8",
        "point": "M-30 54 L-48 104 M30 54 L64 40",
    }
    return f'''<g transform="translate({x},{top}) scale({sx},{s})">
<rect x="-30" y="-34" width="60" height="56" rx="12" fill="{WASH}" stroke="{INK}" stroke-width="5"/>
<path d="M0 -34 L0 -52" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
<circle cx="0" cy="-58" r="7" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>
<circle cx="-12" cy="-10" r="5" fill="{INK}"/><circle cx="12" cy="-10" r="5" fill="{INK}"/>
<path d="M-14 8 h28" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<rect x="-32" y="34" width="64" height="72" rx="10" fill="{LIGHT}" stroke="{INK}" stroke-width="5"/>
<circle cx="0" cy="66" r="11" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>
<g stroke="{INK}" stroke-width="7" stroke-linecap="round" fill="none"><path d="{arm_paths[arms]}"/></g>
<path d="M-14 106 L-16 176 M14 106 L16 176" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>
<ellipse cx="-19" cy="181" rx="13" ry="6" fill="{INK}"/>
<ellipse cx="19" cy="181" rx="13" ry="6" fill="{INK}"/>
</g>'''


def screen(x, y, w, h, lines, size=25):
    """A window or sign with centred hand-lettered lines."""
    body = [
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{PAPER}" '
        f'stroke="{INK}" stroke-width="4"/>'
    ]
    step = size + 8
    start = y + h / 2 - (len(lines) - 1) * step / 2 + size * 0.36
    for i, line in enumerate(lines):
        body.append(text(x + w / 2, start + i * step, line, size))
    return "".join(body)


def laptop(x, y, w=150, lines=(), size=24):
    h = w * 0.62
    parts = [
        f'<rect x="{x}" y="{y - h}" width="{w}" height="{h}" rx="7" fill="{PAPER}" '
        f'stroke="{INK}" stroke-width="4"/>',
        f'<path d="M{x - 12} {y + 12} h{w + 24} l-10 -12 h-{w + 4} Z" fill="{LIGHT}" '
        f'stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>',
    ]
    step = size + 7
    start = y - h / 2 - (len(lines) - 1) * step / 2 + size * 0.36
    for i, line in enumerate(lines):
        parts.append(text(x + w / 2, start + i * step, line, size))
    return "".join(parts)


def phone(x, y, w=64, lines=(), size=22, rotate=0):
    h = w * 1.9
    parts = [
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{PAPER}" '
        f'stroke="{INK}" stroke-width="4"/>'
    ]
    step = size + 6
    start = y + h / 2 - (len(lines) - 1) * step / 2 + size * 0.36
    for i, line in enumerate(lines):
        parts.append(text(x + w / 2, start + i * step, line, size))
    inner = "".join(parts)
    if rotate:
        return f'<g transform="rotate({rotate} {x + w / 2} {y + h / 2})">{inner}</g>'
    return inner


def desk(x, y, w=220):
    return (
        f'<path d="M{x} {y} h{w}" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
        f'<path d="M{x + 14} {y} v{ GROUND_Y - y} M{x + w - 14} {y} v{GROUND_Y - y}" '
        f'stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    )


def bed(x, y, w=240):
    return (
        f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="8" fill="{WASH}" stroke="{INK}" stroke-width="4"/>'
        f'<rect x="{x + 8}" y="{y - 20}" width="64" height="24" rx="10" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
        f'<path d="M{x + 16} {y + 26} v{GROUND_Y - y - 26} M{x + w - 16} {y + 26} v{GROUND_Y - y - 26}" '
        f'stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
        f'<path d="M{x + 84} {y + 2} q60 -16 {w - 92} -2 l0 24 l-{w - 92} 0 Z" fill="{LIGHT}" stroke="{INK}" stroke-width="4"/>'
    )


def sweat(x, y):
    return (
        f'<g fill="{PAPER}" stroke="{INK}" stroke-width="3">'
        f'<path d="M{x} {y} q-8 12 0 17 q8 -5 0 -17"/>'
        f'<path d="M{x + 34} {y - 12} q-8 12 0 17 q8 -5 0 -17"/></g>'
    )


def svg_wrap(inner, label):
    return (
        f'<svg class="scene" viewBox="0 0 400 250" role="img" aria-label="{label}">'
        f"{inner}</svg>"
    )
