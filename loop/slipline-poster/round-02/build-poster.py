#!/usr/bin/env python3
"""Slipline poster round 2: one recomposed waterfront poster.

Staged real gameplay capture (capture.cjs, probe-alaskan): Alaskan Way
southbound toward the Madison St EXIT, camera zoom 4.55 (1.85x the
round-1 chase zoom, past the reviewer's 1.8-2.2x), diagonal chase,
water and pier at lower left, ALASKAN WAY sign fully in frame.
Grade lifted, siren wash split red/blue, title at 87% of round 1.
Animated: alternating red/blue siren wash plus a headlight sweep
from the police car toward the taxi. No em dashes in copy.

Inspiration: Steam racing category capsules
(https://store.steampowered.com/category/racing), principles only,
original composition: artwork plus game name plus one subtitle line,
one focal hero subject on a diagonal, logo legible at thumbnail
size, genre readable in one second, nothing else competing.
"""
import math
import os

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
EV = os.path.join(HERE, "evidence")
W, H = 1200, 630
BLACK_IT = "/usr/share/fonts/truetype/noto/NotoSans-BlackItalic.ttf"
BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
SEMI = "/usr/share/fonts/truetype/noto/NotoSans-SemiBold.ttf"

# Screen positions from the staged capture (capture.cjs probe-alaskan).
POLICE = (370, 139)
TAXI = (596, 269)
EXIT = (1027, 517)
TRAVEL = math.radians(30)  # diagonal, police -> taxi -> EXIT


def grade(im):
    """Lifted photographic grade: midtones up, colour up, cool shadows,
    water blues pushed so the waterfront reads at thumbnail size."""
    im = ImageEnhance.Brightness(im).enhance(1.15)
    im = ImageEnhance.Contrast(im).enhance(1.07)
    im = ImageEnhance.Color(im).enhance(1.14)
    # gamma lift for midtones (round 1 was crushed brown/purple)
    lut = [min(255, int(255 * (v / 255) ** 0.88)) for v in range(256)]
    im = im.point(lut * 3)
    r, g, b = im.split()
    b = b.point(lambda v: min(255, int(v * 1.08 + 5)))
    r = r.point(lambda v: int(v * 0.985))
    return Image.merge("RGB", (r, g, b))


def title_gradient(im):
    """Darken only where the title sits (lower left) and the empty
    periphery (top right), leaving the road and cars separated."""
    ov = Image.new("L", (W, H), 0)
    px = ov.load()
    for y in range(H):
        for x in range(0, W, 2):
            # lower-left title pool
            tx = max(0.0, 1 - x / 820)
            ty = max(0.0, (y - 330) / 300)
            a = 175 * tx ** 1.4 * ty ** 1.2
            # top-right periphery falloff
            px_ = max(0.0, (x - 780) / 420)
            py_ = max(0.0, 1 - y / 330)
            a += 95 * px_ * py_
            v = int(min(225, a))
            px[x, y] = v
            if x + 1 < W:
                px[x + 1, y] = v
    ov = ov.filter(ImageFilter.GaussianBlur(28))
    black = Image.new("RGB", (W, H), (3, 6, 12))
    return Image.composite(black, im, ov)


def vignette(im, strength=30):
    """Half the round-1 strength (was 90)."""
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([-W * 0.22, -H * 0.42, W * 1.22, H * 1.42], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(150))
    dark = ImageEnhance.Brightness(im).enhance(1 - strength / 255)
    return Image.composite(im, dark, mask)


def glow(im, cx, cy, radius, color, alpha, squash=0.62, angle=-30):
    """Elliptical light wash aligned with the road diagonal."""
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
    """Bright wedge from the police nose sweeping across the taxi.
    t in [0,1): sweep angle oscillates, alpha pulses with it."""
    sweep = math.sin(t * math.pi * 2)
    ang = TRAVEL + sweep * 0.16
    nose = (POLICE[0] + 105 * math.cos(TRAVEL),
            POLICE[1] + 105 * math.sin(TRAVEL))
    length, half = 330, 0.30
    pts = [nose,
           (nose[0] + length * math.cos(ang - half),
            nose[1] + length * math.sin(ang - half)),
           (nose[0] + length * math.cos(ang + half),
            nose[1] + length * math.sin(ang + half))]
    layer = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(layer)
    d.polygon(pts, fill=int(88 + 52 * abs(sweep)))
    layer = layer.filter(ImageFilter.GaussianBlur(26))
    warm = Image.new("RGB", (W, H), (255, 238, 190))
    return Image.composite(Image.blend(im, warm, 0.55), im, layer)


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


def compose(t=0.0):
    """t=0 is the static poster and frame 0 of the animation."""
    im = Image.open(os.path.join(
        EV, "capture-waterfront-chase.png")).convert("RGB")
    im = grade(im)
    # Siren wash: distinct red behind/left of the police car, blue
    # ahead/right, alternating across the animation loop. At t=0 both
    # are present at balanced strength so the static reads red+blue.
    phase = math.sin(t * math.pi * 2)
    if t == 0:
        red_a, blue_a = 0.36, 0.46
    else:
        red_a = 0.18 + 0.48 * max(0.0, phase)
        blue_a = 0.24 + 0.48 * max(0.0, -phase)
    im = glow(im, POLICE[0] - 95, POLICE[1] - 42, 215,
              (255, 38, 38), red_a)
    im = glow(im, POLICE[0] + 88, POLICE[1] + 58, 215,
              (38, 92, 255), blue_a)
    # Wet-road reflection streaks trailing both cars.
    im = glow(im, POLICE[0] - 150, POLICE[1] - 78, 150,
              (255, 70, 60), 0.16)
    im = glow(im, TAXI[0] - 120, TAXI[1] - 62, 140,
              (255, 190, 60), 0.14)
    # Rim / headlight edge on the taxi.
    im = glow(im, TAXI[0] + 105, TAXI[1] + 55, 130,
              (255, 226, 160), 0.20)
    # EXIT goal glow so the green ring reads at thumbnail size.
    im = glow(im, EXIT[0], EXIT[1], 105, (40, 220, 120), 0.30)
    if t > 0:
        im = headlight_sweep(im, t)
    im = title_gradient(im)
    im = vignette(im)

    d = ImageDraw.Draw(im)
    # Title at 87% of the round-1 width (760 -> 661), lower left,
    # clear of police, taxi and EXIT. Kicker directly above title.
    title_w = 661
    f, fsize = fit_font(d, "SLIPLINE", BLACK_IT, title_w)
    kicker = ImageFont.truetype(BOLD, 26)
    title_y = 388
    text_shadow(d, (50, title_y - 40), "S E A T T L E", kicker,
                fill=(250, 197, 21))
    tw = text_shadow(d, (46, title_y), "SLIPLINE", f)
    rule_y = title_y + fsize + 10
    d.rectangle([52, rule_y, 52 + tw * 0.98, rule_y + 8],
                fill=(250, 197, 21))
    sub = ImageFont.truetype(SEMI, 34)
    sub_y = rule_y + 22
    text_shadow(d, (52, sub_y),
                "Lose the police. Reach EXIT unseen.", sub,
                fill=(238, 243, 250))
    return im, {"title_font_px": fsize, "title_width_px": round(tw),
                "tagline_baseline_px": sub_y + 34,
                "bottom_margin_px": H - (sub_y + 34)}


def main():
    poster, info = compose(0.0)
    poster.save(os.path.join(EV, "poster-1200x630.jpg"), quality=92)
    print("static", poster.size, info)

    # Animated: 16 frames, 110ms, alternating red/blue + headlight
    # sweep. WebP 640 wide; GIF 480 wide to keep the file small.
    frames = [compose(i / 16)[0] for i in range(16)]
    webp = [f.resize((640, 336), Image.LANCZOS) for f in frames]
    webp[0].save(os.path.join(EV, "poster-animated.webp"),
                 save_all=True, append_images=webp[1:],
                 duration=110, loop=0, quality=74, method=4)
    gif = [f.resize((480, 252), Image.LANCZOS).quantize(
        colors=96, method=Image.MEDIANCUT) for f in frames]
    gif[0].save(os.path.join(EV, "poster-animated.gif"),
                save_all=True, append_images=gif[1:],
                duration=110, loop=0, optimize=True)
    for name in ("poster-1200x630.jpg", "poster-animated.webp",
                 "poster-animated.gif"):
        print(name, os.path.getsize(os.path.join(EV, name)))

    # Contact sheet: full size, then 360 / 300 / 231 thumbnails.
    sheet_w = W + 40
    rows = [(360, int(360 * H / W)), (300, int(300 * H / W)),
            (231, int(231 * H / W))]
    sheet_h = 20 + 34 + H + 30 + 34 + max(h for _, h in rows) + 24
    sheet = Image.new("RGB", (sheet_w, sheet_h), (16, 18, 24))
    d = ImageDraw.Draw(sheet)
    lab = ImageFont.truetype(BOLD, 26)
    d.text((20, 14), "ROUND 2  WATERFRONT CHASE  (animated candidate)",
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
    sheet.save(os.path.join(EV, "contact-sheet.jpg"), quality=90)
    print("contact", sheet.size)

    # Crop check (round-1 P2): centre square and 4:5.
    sq = poster.crop(((W - H) // 2, 0, (W + H) // 2, H))
    w45 = int(H * 4 / 5)
    c45 = poster.crop(((W - w45) // 2, 0, (W + w45) // 2, H))
    crop = Image.new("RGB", (H + w45 + 60, H + 54), (16, 18, 24))
    d = ImageDraw.Draw(crop)
    d.text((20, 12), "CENTRE SQUARE  /  4:5 CROP CHECK",
           font=lab, fill=(255, 255, 255))
    crop.paste(sq, (20, 48))
    crop.paste(c45, (40 + H, 48))
    crop.save(os.path.join(EV, "crop-check.jpg"), quality=90)
    print("crop-check", crop.size)


if __name__ == "__main__":
    main()
