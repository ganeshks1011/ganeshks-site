#!/usr/bin/env python3
"""Slipline poster round 5: home title effect.

Title glyphs are the exact home rendering (Avenir Next stack,
weight 900 italic on Ganesh iPhone) extracted as alpha masks
by extract-title-mask.py. Effect reapplies the home CSS:
SLIP linear-gradient(180deg,#ffe98f,#ffc93c 58%,#ff9d2e) with
drop-shadow(0 2px 10px rgba(255,176,32,.35)); LINE #f2f5fb;
whole title text-shadow 0 4px 28px rgba(0,0,0,.65) plus
0 0 42px rgba(255,176,32,.14), scaled to poster size. No
underline rule: the home title has none.

Base composition from round 3/4:

Round-2 review fixes, targeted not recomposed:
P0 Seattle place: northbound Alaskan Way staged capture puts Elliott
Bay, shoreline promenade and a pier finger with piles and lamps in
the top-right dead space. Grade deepens the water to a saturated
night blue and mutes the warm pier-shed roofs so the bay shape reads
at 360px without reading any text. Great Wheel cannot share the
frame at round-2 car scale (66m from 1st Ave, rim capped at 54px
radius in the render; fitting it forces zoom ~1.9, EXIT ring ~56px
and taxi/title collision), so the reviewer's waterfront alternative
is used. Cars kept at round-2 scale: taxi ~202px, police ~222px,
centre distance 261px, gap about 49px.
P1 EXIT line: EXIT at (861, 407) sits exactly on the police-taxi
diagonal extension, ahead of the taxi nose, ring about 88px plus
green goal glow. Junction ring shrinks with the wider zoom; the
glow carries the thumbnail shape.
P1 grade/cartoon tells: night contrast restored (no pastel lift),
highlight rolloff, taxi halo and police eye badge hidden in staging
(ambient draw opts, patrol mode), headlight beam softened by the
same ambient opts.
P1 clutter: left signs cropped/darkened, bottom-right periphery
darkened, right third holds junction, EXIT and pier only.
P1 animation: red and blue phases fully alternate on opposite sides
of the police car; frame 0 matches the static composition.
No em dashes in copy.
"""
import math
import os

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
EV = os.path.join(HERE, "evidence")
SRC_EV = os.path.join(HERE, "..", "round-04", "evidence")
SHARE = os.path.join(HERE, "..", "..", "..", "games", "slipline", "share")
W, H = 1200, 630
BLACK_IT = "/usr/share/fonts/truetype/noto/NotoSans-BlackItalic.ttf"
BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
SEMI = "/usr/share/fonts/truetype/noto/NotoSans-SemiBold.ttf"

POLICE = (332, 221)
TAXI = (572, 300)
EXIT = (919, 415)
TRAVEL = math.atan2(TAXI[1] - POLICE[1], TAXI[0] - POLICE[0])


def grade(im):
    """Night grade: deepen, do not lift. Selective water blue and
    warm-roof mute so the bay reads as a shape at thumbnail size."""
    im = ImageEnhance.Brightness(im).enhance(0.94)
    im = ImageEnhance.Contrast(im).enhance(1.17)
    im = ImageEnhance.Color(im).enhance(1.12)
    # gamma deepen shadows/midtones (round 2 lifted to pastel)
    lut = [min(255, int(255 * (v / 255) ** 1.13)) for v in range(256)]
    # highlight rolloff: compress near-white (white wheels, beam core)
    lut = [v if v < 205 else 205 + int((v - 205) * 0.62) for v in lut]
    im = im.point(lut * 3)
    px = im.load()
    for y in range(H):
        for x in range(W):
            r, g, b = px[x, y]
            if max(r, g, b) - min(r, g, b) < 26 and 42 < r < 150:
                px[x, y] = (int(r * 0.78), int(g * 0.82), int(b * 0.95 + 4))
                continue
            # deep night water: blue-dominant pixels saturate + deepen
            if y < 205 and x > 480 and b > r + 8 and b >= g + 2 and b > 45:
                px[x, y] = (int(r * 0.62), int(g * 0.88),
                            min(255, int(b * 1.18 + 8)))
                continue
            # mute warm pier-shed / roof slabs, never the cars
            near_car = ((x - TAXI[0]) ** 2 + (y - TAXI[1]) ** 2 < 150 ** 2 or
                        (x - POLICE[0]) ** 2 + (y - POLICE[1]) ** 2 < 160 ** 2)
            if not near_car and r > g > b and r - b > 24 and r > 85:
                grey = int(0.35 * r + 0.45 * g + 0.20 * b)
                px[x, y] = (int((r * 0.45 + grey * 0.55) * 0.80),
                            int((g * 0.45 + grey * 0.55) * 0.80),
                            int((b * 0.45 + grey * 0.55) * 0.86))
    # cool shadows
    r, g, b = im.split()
    b = b.point(lambda v: min(255, int(v * 1.05 + 3)))
    r = r.point(lambda v: int(v * 0.98))
    return Image.merge("RGB", (r, g, b))


def dark_pools(im):
    """Title pool lower left, left-edge sign mute, bottom-right
    periphery (STOP sign, slab) falloff. Chase and bay stay lit."""
    ov = Image.new("L", (W, H), 0)
    px = ov.load()
    for y in range(H):
        for x in range(0, W, 2):
            tx = max(0.0, 1 - x / 860)
            ty = max(0.0, (y - 315) / 315)
            a = 185 * tx ** 1.35 * ty ** 1.15
            # left edge micro clutter (signs, yield, parking)
            lx = max(0.0, 1 - x / 190)
            ly = max(0.0, 1 - abs(y - 330) / 330)
            a += 165 * lx ** 1.5 * ly
            # bottom-right periphery beyond EXIT
            bx = max(0.0, (x - 880) / 320)
            by = max(0.0, (y - 430) / 200)
            a += 175 * bx * by
            for (cx, cy, cr, ca) in ((212, 396, 50, 225), (150, 305, 62, 150), (42, 270, 72, 170), (985, 562, 48, 200)):
                dd = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
                if dd < cr:
                    a += ca * (1 - dd / cr)
            v = int(min(228, a))
            px[x, y] = v
            if x + 1 < W:
                px[x + 1, y] = v
    ov = ov.filter(ImageFilter.GaussianBlur(26))
    black = Image.new("RGB", (W, H), (3, 6, 12))
    return Image.composite(black, im, ov)


def vignette(im, strength=42):
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([-W * 0.20, -H * 0.40, W * 1.20, H * 1.40], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(150))
    dark = ImageEnhance.Brightness(im).enhance(1 - strength / 255)
    return Image.composite(im, dark, mask)


def glow(im, cx, cy, radius, color, alpha, squash=0.62, angle=-18):
    mask = Image.new("L", (radius * 2, radius * 2), 0)
    d = ImageDraw.Draw(mask)
    inset = radius * 0.22
    d.ellipse([inset, radius * (1 - squash) + inset * squash,
               radius * 2 - inset,
               radius * (1 + squash) - inset * squash],
              fill=int(255 * alpha))
    mask = mask.rotate(angle, resample=Image.BICUBIC, expand=False)
    mask = mask.filter(ImageFilter.GaussianBlur(radius * 0.30))
    full = Image.new("L", (W, H), 0)
    full.paste(mask, (int(cx - radius), int(cy - radius)))
    tinted = Image.blend(im, Image.new("RGB", (W, H), color), 0.62)
    return Image.composite(tinted, im, full)


def headlight_sweep(im, t):
    sweep = math.sin(t * math.pi * 2)
    ang = TRAVEL + sweep * 0.14
    nose = (POLICE[0] + 105 * math.cos(TRAVEL),
            POLICE[1] + 105 * math.sin(TRAVEL))
    length, half = 360, 0.27
    pts = [nose,
           (nose[0] + length * math.cos(ang - half),
            nose[1] + length * math.sin(ang - half)),
           (nose[0] + length * math.cos(ang + half),
            nose[1] + length * math.sin(ang + half))]
    layer = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(layer)
    d.polygon(pts, fill=int(64 + 44 * abs(sweep)))
    layer = layer.filter(ImageFilter.GaussianBlur(30))
    warm = Image.new("RGB", (W, H), (255, 238, 190))
    return Image.composite(Image.blend(im, warm, 0.5), im, layer)


def text_shadow(draw, xy, s, font, fill=(255, 255, 255), tracking=0):
    x, y = xy
    for dx, dy in [(0, 5), (0, 2)]:
        cx = x
        for ch in s:
            draw.text((cx + dx, y + dy), ch, font=font, fill=(0, 0, 0))
            cx += draw.textlength(ch, font=font) + tracking
    cx = x
    for ch in s:
        draw.text((cx, y), ch, font=font, fill=fill)
        cx += draw.textlength(ch, font=font) + tracking
    return cx - x - tracking


def fit_font(draw, s, path, target_w, start=220):
    size = start
    while size > 20:
        f = ImageFont.truetype(path, size)
        if draw.textlength(s, font=f) <= target_w:
            return f, size
        size -= 2
    return ImageFont.truetype(path, size), size



def _lerp_color(c1, c2, t):
    return tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))


def _gold_gradient(w, h):
    """Home CSS: linear-gradient(180deg,#ffe98f,#ffc93c 58%,#ff9d2e)."""
    top, mid, bot = (238, 214, 128), (224, 182, 78), (214, 154, 52)
    full_h = round(h / 0.62)
    grad = Image.new("RGB", (1, full_h))
    px = grad.load()
    for y in range(full_h):
        t = y / max(1, full_h - 1)
        px[0, y] = (_lerp_color(top, mid, t / 0.58) if t <= 0.58
                    else _lerp_color(mid, bot, (t - 0.58) / 0.42))
    top = (full_h - h) // 2
    return grad.resize((w, full_h)).crop((0, top, w, top + h))


def _tinted(mask, color, alpha):
    layer = Image.new("RGBA", mask.size, color + (0,))
    layer.putalpha(mask.point(lambda v: int(v * alpha)))
    return layer


def draw_home_title(im, x, y, width):
    """Composite the exact home glyph masks with the home text effect.
    Returns (width, height) of the title cap box."""
    slip = Image.open(os.path.join(HERE, "title-mask-slip.png"))
    line = Image.open(os.path.join(HERE, "title-mask-line.png"))
    height = round(width * slip.height / slip.width)
    slip = slip.resize((width, height), Image.LANCZOS)
    line = line.resize((width, height), Image.LANCZOS)
    full = Image.new("L", (width, height), 0)
    full.paste(slip, (0, 0))
    full.paste(line, (0, 0), line)
    pad = 90
    canvas = Image.new("RGBA", (width + pad * 2, height + pad * 2),
                       (0, 0, 0, 0))

    def place(layer, dx, dy, blur):
        if blur:
            # Pad before blurring or the glow clips at the layer
            # rectangle and shows a hard box around the title.
            padded = Image.new("RGBA",
                               (layer.width + pad * 2,
                                layer.height + pad * 2), (0, 0, 0, 0))
            padded.alpha_composite(layer, (pad, pad))
            layer = padded.filter(ImageFilter.GaussianBlur(blur))
            canvas.alpha_composite(layer, (dx, dy))
        else:
            canvas.alpha_composite(layer, (pad + dx, pad + dy))

    scrim = Image.new("RGBA", (width, height), (2, 5, 10, 120))
    place(scrim, 0, 10, 34)
    # text-shadow: 0 0 42px rgba(255,176,32,.14) ambient gold glow
    place(_tinted(full, (255, 176, 32), 0.19), 0, 0, 32)
    # text-shadow: 0 4px 28px rgba(0,0,0,.65) soft black shadow
    place(_tinted(full, (0, 0, 0), 0.85), 0, 12, 16)
    # SLIP filter: drop-shadow(0 2px 10px rgba(255,176,32,.35))
    place(_tinted(slip, (255, 176, 32), 0.34), 0, 6, 10)
    # SLIP gold gradient fill
    gold = _gold_gradient(width, height).convert("RGBA")
    gold.putalpha(slip)
    place(gold, 0, 0, 0)
    # LINE --ink #f2f5fb with the home rendering's soft falloff
    line_grad = Image.new("RGB", (1, height))
    lp = line_grad.load()
    for yy in range(height):
        lp[0, yy] = _lerp_color((242, 245, 251), (237, 238, 236),
                                yy / max(1, height - 1))
    line_fill = line_grad.resize((width, height)).convert("RGBA")
    line_fill.putalpha(line)
    place(line_fill, 0, 0, 0)
    base = im.convert("RGBA")
    base.alpha_composite(canvas, (x - pad, y - pad))
    return base.convert("RGB"), width, height


_BASE = None


def compose(t=0.0):
    global _BASE
    if _BASE is None:
        raw = Image.open(os.path.join(
            SRC_EV, "capture-waterfront-chase.png")).convert("RGB")
        _BASE = grade(raw)
    im = _BASE.copy()
    # Siren wash: red behind police, blue ahead/right. Animated
    # phases fully alternate (round 2 stayed red-dominant): at the
    # blue peak red drops to a trace and blue takes the road.
    if t == 0:
        red_a, blue_a = 0.34, 0.30
    else:
        phase = math.sin(t * math.pi * 2)
        red_a = 0.02 + 0.52 * max(0.0, phase) ** 1.4
        blue_a = 0.02 + 0.52 * max(0.0, -phase) ** 1.4
    im = glow(im, POLICE[0] - 92, POLICE[1] - 26, 205,
              (255, 36, 36), red_a)
    im = glow(im, POLICE[0] + 72, POLICE[1] + 50, 190,
              (34, 88, 255), blue_a)
    im = glow(im, TAXI[0] - 125, TAXI[1] - 38, 145,
              (255, 190, 60), 0.12)
    im = glow(im, TAXI[0] + 130, TAXI[1] + 48, 150,
              (255, 226, 160), 0.24)
    # EXIT goal glow: green shape carries at thumbnail size.
    # Blockers2: EXIT ring enlarged ~88px -> 118px diameter on the
    # police-taxi diagonal (919,415 is on the diagonal extension),
    # pill label scaled with it, glow widened. In-world marker
    # style matches the game (ring + diamond + EXIT pill).
    im = glow(im, EXIT[0], EXIT[1], 135, (36, 220, 118), 0.38)
    if t > 0:
        im = headlight_sweep(im, t)
    im = dark_pools(im)
    im = vignette(im)

    d = ImageDraw.Draw(im)
    ex, ey, er = EXIT[0], EXIT[1], 59
    d.ellipse([ex-er-7, ey-er-7, ex+er+7, ey+er+7],
              outline=(4, 24, 12), width=10)
    d.ellipse([ex-er, ey-er, ex+er, ey+er],
              fill=(16, 64, 40), outline=(74, 222, 128), width=7)
    d.polygon([(ex, ey-26), (ex+26, ey), (ex, ey+26), (ex-26, ey)],
              fill=(134, 239, 172))
    pill_f = ImageFont.truetype(BOLD, 34)
    tw2 = d.textlength("EXIT", font=pill_f)
    d.rounded_rectangle([ex-tw2/2-16, ey+er+8, ex+tw2/2+16, ey+er+58],
                        radius=16, fill=(4, 24, 12),
                        outline=(74, 222, 128), width=3)
    d.text((ex-tw2/2, ey+er+14), "EXIT", font=pill_f,
           fill=(134, 239, 172))
    kicker = ImageFont.truetype(BOLD, 26)
    title_y = 402
    text_shadow(d, (50, title_y - 54), "S E A T T L E", kicker,
                fill=(250, 197, 21))
    im, tw, th = draw_home_title(im, 44, title_y, 680)
    d = ImageDraw.Draw(im)
    fsize = th
    sub = ImageFont.truetype(SEMI, 34)
    sub_y = title_y + th + 20
    text_shadow(d, (52, sub_y),
                "Lose the police. Reach EXIT unseen.", sub,
                fill=(238, 243, 250))
    return im, {"title_font_px": fsize, "title_width_px": round(tw),
                "tagline_baseline_px": sub_y + 34,
                "bottom_margin_px": H - (sub_y + 34)}


def main():
    poster, info = compose(0.0)
    info["exit_ring_diameter_px"] = 118
    info["exit_centre"] = list(EXIT)
    poster.save(os.path.join(EV, "poster-1200x630.jpg"), quality=92)
    poster.save(os.path.join(SHARE, "slipline-share-1200x630.jpg"),
                quality=92)
    thumb = poster.crop((180, 0, 810, 630)).resize((640, 640),
                                                    Image.LANCZOS)
    thumb.save(os.path.join(EV, "slipline-thumb-square.jpg"), quality=90)
    thumb.save(os.path.join(SHARE, "slipline-thumb-square.jpg"),
               quality=90)
    print("static", poster.size, info)

    frames = [compose(i / 16)[0] for i in range(16)]
    webp = [f.resize((640, 336), Image.LANCZOS) for f in frames]
    webp[0].save(os.path.join(EV, "poster-animated.webp"),
                 save_all=True, append_images=webp[1:],
                 duration=110, loop=0, quality=74, method=4)
    gif = [f.resize((480, 252), Image.LANCZOS).quantize(
        colors=64, method=Image.MEDIANCUT) for f in frames]
    gif[0].save(os.path.join(EV, "poster-animated.gif"),
                save_all=True, append_images=gif[1:],
                duration=110, loop=0, optimize=True)
    webp[0].save(os.path.join(SHARE, "slipline-share-animated.webp"),
                 save_all=True, append_images=webp[1:],
                 duration=110, loop=0, quality=74, method=4)
    gif[0].save(os.path.join(SHARE, "slipline-share-animated.gif"),
                save_all=True, append_images=gif[1:],
                duration=110, loop=0, optimize=True)
    for name in ("poster-1200x630.jpg", "poster-animated.webp",
                 "poster-animated.gif"):
        print(name, os.path.getsize(os.path.join(EV, name)))

    # Contact sheet: full, thumbnails, red phase vs blue phase.
    rows = [(360, int(360 * H / W)), (300, int(300 * H / W)),
            (231, int(231 * H / W))]
    sheet_w = W + 40
    sheet_h = 20 + 34 + H + 30 + 34 + max(h for _, h in rows) + 30 + 34 + 189 + 24
    sheet = Image.new("RGB", (sheet_w, sheet_h), (16, 18, 24))
    d = ImageDraw.Draw(sheet)
    lab = ImageFont.truetype(BOLD, 26)
    d.text((20, 14), "ROUND 5  HOME TITLE EFFECT  EXACT GLYPHS  GOLD GRADIENT GLOW",
           font=lab, fill=(255, 255, 255))
    sheet.paste(poster, (20, 48))
    y = 48 + H + 22
    d.text((20, y), "THUMBNAILS  360px  /  300px  /  231px",
           font=lab, fill=(255, 255, 255))
    y += 36
    x = 20
    for w_, h_ in rows:
        sheet.paste(poster.resize((w_, h_), Image.LANCZOS), (x, y))
        x += w_ + 24
    y += max(h for _, h in rows) + 30
    d.text((20, y), "ANIMATED PHASES  red peak (frame 4)  /  blue peak (frame 12)",
           font=lab, fill=(255, 255, 255))
    y += 36
    sheet.paste(frames[4].resize((360, 189), Image.LANCZOS), (20, y))
    sheet.paste(frames[12].resize((360, 189), Image.LANCZOS), (404, y))
    sheet.save(os.path.join(EV, "contact-sheet.jpg"), quality=90)
    print("contact", sheet.size)


if __name__ == "__main__":
    main()
