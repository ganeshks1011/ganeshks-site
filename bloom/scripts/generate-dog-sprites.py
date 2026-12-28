#!/usr/bin/env python3
"""Cute painterly-pixel dog, matching Bloom atlas animals (cat et al).
Canvas 132x118, facing right, feet near y=112. Supersampled shapes,
posterised + speckled for pixel grain."""
import math, random
from PIL import Image, ImageDraw, ImageFilter

SS = 4
W, H = 132, 118
OUT = (56, 33, 17, 255)      # dark brown outline
FUR = (193, 128, 66, 255)    # warm tan
FUR_L = (222, 168, 104, 255)
FUR_D = (160, 102, 52, 255)
EAR = (108, 62, 30, 255)
EAR_L = (150, 96, 52, 255)
CREAM = (246, 229, 189, 255)
CREAM_D = (232, 205, 155, 255)
PINK = (176, 96, 110, 255)  # desaturated, palette-matched
GOLD = (244, 197, 66, 255)
DARK = (43, 28, 18, 255)

def S(v): return v * SS
def box(x0, y0, x1, y1): return [S(x0), S(y0), S(x1), S(y1)]

class Canvas:
    def __init__(self):
        self.im = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
    def ellipse(self, cx, cy, rx, ry, fill, outline=OUT, ow=1.6):
        self.d.ellipse(box(cx-rx, cy-ry, cx+rx, cy+ry), fill=fill,
                       outline=outline, width=int(S(ow)) if outline else 1)
    def rrect(self, x0, y0, x1, y1, r, fill, outline=OUT, ow=1.6):
        self.d.rounded_rectangle(box(x0, y0, x1, y1), radius=S(r), fill=fill,
                                 outline=outline, width=int(S(ow)) if outline else 1)
    def poly(self, pts, fill, outline=OUT, ow=1.4):
        p = [(S(x), S(y)) for x, y in pts]
        self.d.polygon(p, fill=fill)
        if outline:
            self.d.line(p + [p[0]], fill=outline, width=int(S(ow)), joint="curve")
    def line(self, pts, fill, w=2.0):
        self.d.line([(S(x), S(y)) for x, y in pts], fill=fill,
                    width=int(S(w)), joint="curve")
    def arc(self, cx, cy, rx, ry, a0, a1, fill, w=2.0):
        self.d.arc(box(cx-rx, cy-ry, cx+rx, cy+ry), a0, a1, fill=fill,
                   width=int(S(w)))
    def shade(self, cx, cy, rx, ry, color):
        """Soft translucent shading blob, clipped to existing art."""
        layer = Image.new("RGBA", self.im.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.ellipse(box(cx-rx, cy-ry, cx+rx, cy+ry), fill=color)
        layer = layer.filter(ImageFilter.GaussianBlur(S(3)))
        mask = self.im.getchannel("A")
        layer.putalpha(Image.composite(layer.getchannel("A"),
                                       Image.new("L", self.im.size, 0), mask))
        self.im.alpha_composite(layer)
        self.d = ImageDraw.Draw(self.im)
    def finish(self, seed=7):
        # hard pixel grain like the atlas cat: half-res, nearest back up
        im = self.im.resize((W * 3 // 4, H * 3 // 4), Image.LANCZOS)
        im = im.resize((W, H), Image.NEAREST)
        # posterise colour (keep alpha) for pixel-art bands
        alpha = im.getchannel("A")
        rgb = im.convert("RGB").quantize(colors=28, method=Image.MEDIANCUT).convert("RGB")
        im = rgb.convert("RGBA"); im.putalpha(alpha)
        return im

def fur(c, cx, cy, rx, ry, seed=3, n=46):
    """3-tone fur stroke clusters clipped to existing art (cat language)."""
    rng = random.Random(seed)
    tones = [(255, 232, 196, 90), (160, 102, 52, 80), (222, 168, 104, 90)]
    for i in range(n):
        a = rng.uniform(0, 6.283); r = rng.uniform(0.15, 0.92)
        x, y = cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)
        ln = rng.uniform(3, 6.5)
        c.shade(x, y, ln, 1.6, tones[i % 3])

def shadow(c, cx=62, cy=112, rx=42):
    c.ellipse(cx, cy, rx, 5, (90, 90, 80, 90), outline=None)

def leg(c, x, y_top, y_foot, fill, paw=CREAM, lean=0):
    # tapered, jointed leg: thigh mass flowing into a narrower shin
    c.poly([(x-7, y_top), (x+7, y_top), (x+4+lean, y_foot-6),
            (x-3+lean, y_foot-6)], fill)
    c.ellipse(x+2+lean, y_foot-3, 7.5, 4.2, paw)    # paw forward
    c.line([(x+5+lean, y_foot-6), (x+5+lean, y_foot-2)], OUT, 1.1)

def tail(c, wag=0):
    pts = [(30, 62), (18, 52+wag), (13, 38+wag), (16, 27+wag), (23, 24+wag)]
    c.line(pts, OUT, 13)
    c.line(pts, FUR, 9.5)
    c.line(pts[3:], CREAM, 5.5)                        # cream tip
    c.line([(24, 58), (17, 47+wag)], FUR_L, 2.5)     # highlight

def head(c, hx=94, hy=40, ear_sway=0, sleep=False):
    # far ear peeking behind
    c.ellipse(hx+16, hy-8, 8, 15, EAR)
    # skull: big and round (cute proportions, like cat/rabbit)
    c.ellipse(hx, hy, 26, 24, FUR)
    c.shade(hx-8, hy-14, 20, 12, (255, 230, 190, 70))
    # cream muzzle
    c.ellipse(hx+15, hy+10, 15, 11, CREAM)
    c.shade(hx+15, hy+16, 13, 6, (214, 180, 130, 80))
    # nose + smile + tongue hint
    c.ellipse(hx+26, hy+6, 5.5, 4.2, DARK, outline=None)
    c.ellipse(hx+24.5, hy+4.5, 1.8, 1.2, (255, 255, 255, 220), outline=None)
    if sleep:
        c.arc(hx+16, hy+8, 7, 6, 20, 150, DARK, 1.8)
    else:
        c.arc(hx+17, hy+9, 7, 6, 15, 140, DARK, 1.8)
    # eye: big, glossy
    if sleep:
        c.arc(hx+7, hy-4, 6, 5, 15, 165, DARK, 2.2)
    else:
        # small natural eye like cat/rabbit/deer, one highlight
        c.ellipse(hx+9, hy-4, 3.2, 3.8, DARK, outline=None)
        c.ellipse(hx+10, hy-5.5, 1.1, 1.3, (255, 255, 255, 255), outline=None)
    # near floppy ear, draped over skull side
    ex = hx - 17 + ear_sway
    # tapered ear, fur-notched bottom edge, two-tone inner
    c.poly([(ex-4, hy-19), (ex+10, hy-21), (ex+12, hy-6), (ex+8, hy+12),
            (ex+4, hy+17), (ex+1, hy+13), (ex-2, hy+18), (ex-5, hy+12),
            (ex-8, hy+14), (ex-9, hy-4)], EAR)
    c.poly([(ex+1, hy-13), (ex+7, hy-12), (ex+7, hy+6), (ex+3, hy+12),
            (ex-2, hy+6), (ex-3, hy-6)], EAR_L, outline=None)
    c.shade(ex+2, hy+8, 6, 9, (90, 52, 26, 80))
    # forehead tuft
    c.poly([(hx-4, hy-23), (hx+2, hy-30), (hx+5, hy-22), (hx+11, hy-27),
            (hx+12, hy-20)], FUR)

def collar(c, x=82, y=63):
    # thin curved band following the neck, small bell
    c.arc(x+1, y-9, 13, 12, 25, 155, OUT, 5.5)
    c.arc(x+1, y-9, 13, 12, 25, 155, PINK, 3.4)
    c.ellipse(x+6, y+5, 3.6, 3.6, GOLD)
    c.ellipse(x+4.6, y+4.6, 1.4, 1.4, (255, 246, 200, 255), outline=None)
    c.line([(x+3, y+8), (x+9, y+8)], OUT, 1.0)

def dog(pose="idle"):
    c = Canvas()
    bob = {"idle": 0, "walk1": -4, "walk2": 2}[pose]
    wag = {"idle": 0, "walk1": -5, "walk2": 4}[pose]
    shadow(c)
    # diagonal pairs: walk1 near-front + far-hind lifted/forward,
    # walk2 the opposite pair; idle all grounded
    if pose == "idle":
        leg(c, 40, 82, 110, FUR_D); leg(c, 74, 82, 110, FUR_D)
    elif pose == "walk1":
        leg(c, 32, 80, 100, FUR_D, lean=-7)   # far hind lifted back
        leg(c, 82, 80, 110, FUR_D, lean=4)    # far front planted fwd
    else:
        leg(c, 46, 84, 112, FUR_D, lean=4)    # far hind planted fwd
        leg(c, 68, 84, 102, FUR_D, lean=-7)   # far front lifted back
    tail(c, wag)
    # body with neck/shoulder/haunch mass
    c.ellipse(56, 70+bob, 37, 25, FUR)
    c.ellipse(38, 76+bob, 16, 17, FUR, outline=None)   # haunch
    c.ellipse(80, 66+bob, 15, 17, FUR, outline=None)   # shoulder/neck
    c.shade(50, 56+bob, 30, 14, (255, 230, 190, 65))
    c.shade(56, 88+bob, 34, 12, (140, 88, 44, 70))
    # irregular saddle patch, feathered (not a perfect oval)
    c.poly([(28, 58+bob), (38, 49+bob), (52, 50+bob), (58, 57+bob),
            (52, 64+bob), (40, 65+bob), (30, 63+bob)], FUR_D, outline=None)
    # cream belly, top edge broken by fur strokes below
    c.ellipse(68, 86+bob, 20, 10, CREAM, outline=None)
    c.shade(68, 92+bob, 20, 6, (214, 180, 130, 70))
    fur(c, 54, 68+bob, 34, 21, seed=11, n=52)
    # near legs
    if pose == "idle":
        leg(c, 50, 84, 112, FUR); leg(c, 84, 84, 112, FUR)
    elif pose == "walk1":
        leg(c, 56, 82, 112, FUR, lean=5)      # near hind planted fwd
        leg(c, 90, 80, 100, FUR, lean=8)      # near front lifted fwd
    else:
        leg(c, 40, 86, 102, FUR, lean=-8)     # near hind lifted back
        leg(c, 80, 86, 112, FUR, lean=-3)     # near front planted
    head(c, 93, 39+bob, ear_sway={"idle": 0, "walk1": -4, "walk2": 3}[pose])
    fur(c, 90, 36+bob, 20, 17, seed=23, n=22)
    collar(c, 79, 63+bob)
    return c.finish(seed=hash(pose) % 999)

def dog_sleep():
    c = Canvas()
    shadow(c, 60, 113, 46)
    # tail curled around the rear, attached, cream tip at the end
    c.arc(34, 92, 20, 15, 90, 300, OUT, 12)
    c.arc(34, 92, 20, 15, 90, 300, FUR_D, 8)
    c.arc(34, 92, 20, 15, 255, 300, CREAM, 6.5)
    # curled body grounded on the shadow
    c.ellipse(60, 86, 45, 26, FUR)
    c.shade(52, 70, 36, 15, (255, 230, 190, 60))
    c.shade(60, 102, 42, 11, (140, 88, 44, 70))
    c.poly([(30, 74), (42, 65), (56, 66), (60, 74), (50, 80),
            (36, 80)], FUR_D, outline=None)            # irregular saddle
    fur(c, 58, 84, 40, 21, seed=31, n=48)
    # hind-leg fold ending in a paw at the rear
    c.arc(38, 92, 15, 11, 300, 130, OUT, 2.2)
    c.ellipse(30, 106, 9, 4.5, CREAM)
    # front legs stretched forward, attached under the chest
    c.poly([(78, 96), (104, 100), (106, 107), (80, 108)], FUR)
    c.ellipse(104, 105, 9, 4.5, CREAM)
    c.line([(107, 101), (107, 108)], OUT, 1.1)
    c.ellipse(88, 109, 10, 4, CREAM_D)
    # head resting low on the paws, closed eye clear of the ear
    head(c, 92, 74, ear_sway=2, sleep=True)
    fur(c, 90, 70, 19, 16, seed=37, n=18)
    collar(c, 75, 93)
    return c.finish(seed=42)

if __name__ == "__main__":
    import os, sys
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out, exist_ok=True)
    for pose in ("idle", "walk1", "walk2"):
        dog(pose).save(os.path.join(out, f"dog_{pose}.png"))
    dog_sleep().save(os.path.join(out, "dog_sleep.png"))
    print("wrote", out)
