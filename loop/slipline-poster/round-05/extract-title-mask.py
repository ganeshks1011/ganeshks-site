#!/usr/bin/env python3
"""Extract the exact SLIPLINE glyph mask from Ganesh's iPhone home
screenshot (2027-01-02). The home title renders in the CSS stack
"Avenir Next","Segoe UI",system-ui at weight 900 italic; that
proprietary family is not available on this Linux VM, so the poster
reuses the exact rendered glyph shapes as an alpha mask and reapplies
the home CSS text effect (gold gradient, glow, soft shadow) in
build-poster.py. SLIP (gold) and LINE (white) are segmented separately
so each half can be recoloured.
"""
import os

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
SHOT = os.path.expanduser(
    "~/workspace/user/files/"
    "77191059-ABBA-4AD0-B74F-E64A77DD5FD4-"
    "photo-A8EB9433-4F6E-41B6-A533-42FFB40382E8.jpg")
# Title band in the 1179x2556 screenshot; split column is the clean
# zero column between P and L inside this crop.
CROP = (190, 330, 945, 485)
SPLIT_X = 392


def soft_alpha(score, lo, hi):
    return np.clip((score - lo) / (hi - lo), 0, 1)


def clean(mask):
    """Drop specks: keep components of at least 40 px."""
    labels, count = ndimage.label(mask > 0.5)
    sizes = ndimage.sum(mask > 0.5, labels, range(1, count + 1))
    keep = np.zeros(count + 1, bool)
    keep[1:] = sizes >= 40
    return mask * keep[labels]


def main():
    im = Image.open(SHOT).convert("RGB").crop(CROP)
    a = np.asarray(im).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # Gold SLIP: warm, red/green well above blue.
    gold_score = np.minimum(r - b, (g - b) * 1.4) + 0.25 * r
    gold = soft_alpha(gold_score, 55, 120)
    gold[:, SPLIT_X:] = 0
    # White LINE: bright and near-neutral.
    sat = a.max(2) - a.min(2)
    white_score = a.min(2) - sat * 1.2
    white = soft_alpha(white_score, 105, 175)
    white[:, :SPLIT_X] = 0
    masks = {}
    for name, mask in (("slip", gold), ("line", white)):
        mask = clean(mask)
        # Kill low-alpha background haze from the busy screenshot;
        # keep only the antialiased glyph edge ramp.
        mask = np.clip((mask - 0.30) / 0.70, 0, 1)
        img = Image.fromarray((mask * 255).astype(np.uint8))
        img = img.filter(ImageFilter.GaussianBlur(0.7))
        masks[name] = img
    # Shared bbox so both halves stay registered.
    union = np.maximum(np.asarray(masks["slip"]),
                       np.asarray(masks["line"]))
    ys, xs = np.where(union > 24)
    box = (int(xs.min()), int(ys.min()),
           int(xs.max()) + 1, int(ys.max()) + 1)
    for name, img in masks.items():
        out = img.crop(box)
        out.save(os.path.join(HERE, f"title-mask-{name}.png"))
        print(name, out.size, "bbox", box)


if __name__ == "__main__":
    main()
