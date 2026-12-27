#!/usr/bin/env python3
"""Stitch gallery screenshots into contact sheets + animated GIF.
Reads tests/visual/, writes ~/workspace/bloom-again-sprites/."""
from pathlib import Path
from PIL import Image

visual = Path(__file__).parent / "visual"
out = Path.home() / "workspace" / "bloom-again-sprites"
out.mkdir(parents=True, exist_ok=True)

frames = [Image.open(visual / f"state-strip-frame-{i}.png").convert("RGB")
          for i in range(4)]
frames[0].save(out / "bloom-state-strip.gif", save_all=True,
               append_images=frames[1:], duration=700, loop=0)
w, h = frames[0].size
sheet = Image.new("RGB", (w * 2, h * 2), "white")
for i, frame in enumerate(frames):
    sheet.paste(frame, ((i % 2) * w, (i // 2) * h))
sheet.save(out / "bloom-state-strip-frames.png")

for group in ["flower", "veg", "fruit", "herb", "tree", "water"]:
    parts = sorted(visual.glob(f"card-plants-{group}*.png"))
    if not parts:
        continue
    images = [Image.open(p).convert("RGB") for p in parts]
    width = max(i.width for i in images)
    contact = Image.new("RGB", (width, sum(i.height for i in images)), "white")
    y = 0
    for image in images:
        contact.paste(image, (0, y))
        y += image.height
    contact.save(out / f"bloom-plants-{group}.png")

for name in ["state-strip", "garden", "boy", "animals", "hud", "dock", "seed-tray"]:
    src = visual / f"card-{name}.png"
    if src.exists():
        Image.open(src).convert("RGB").save(out / f"bloom-component-{name}.png")
print("visuals written to", out)
