#!/usr/bin/env python3
"""Round 20 assets.
1. guest.webp: the seated guest cut out of climax.webp itself (same
   painting, same scale/position fractions), feathered polygon mask,
   night grade matched to featherScene. Loaded as its own asset so the
   cross-substitute tier (climax blocked, destination painting carries
   the ending) seats a painted guest, never a vector block. If it also
   fails, the game hides the overlay: empty chair + hat tells it.
2. cloud.webp night grade: darken + desaturate toward the sky palette
   (mean lum ~78 -> ~42, p90 ~142 -> ~86) so the cloud sits below the
   moon in value; relative rim/belly modelling is preserved.
Run from repo root. Cloud grade is NOT idempotent: run once on the
round-19 asset (recoverable from git history)."""
from PIL import Image, ImageDraw, ImageFilter

GAME = "games/lighter"

# --- guest cutout -------------------------------------------------
climax = Image.open(f"{GAME}/climax.webp").convert("RGB")  # 680x1020
# Guest rect in painting fractions: x 338/680..402/680, y 222/1020..332/1020
box = (338, 222, 402, 332)
guest = climax.crop(box).convert("RGBA")
# polygon around hat + hair + red coat, in crop coordinates
poly = [(38, 4), (50, 36), (56, 50), (60, 70), (58, 100), (14, 104),
        (8, 78), (12, 60), (18, 42), (24, 34)]
mask = Image.new("L", guest.size, 0)
ImageDraw.Draw(mask).polygon(poly, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(2.2))
# night grade matching featherScene's rgba(18,26,78,.13) source-atop
px = guest.load()
for y in range(guest.height):
    for x in range(guest.width):
        r, g, b, _ = px[x, y]
        px[x, y] = (round(r * 0.87 + 18 * 0.13),
                    round(g * 0.87 + 26 * 0.13),
                    round(b * 0.87 + 78 * 0.13), mask.getpixel((x, y)))
guest = guest.resize((guest.width * 3, guest.height * 3), Image.LANCZOS)
guest.save(f"{GAME}/guest.webp", quality=92)
print("guest.webp", guest.size)

# --- cloud night grade --------------------------------------------
cloud = Image.open(f"{GAME}/cloud.webp").convert("RGBA")
px = cloud.load()
for y in range(cloud.height):
    belly = 1.0 - 0.22 * (y / cloud.height)  # belly darker than rim
    for x in range(cloud.width):
        r, g, b, a = px[x, y]
        if a == 0:
            continue
        lum = 0.299 * r + 0.587 * g + 0.114 * b
        # desaturate toward luma, scale into night value range, indigo shift
        nr = (lum + (r - lum) * 0.62) * 0.54 * belly + 8
        ng = (lum + (g - lum) * 0.62) * 0.56 * belly + 11
        nb = (lum + (b - lum) * 0.62) * 0.66 * belly + 26
        px[x, y] = (min(255, round(nr)), min(255, round(ng)),
                    min(255, round(nb)), a)
cloud.save(f"{GAME}/cloud.webp", quality=90)
print("cloud.webp graded", cloud.size)
