#!/usr/bin/env python3
"""Generate Bloom boy sprite variants (idle/walk/north/south/sow/
celebrate/sleep + blink frames) as clean pixel sprites.

Water (gardener.png) and harvest base (gardener-empty.png) are the
reference character and are NOT regenerated. Every variant here is
drawn whole -- hat, face/hair, diagonal-wrap tunic, belt, arms,
trousers, boots -- on the same 160x223 canvas, same palette,
outline and baseline (feet y=200), so no pose needs a flat overlay
painted over another sprite.

Run: python3 scripts/generate-boy-sprites.py
Output: raw-assets/preload{m}/core{tps}/gardener-<state>.png
"""
import math
import os
import random

from PIL import Image, ImageDraw

W, H = 160, 223
BASE = 200  # feet baseline, matches gardener-empty
OUT = os.path.join(os.path.dirname(__file__), "..",
                   "raw-assets", "preload{m}", "core{tps}")

# Palette sampled from gardener-empty.png (the reference sprite).
OUTLINE = (43, 32, 24, 255)
HAIR = (43, 32, 24, 255)
SKIN = (242, 196, 155, 255)
SKIN_SH = (214, 158, 112, 255)
CHEEK = (232, 154, 122, 255)
TUNIC = (58, 104, 184, 255)
TUNIC_LT = (74, 128, 205, 255)
TUNIC_DK = (39, 78, 143, 255)
TUNIC_XDK = (33, 66, 122, 255)
WRAP = (246, 240, 222, 255)
BELT = (122, 74, 33, 255)
BELT_DK = (95, 58, 26, 255)
TROUSER = (52, 74, 110, 255)
TROUSER_DK = (40, 58, 88, 255)
BOOT = (138, 90, 42, 255)
BOOT_DK = (95, 58, 26, 255)
STRAW = (222, 170, 84, 255)
STRAW_LT = (243, 195, 108, 255)
STRAW_DK = (180, 130, 62, 255)
STRAW_XDK = (146, 102, 44, 255)


class Canvas:
    def __init__(self, seed=7):
        self.im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
        self.rng = random.Random(seed)

    def poly(self, pts, fill, outline=OUTLINE, width=3):
        self.d.polygon(pts, fill=fill)
        if outline:
            self.d.line(pts + [pts[0]], fill=outline, width=width,
                        joint="curve")

    def line(self, pts, fill, width=3):
        self.d.line(pts, fill=fill, width=width, joint="curve")

    def ellipse(self, box, fill, outline=OUTLINE, width=3):
        self.d.ellipse(box, fill=fill, outline=outline, width=width)

    def speckle(self, box, color, count, size=2):
        x0, y0, x1, y1 = box
        for _ in range(count):
            x = self.rng.uniform(x0, x1)
            y = self.rng.uniform(y0, y1)
            if self.im.getpixel((int(x), int(y)))[3] > 0:
                self.d.rectangle([x, y, x + size, y + size], fill=color)

    def limb(self, pts, width, fill, outline=OUTLINE):
        """Thick jointed limb: outline pass, fill pass, highlight."""
        self.d.line(pts, fill=outline, width=width + 5, joint="curve")
        self.d.line(pts, fill=fill, width=width, joint="curve")
        for x, y in pts:
            r = width / 2
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=fill)
        hx = [(x - 3, y - 2) for x, y in pts]
        self.d.line(hx, fill=(255, 255, 255, 28), width=2, joint="curve")

    def hand(self, x, y, r=8, fingers="down"):
        self.ellipse([x - r, y - r, x + r, y + r], SKIN, width=3)
        if fingers == "down":
            for dx in (-5, 0, 5):
                self.line([(x + dx, y + r - 2), (x + dx * 1.2, y + r + 5)],
                          SKIN, 4)
                self.line([(x + dx, y + r - 2), (x + dx * 1.2, y + r + 5)],
                          OUTLINE, 1)
        elif fingers == "up":
            for dx in (-5, 0, 5):
                self.line([(x + dx, y - r + 2), (x + dx * 1.3, y - r - 6)],
                          SKIN, 4)

    def boot(self, x, y, toe=1):
        """Boot with toe pointing toe direction; sole at y."""
        pts = [(x - 10, y - 20), (x + 8, y - 20), (x + 9, y - 8),
               (x + 9 + toe * 12, y - 5), (x + 9 + toe * 12, y),
               (x - 10, y)]
        self.poly(pts, BOOT)
        self.line([(x - 10, y - 6), (x + 9 + toe * 12, y - 6)], BOOT_DK, 3)
        self.line([(x - 6, y - 17), (x + 4, y - 17)], (180, 130, 95, 255), 3)

    def hat(self, cx=80, top=4, brim_y=52, rx=60, tilt=0):
        """Conical straw hat: shaded cone, woven rings, wide brim."""
        apex = (cx - 6, top)
        left = (cx - rx, brim_y + tilt)
        right = (cx + rx, brim_y - tilt)
        # Brim underside first (ellipse), then cone over it.
        self.ellipse([cx - rx, brim_y - 11, cx + rx, brim_y + 13],
                     STRAW_DK, width=3)
        self.poly([apex, right, (cx + rx * .45, brim_y + 4),
                   (cx - rx * .45, brim_y + 4), left], STRAW, width=3)
        # Cone shading: light left, dark right.
        self.poly([apex, (cx + 4, brim_y + 4), (cx - rx * .45, brim_y + 4),
                   left], STRAW_LT, outline=None)
        self.poly([apex, right, (cx + rx * .45, brim_y + 4),
                   (cx + 16, brim_y + 4)], STRAW_DK, outline=None)
        self.line([apex, left], OUTLINE, 3)
        self.line([apex, right], OUTLINE, 3)
        # Woven rings + radial straw strokes.
        for t in (.3, .55, .8):
            y = top + (brim_y - top) * t
            half = rx * t
            self.line([(cx - 6 - half + 6 * t, y), (cx - 6 + half + 6 * t, y)],
                      STRAW_XDK, 2)
        for i in range(-4, 5):
            x = cx + i * rx / 4.6
            self.line([apex, (x, brim_y + 2)], (196, 148, 76, 160), 2)
        self.ellipse([apex[0] - 5, top - 2, apex[0] + 5, top + 7],
                     STRAW_LT, width=2)
        # Brim front edge highlight.
        self.d.arc([cx - rx, brim_y - 11, cx + rx, brim_y + 13],
                   15, 165, fill=STRAW_LT, width=3)

    def save(self, name):
        path = os.path.join(OUT, name + ".png")
        self.im.save(path)
        print("wrote", path)


def side_tunic(c, lean=0):
    """Side-profile torso: diagonal wrap, white inner V, belt."""
    dx = lean
    # Far sleeve behind torso.
    c.poly([(50 + dx, 92), (72 + dx, 88), (70 + dx, 138), (48 + dx, 140)],
           TUNIC_XDK)
    # Torso.
    c.poly([(48 + dx, 88), (98 + dx, 84), (110 + dx, 104),
            (108 + dx, 152), (46 + dx, 152), (44 + dx, 108)], TUNIC)
    c.poly([(48 + dx, 88), (70 + dx, 86), (68 + dx, 152), (46 + dx, 152),
            (44 + dx, 108)], TUNIC_LT, outline=None)
    c.poly([(94 + dx, 85), (110 + dx, 104), (108 + dx, 152),
            (92 + dx, 152)], TUNIC_DK, outline=None)
    # White inner garment V + diagonal wrap edge to opposite belt.
    c.poly([(76 + dx, 84), (100 + dx, 86), (88 + dx, 114)], WRAP, width=2)
    c.line([(100 + dx, 86), (54 + dx, 134)], TUNIC_XDK, 7)
    c.line([(100 + dx, 86), (54 + dx, 134)], WRAP, 3)
    # Belt + knot.
    c.poly([(45 + dx, 132), (109 + dx, 132), (108 + dx, 146),
            (46 + dx, 146)], BELT, width=3)
    c.line([(46 + dx, 139), (108 + dx, 139)], BELT_DK, 3)
    c.ellipse([84 + dx, 133, 98 + dx, 145], BELT_DK, width=2)
    c.speckle((54 + dx, 92, 102 + dx, 150), TUNIC_DK, 26)
    c.speckle((54 + dx, 92, 102 + dx, 150), TUNIC_LT, 18)


def side_head(c, blink=False, bow=0, happy=False):
    """Profile head facing right, hair at back, face under brim."""
    dy = bow
    # Hair mass behind face.
    c.ellipse([46, 44 + dy, 98, 98 + dy], HAIR, width=3)
    # Face.
    c.poly([(68, 52 + dy), (100, 54 + dy), (108, 68 + dy), (106, 86 + dy),
            (92, 96 + dy), (72, 94 + dy), (66, 76 + dy)], SKIN, width=3)
    # Nose.
    c.poly([(102, 70 + dy), (110, 76 + dy), (102, 80 + dy)], SKIN, width=2)
    # Fringe under brim.
    c.poly([(70, 54 + dy), (100, 54 + dy), (96, 64 + dy), (86, 60 + dy),
            (78, 65 + dy), (72, 62 + dy)], HAIR, outline=None)
    # Ear + cheek.
    c.ellipse([76, 72 + dy, 86, 82 + dy], SKIN_SH, width=2)
    c.ellipse([92, 80 + dy, 102, 88 + dy], CHEEK, outline=None)
    if blink or happy:
        c.line([(90, 72 + dy), (100, 72 + dy)], HAIR, 4)
    else:
        c.ellipse([91, 66 + dy, 99, 78 + dy], HAIR, outline=None)
        c.ellipse([94, 68 + dy, 97, 72 + dy], (255, 255, 255, 255),
                  outline=None)
    if happy:
        c.d.arc([90, 78 + dy, 104, 90 + dy], 10, 150, fill=HAIR, width=3)
    else:
        c.line([(96, 86 + dy), (102, 85 + dy)], HAIR, 3)
    # Neck.
    c.poly([(78, 90 + dy), (90, 90 + dy), (90, 100 + dy), (78, 100 + dy)],
           SKIN_SH, outline=None)


def side_legs(c, front, back):
    """front/back = (hipx, kneex, bootx, booty) tuples."""
    for (hx, kx, bx, by), shade in ((back, TROUSER_DK), (front, TROUSER)):
        c.limb([(hx, 148), (kx, 172), (bx, by - 16)], 20, shade)
        c.boot(bx, by, toe=1)


def arm_down(c, shoulder=(88, 96), elbow=(84, 132), hand=(86, 148)):
    c.limb([shoulder, elbow], 20, TUNIC)
    c.limb([elbow, hand], 13, SKIN)
    c.hand(hand[0], hand[1], 8)


def redraw_wrap(c, lean=0):
    """Diagonal wrap over the near arm so it never disappears."""
    c.line([(100 + lean, 86), (54 + lean, 134)], TUNIC_XDK, 7)
    c.line([(100 + lean, 86), (54 + lean, 134)], WRAP, 3)
    c.poly([(45 + lean, 132), (109 + lean, 132), (108 + lean, 146),
            (46 + lean, 146)], BELT, width=3)
    c.line([(46 + lean, 139), (108 + lean, 139)], BELT_DK, 3)


def make_idle(blink=False):
    # Front three-quarter idle: both sleeved arms, wrap, feet apart.
    return front_body(Canvas(11), arms="down", blink=blink)


def make_walk(phase=0, blink=False):
    c = Canvas(12 + phase)
    if phase == 0:  # front leg forward, back leg trailing, arm back
        front, back = (84, 104, 116, BASE - 6), (66, 50, 36, BASE)
        elbow, hand = (72, 126), (62, 146)
    else:           # passing: legs under body, arm forward
        front, back = (84, 88, 92, BASE), (66, 72, 70, BASE - 6)
        elbow, hand = (98, 126), (108, 144)
    side_legs(c, front, back)
    c.limb([(64, 96), (60, 120)], 15, TUNIC_XDK)
    c.limb([(60, 120), (64, 140)], 11, SKIN_SH)
    c.hand(64, 142, 7)
    side_tunic(c, lean=3)
    side_head(c, blink=blink)
    arm_down(c, (90, 96), elbow, hand)
    redraw_wrap(c, lean=3)
    c.hat(cx=82)
    return c


def front_body(c, back=False, phase=0, arms="swing", happy=False,
               blink=False):
    """Front (south/celebrate) or back (north) whole body."""
    # Legs stride.
    if phase == 0:
        legs = [((66, 148), (54, 172), (46, BASE - 6)),
                ((92, 148), (104, 172), (112, BASE))]
    else:
        legs = [((66, 148), (58, 170), (52, BASE - 10)),
                ((92, 148), (100, 172), (106, BASE))]
    if arms == "down":  # idle: narrow stance, south stride differs
        legs = [((66, 148), (64, 172), (62, BASE)),
                ((92, 148), (94, 172), (96, BASE))]
    if arms == "up":  # celebrate: legs apart, knees bent
        legs = [((66, 148), (54, 170), (52, BASE)),
                ((92, 148), (104, 170), (106, BASE))]
    for hip, knee, (bx, by) in legs:
        c.limb([hip, knee, (bx, by - 16)], 20, TROUSER)
        c.boot(bx, by, toe=0)
    # Torso.
    c.poly([(44, 90), (62, 82), (96, 82), (114, 90), (112, 152),
            (46, 152)], TUNIC)
    c.poly([(44, 90), (64, 83), (64, 152), (46, 152)], TUNIC_LT,
           outline=None)
    c.poly([(96, 83), (114, 90), (112, 152), (96, 152)], TUNIC_DK,
           outline=None)
    if back:
        # Back wrap seam diagonal + centre seam, no face details.
        c.line([(58, 92), (100, 132)], TUNIC_XDK, 5)
        c.line([(79, 84), (79, 132)], TUNIC_DK, 3)
    else:
        c.poly([(68, 82), (90, 82), (79, 110)], (93,138,60,255), width=2)
        c.poly([(70,82),(88,82),(79,98)], WRAP, outline=None)
        c.line([(90, 84), (58, 134)], TUNIC_XDK, 5)
        c.line([(90, 84), (58, 134)], WRAP, 2)
    c.poly([(45, 132), (113, 132), (112, 146), (46, 146)], BELT, width=3)
    c.line([(46, 139), (112, 139)], BELT_DK, 3)
    if not back:
        c.ellipse([72, 133, 86, 145], BELT_DK, width=2)
    c.speckle((56, 92, 102, 150), TUNIC_DK, 26)
    c.speckle((56, 92, 102, 150), TUNIC_LT, 18)
    # Arms.
    if arms == "up":
        for side in (-1, 1):
            shoulder = (79 + side * 24, 92)
            elbow = (79 + side * 56, 66)
            hand = (79 + side * 62, 22)
            c.limb([shoulder, elbow], 19, TUNIC)
            c.limb([elbow, hand], 11, SKIN)
            c.hand(hand[0], hand[1], 9, fingers="up")
    else:
        swing = 0 if arms == "down" else (14 if phase == 0 else -14)
        for side, dy in ((-1, swing), (1, -swing)):
            shoulder = (79 + side * 25, 94)
            elbow = (79 + side * 33, 120 + dy // 2)
            hand = (79 + side * 31, 144 + dy)
            c.limb([shoulder, elbow], 19, TUNIC)
            c.limb([elbow, hand], 11, SKIN)
            c.hand(hand[0], hand[1], 8)
    # Head.
    if back:
        # Hair mass fills under brim to shoulders: no head void,
        # ears at sides, strands + nape over tunic collar.
        c.ellipse([52, 68, 62, 84], SKIN, width=2)
        c.ellipse([96, 68, 106, 84], SKIN, width=2)
        c.poly([(60,48),(98,48),(94,76),(88,90),(70,90),(64,76)],
               (86,64,46,255), width=3)
        c.poly([(70,92),(88,92),(88,100),(70,100)], SKIN_SH, outline=None)
        for x in (62, 72, 82, 92):
            c.line([(x, 54), (x - 2, 94)], (86, 64, 46, 255), 3)
            c.line([(x + 4, 54), (x + 3, 90)], (30, 22, 18, 255), 2)
    else:
        c.ellipse([56, 48, 102, 96], SKIN, width=3)
        c.poly([(56, 62), (58, 48), (100, 48), (102, 62), (92, 56),
                (84, 62), (76, 55), (66, 62)], HAIR, outline=None)
        c.poly([(54,58),(64,58),(62,92),(54,88)], HAIR, width=2)
        c.poly([(94,58),(104,58),(104,88),(96,92)], HAIR, width=2)
        c.ellipse([54, 68, 62, 80], SKIN, width=2)
        c.ellipse([96, 68, 104, 80], SKIN, width=2)
        for ex in (68, 86):
            if blink or happy:
                c.line([(ex, 72), (ex + 8, 72)], HAIR, 4)
            else:
                c.ellipse([ex, 66, ex + 7, 77], HAIR, outline=None)
                c.ellipse([ex + 2, 68, ex + 5, 72], (255, 255, 255, 255),
                          outline=None)
        c.ellipse([60, 78, 70, 86], CHEEK, outline=None)
        c.ellipse([88, 78, 98, 86], CHEEK, outline=None)
        if happy:
            c.d.pieslice([70, 76, 88, 92], 0, 180, fill=(150, 70, 50, 255),
                         outline=OUTLINE, width=2)
            c.line([(72, 80), (86, 80)], (255, 255, 255, 255), 3)
        else:
            c.d.arc([71, 76, 87, 90], 15, 165, fill=HAIR, width=3)
    c.hat(cx=79)
    return c


def make_sow():
    c = Canvas(21)
    side_legs(c, (84, 90, 94, BASE), (66, 62, 58, BASE))
    side_tunic(c, lean=4)
    side_head(c)
    # Packet arm: bent, hand gripping packet at waist.
    c.limb([(90, 96), (98, 118)], 17, TUNIC)
    # Seed packet (display ~12x16px => raw 39x52), cream + green top.
    px, py = 114, 108
    c.poly([(px, py), (px + 32, py + 4), (px + 30, py + 44),
            (px - 2, py + 40)], (246, 229, 189, 255), width=3)
    c.poly([(px, py), (px + 32, py + 4), (px + 32, py + 15),
            (px, py + 11)], (123, 162, 63, 255), outline=None)
    c.ellipse([px + 12, py + 22, px + 26, py + 36], (233, 184, 66, 255),
              width=2)
    c.line([(px + 19, py + 36), (px + 19, py + 44)], (93, 138, 60, 255), 3)
    for sx, sy in ((8, 40), (28, 42)):
        c.ellipse([px + sx, py + sy, px + sx + 5, py + sy + 5],
                  (96, 68, 58, 255), outline=None)
    c.limb([(98, 118), (106, 128)], 12, SKIN)
    c.hand(106, 130, 8)
    # Sowing arm reaching down-forward, open hand.
    c.limb([(92, 100), (112, 126)], 16, TUNIC)
    c.limb([(112, 126), (132, 154)], 11, SKIN)
    c.hand(134, 156, 8)
    redraw_wrap(c, lean=4)
    c.hat(cx=82)
    return c


def make_sleep():
    c = Canvas(31)
    # Knees bent, feet together, body slumped forward.
    side_legs(c, (82, 88, 86, BASE), (66, 70, 66, BASE))
    side_tunic(c, lean=6)
    # Limp arms hanging past knees.
    c.limb([(58, 98), (48, 130)], 16, TUNIC_DK)
    c.limb([(48, 130), (50, 154)], 11, SKIN_SH)
    c.hand(50, 156, 7)
    c.limb([(100, 98), (110, 132)], 18, TUNIC)
    c.limb([(110, 132), (112, 158)], 12, SKIN)
    c.hand(112, 160, 8)
    # Bowed head, closed eye, hat drooping forward.
    side_head(c, blink=True, bow=18)
    redraw_wrap(c, lean=6)
    c.hat(cx=88, top=18, brim_y=70, tilt=14)
    return c


# --- Reference-derived side states ---------------------------------
# Reviewer P0 (2026-12-27): generated side states broke identity
# (missing arms, zero stride, sash/hair slab, sleep/sow ghosts).
# Side states now derive from the water/harvest reference body
# (gardener-empty): same hat/head/tunic identity, arms/legs/props
# swapped per state. No flat overlay over a standing ghost.
class ImgCanvas:
    def __init__(self, im):
        self.im = im
    def save(self, name):
        path = os.path.join(OUT, name + ".png")
        self.im.save(path)
        print("wrote", path)

_REF = None
def _reference():
    global _REF
    if _REF is None:
        _REF = Image.open(os.path.join(OUT, "gardener-empty.png")
                          ).convert("RGBA")
    return _REF

def _erase(im, box):
    ImageDraw.Draw(im).rectangle(box, fill=(0, 0, 0, 0))

def _tex_limb(im, pts, width, fill, seed=4):
    """Shaded limb: outline, fill, fold speckles (no joint dots)."""
    d = ImageDraw.Draw(im)
    d.line(pts, fill=OUTLINE, width=width + 6, joint="curve")
    d.line(pts, fill=fill, width=width, joint="curve")
    rng = random.Random(seed)
    for _ in range(50):
        t = rng.random()
        i = min(len(pts) - 2, int(t * (len(pts) - 1)))
        f = t * (len(pts) - 1) - i
        x = pts[i][0] + (pts[i+1][0] - pts[i][0]) * f \
            + rng.randint(-width // 3, width // 3)
        y = pts[i][1] + (pts[i+1][1] - pts[i][1]) * f \
            + rng.randint(-width // 3, width // 3)
        if 0 <= x < W and 0 <= y < H and im.getpixel((int(x), int(y)))[3]:
            d.point((x, y), fill=rng.choice([TUNIC_DK, TUNIC_LT]))

def _ref_boot(im, x, y, scale=1.0):
    boot = _reference().crop((24, 164, 60, 192))
    if scale != 1.0:
        boot = boot.resize((int(boot.width * scale),
                            int(boot.height * scale)), Image.NEAREST)
    im.alpha_composite(boot, (int(x - boot.width / 2),
                              int(y - boot.height)))

def _ref_hand(im, x, y, r=9):
    d = ImageDraw.Draw(im)
    d.ellipse([x-r, y-r, x+r, y+r], fill=SKIN, outline=OUTLINE, width=3)
    for dx in (-5, 0, 5):
        d.line([(x+dx, y+r-2), (x+dx*1.2, y+r+5)], fill=SKIN, width=4)

def _ref_arm(im, shoulder, elbow, hand, far=False):
    sleeve = TUNIC_DK if far else TUNIC
    _tex_limb(im, [shoulder, elbow], 17 if far else 20, sleeve)
    _tex_limb(im, [elbow, hand], 15 if far else 17, sleeve, seed=9)
    _ref_hand(im, hand[0], hand[1], 8 if far else 9)

def _ref_legs(im, front, back):
    _tex_limb(im, [(62, 146), back[0], (back[1], back[2]-18)],
              19, TROUSER_DK, seed=6)
    _ref_boot(im, back[1], back[2], scale=.92)
    _tex_limb(im, [(46, 146), front[0], (front[1], front[2]-18)],
              21, TROUSER, seed=7)
    _ref_boot(im, front[1], front[2])

def _side_base():
    im = _reference().copy()
    _erase(im, [0, 149, W, H])       # shadow + standing legs
    _erase(im, [79, 86, 100, 155])   # flat far-arm patch
    _erase(im, [0, 84, 61, 151])     # near arm + pouch
    d = ImageDraw.Draw(im)
    # Tapered torso, rounded shoulder, flared hem, fold shading.
    d.polygon([(28,94),(44,84),(76,83),(88,96),(87,138),(90,150),
               (26,150),(23,118)], fill=TUNIC, outline=OUTLINE, width=3)
    d.polygon([(28,94),(46,85),(50,150),(26,150),(23,118)],
              fill=TUNIC_LT)
    d.polygon([(72,84),(88,96),(87,138),(90,150),(70,150)],
              fill=TUNIC_DK)
    d.line([(82,86),(52,124)], fill=TUNIC_XDK, width=4)
    d.line([(82,86),(52,124)], fill=WRAP, width=2)
    d.polygon([(68,83),(86,86),(76,100)], fill=(122,74,33,255), outline=OUTLINE, width=2)
    d.polygon([(18,118),(34,116),(36,140),(20,144)], fill=(138,90,42,255), outline=OUTLINE, width=3)
    d.line([(20,126),(35,124)], fill=BELT_DK, width=3)
    d.rectangle([27,124,88,138], fill=BELT, outline=OUTLINE, width=3)
    d.line([(27,131),(88,131)], fill=BELT_DK, width=3)
    for x in (36, 58, 78):
        d.line([(x,96),(x-3,122)], fill=TUNIC_DK, width=2)
    rng = random.Random(4)
    for _ in range(150):
        x, y = rng.randint(25,85), rng.randint(86,148)
        if im.getpixel((x,y))[3]:
            d.point((x,y), fill=rng.choice([TUNIC_DK, TUNIC_LT]))
    return im

def _blink(im):
    d = ImageDraw.Draw(im)
    d.rectangle([62,62,88,76], fill=SKIN)
    d.line([(66,70),(76,70)], fill=HAIR, width=4)
    d.line([(80,70),(86,70)], fill=HAIR, width=3)
    return im

def make_walk(phase=0, blink=False):
    im = _side_base()
    if phase == 0:  # contact: front boot fwd, near arm back
        _ref_arm(im, (72,94), (86,116), (88,138), far=True)
        _ref_legs(im, ((76,168),104,196), ((38,170),24,200))
        _ref_arm(im, (42,94), (26,118), (14,138))
    else:           # passing stride, near arm forward
        _ref_arm(im, (72,94), (56,118), (42,140), far=True)
        _ref_legs(im, ((72,168),92,196), ((48,172),42,200))
        _ref_arm(im, (42,94), (64,114), (86,132))
    return ImgCanvas(_blink(im) if blink else im)

def make_sow():
    im = _side_base()
    _ref_arm(im, (72,94), (88,116), (98,132), far=True)
    _ref_legs(im, ((54,170),62,200), ((72,170),88,198))
    d = ImageDraw.Draw(im)
    # Packet gripped by far hand over its left edge.
    d.polygon([(86,100),(124,106),(120,150),(84,144)],
              fill=(160,110,62,255), outline=OUTLINE, width=3)
    d.polygon([(86,100),(124,106),(123,120),(85,114)],
              fill=(122,74,33,255), outline=OUTLINE, width=2)
    d.ellipse([99,124,117,142], fill=(246,229,189,255),
              outline=OUTLINE, width=2)
    _ref_hand(im, 90, 124, 9)
    d.line([(90,116),(102,122)], fill=SKIN, width=8)
    for fx in (96,102,108): d.line([(fx,112),(fx-2,126)], fill=SKIN, width=5)
    d.line([(94,118),(104,124)], fill=OUTLINE, width=2)
    # Sowing arm reaches down-forward, open hand past packet.
    _ref_arm(im, (42,94), (68,122), (96,152))
    return ImgCanvas(im)

def make_sleep():
    im = _side_base()
    _ref_arm(im, (72,96), (84,128), (86,154), far=True)
    _ref_legs(im, ((50,172),54,200), ((70,172),80,200))
    _ref_arm(im, (42,96), (34,128), (36,156))
    # Bowed head+hat from reference, no standing ghost under it.
    head = _reference().crop((0,0,130,92))
    _erase(im, [0,0,W,92])
    d = ImageDraw.Draw(im)
    d.polygon([(42,70),(84,70),(88,96),(40,96)], fill=HAIR)
    bowed = head.rotate(-7, center=(62,58),
                        resample=Image.NEAREST, expand=False)
    im.alpha_composite(bowed, (12,18))
    d = ImageDraw.Draw(im)
    d.ellipse([68,62,102,92], fill=(242,196,155,255), outline=OUTLINE, width=3)
    d.polygon([(68,66),(102,64),(100,74),(86,70),(74,76),(68,74)], fill=HAIR)
    d.ellipse([76,80,86,87], fill=CHEEK)
    d.arc([78,74,92,86], 15, 165, fill=(120,84,60,255), width=3)
    d.line([(94,84),(99,85)], fill=OUTLINE, width=3)
    return ImgCanvas(im)


def main():
    os.makedirs(OUT, exist_ok=True)
    make_idle().save("gardener-idle")
    make_idle(blink=True).save("gardener-idle-blink")
    make_walk(0).save("gardener-walk")
    make_walk(0, blink=True).save("gardener-walk-blink")
    make_walk(1).save("gardener-walk2")
    make_walk(1, blink=True).save("gardener-walk2-blink")
    front_body(Canvas(41), back=True, phase=0).save("gardener-north")
    front_body(Canvas(42), back=True, phase=1).save("gardener-north2")
    front_body(Canvas(43), phase=0).save("gardener-south")
    front_body(Canvas(43), phase=0, blink=True).save("gardener-south-blink")
    front_body(Canvas(44), phase=1).save("gardener-south2")
    front_body(Canvas(44), phase=1, blink=True).save("gardener-south2-blink")
    make_sow().save("gardener-sow")
    front_body(Canvas(51), arms="up", happy=True).save("gardener-celebrate")
    make_sleep().save("gardener-sleep")


if __name__ == "__main__":
    main()
