#!/usr/bin/env python3
"""Slipline poster round 1: compose A/B variants from real gameplay
captures (capture-harness.html), grade dark, title huge, no chips.
Outputs static JPGs, animated GIF/WebP of variant A, contact sheet."""
import math
import os

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
EV = os.path.join(HERE, "evidence")
W, H = 1200, 630
BLACK_IT = "/usr/share/fonts/truetype/noto/NotoSans-BlackItalic.ttf"
BLACK = "/usr/share/fonts/truetype/noto/NotoSans-Black.ttf"
BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
SEMI = "/usr/share/fonts/truetype/noto/NotoSans-SemiBold.ttf"


def load_capture(name):
    im = Image.open(os.path.join(EV, name)).convert("RGB")
    return im.resize((W, H), Image.LANCZOS)


def grade(im, dark=1.03):
    im = ImageEnhance.Brightness(im).enhance(dark)
    im = ImageEnhance.Contrast(im).enhance(1.14)
    im = ImageEnhance.Color(im).enhance(1.06)
    # cool shadow tint: lift blue in darks, warm highlights stay
    r, g, b = im.split()
    b = b.point(lambda v: min(255, int(v * 1.07 + 6)))
    r = r.point(lambda v: int(v * 0.97))
    return Image.merge("RGB", (r, g, b))


def gradient_overlay(im, top_alpha=0, bottom_alpha=200, left_alpha=0):
    ov = Image.new("L", (W, H), 0)
    px = ov.load()
    for y in range(H):
        a = int(top_alpha + (bottom_alpha - top_alpha) * (y / H) ** 1.6)
        for x in range(0, W, 4):
            la = int(left_alpha * max(0.0, 1 - x / (W * 0.72)))
            v = min(235, a + la)
            for dx in range(4):
                px[x + dx, y] = v
    black = Image.new("RGB", (W, H), (4, 7, 14))
    return Image.composite(black, im, ov)


def vignette(im, strength=90):
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([-W * 0.25, -H * 0.45, W * 1.25, H * 1.45], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(140))
    dark = ImageEnhance.Brightness(im).enhance(1 - strength / 255)
    return Image.composite(im, dark, mask)


def glow(im, cx, cy, radius, color, alpha):
    layer = Image.new("RGB", (W, H), (0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius],
              fill=color)
    layer = layer.filter(ImageFilter.GaussianBlur(radius * 0.55))
    return Image.blend(im, Image.blend(im, layer, 0.9), alpha)


def text_shadow(draw, xy, s, font, fill=(255, 255, 255), tracking=0):
    x, y = xy
    for dx, dy, a in [(0, 5, 160), (0, 2, 200)]:
        cx = x
        for ch in s:
            draw.text((cx + dx, y + dy), ch, font=font, fill=(0, 0, 0))
            cx += draw.textlength(ch, font=font) + tracking
    cx = x
    for ch in s:
        draw.text((cx, y), ch, font=font, fill=fill)
        cx += draw.textlength(ch, font=font) + tracking
    return cx - x - tracking


def fit_font(draw, s, path, target_w, start=200):
    size = start
    while size > 20:
        f = ImageFont.truetype(path, size)
        if draw.textlength(s, font=f) <= target_w:
            return f, size
        size -= 4
    return ImageFont.truetype(path, size), size


def variant_a(pulse=0.0, zoom=1.0):
    """Bumper chase: police left, taxi right, title bottom left."""
    im = load_capture("capture-chase.png")
    if zoom != 1.0:
        cw, ch = int(W / zoom), int(H / zoom)
        x0, y0 = (W - cw) // 2, (H - ch) // 2
        im = im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H),
                                                         Image.LANCZOS)
    im = grade(im)
    # siren wash on the police car, alternating red and blue
    red = 0.22 + 0.16 * max(0.0, math.sin(pulse * math.pi * 2))
    blue = 0.22 + 0.16 * max(0.0, -math.sin(pulse * math.pi * 2))
    im = glow(im, 430, 360, 210, (255, 40, 40), red)
    im = glow(im, 500, 360, 210, (40, 90, 255), blue)
    im = gradient_overlay(im, top_alpha=25, bottom_alpha=170,
                          left_alpha=25)
    im = vignette(im)
    d = ImageDraw.Draw(im)
    f, _ = fit_font(d, "SLIPLINE", BLACK_IT, 760)
    tw = text_shadow(d, (46, H - 248), "SLIPLINE", f)
    d.rectangle([52, H - 248 + f.size + 14, 52 + tw * 0.98,
                 H - 248 + f.size + 22], fill=(250, 197, 21))
    sub = ImageFont.truetype(SEMI, 37)
    text_shadow(d, (52, H - 248 + f.size + 38),
                "Lose the police. Reach EXIT unseen.", sub,
                fill=(235, 240, 248))
    tag = ImageFont.truetype(BOLD, 25)
    text_shadow(d, (50, 34), "S E A T T L E", tag, fill=(250, 197, 21))
    return im


def variant_b():
    """EXIT frame: taxi centre, police below, EXIT marker, title top."""
    cap = load_capture("capture-exit.png").crop((0, 0, 1080, 567))
    im = grade(cap.resize((W, H), Image.LANCZOS), dark=0.98)
    im = glow(im, 600, 430, 190, (255, 40, 40), 0.2)
    im = glow(im, 660, 430, 190, (40, 90, 255), 0.2)
    im = gradient_overlay(im, top_alpha=25, bottom_alpha=185,
                          left_alpha=25)
    im = vignette(im)
    d = ImageDraw.Draw(im)
    f, _ = fit_font(d, "SLIPLINE", BLACK_IT, 620)
    tw = text_shadow(d, (46, H - 252), "SLIPLINE", f)
    d.rectangle([52, H - 252 + f.size + 12, 52 + tw * 0.98,
                 H - 252 + f.size + 20], fill=(250, 197, 21))
    sub = ImageFont.truetype(SEMI, 37)
    text_shadow(d, (52, H - 252 + f.size + 34),
                "Lose the police. Reach EXIT unseen.", sub,
                fill=(235, 240, 248))
    return im


def main():
    a = variant_a()
    b = variant_b()
    a.save(os.path.join(EV, "poster-a-bumper-1200x630.jpg"), quality=90)
    b.save(os.path.join(EV, "poster-b-exit-1200x630.jpg"), quality=90)

    # animated winner candidate: siren pulse + slow push in, 800x420
    frames = []
    n = 16
    for i in range(n):
        t = i / n
        zoom = 1.0 + 0.045 * (0.5 - 0.5 * math.cos(t * math.pi * 2))
        fr = variant_a(pulse=t, zoom=zoom).resize((640, 336),
                                                  Image.LANCZOS)
        frames.append(fr)
    gif_frames = [f.quantize(colors=96, method=Image.MEDIANCUT)
                  for f in frames]
    gif_frames[0].save(os.path.join(EV, "poster-a-animated.gif"),
                   save_all=True, append_images=gif_frames[1:],
                   duration=110, loop=0, optimize=True)
    frames[0].save(os.path.join(EV, "poster-a-animated.webp"),
                   save_all=True, append_images=frames[1:],
                   duration=110, loop=0, quality=72, method=4)

    # contact sheet: full variants, then thumbnail row with old poster
    old = Image.open(os.path.join(
        HERE, "..", "..", "..", "games", "slipline", "share",
        "slipline-share-1200x630.jpg")).convert("RGB")
    sheet_w = W + 40
    thumb_w = 360
    thumb_h = int(thumb_w * H / W)
    sheet_h = 40 + (H + 46) * 2 + thumb_h + 70
    sheet = Image.new("RGB", (sheet_w, sheet_h), (16, 18, 24))
    d = ImageDraw.Draw(sheet)
    lab = ImageFont.truetype(BOLD, 26)
    y = 20
    for name, im in [("A  BUMPER CHASE  (animated candidate)", a),
                     ("B  EXIT IN FRAME", b)]:
        d.text((20, y), name, font=lab, fill=(255, 255, 255))
        sheet.paste(im, (20, y + 38))
        y += H + 46
    d.text((20, y), "THUMBNAIL 360px:  A  /  B  /  OLD (rejected)",
           font=lab, fill=(255, 255, 255))
    y += 38
    for i, im in enumerate([a, b, old]):
        sheet.paste(im.resize((thumb_w, thumb_h), Image.LANCZOS),
                    (20 + i * (thumb_w + 20), y))
    sheet.save(os.path.join(EV, "contact-sheet.jpg"), quality=88)
    print("done", sheet.size)


if __name__ == "__main__":
    main()
