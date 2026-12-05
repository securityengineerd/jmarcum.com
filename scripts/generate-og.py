#!/usr/bin/env python3
"""Generate the greyscale Open Graph images in public/images/og/.

Matches the cyber styling: charcoal ground, film grain, Bebas Neue headline
with a brushed-silver gradient and Outfit body text. No photos, no invented data.

Run from the repo root:  python3 scripts/generate-og.py   (requires Pillow)
"""
from pathlib import Path
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "images" / "og"
BEBAS = "/usr/share/fonts/truetype/sand-box/google/Bebas Neue/BebasNeue-Regular.ttf"
OUTFIT = "/usr/share/fonts/truetype/sand-box/google/Outfit/Outfit-VariableFont_wght.ttf"
BG = (16, 16, 18)
MUTED = (154, 154, 163)
DIM = (110, 110, 120)
W, H = 1200, 630
STOPS = [(0, 138), (0.18, 247), (0.34, 196), (0.5, 122), (0.68, 239), (0.84, 168), (1, 220)]


def outfit(size, weight=400):
    f = ImageFont.truetype(OUTFIT, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


def lerp_stops(t):
    for (a, va), (b, vb) in zip(STOPS, STOPS[1:]):
        if a <= t <= b:
            return va + (vb - va) * (t - a) / (b - a)
    return STOPS[-1][1]


def metal_text(img, xy, text, font):
    """Draw text filled with a diagonal brushed-silver gradient."""
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).text(xy, text, font=font, fill=255)
    lut = [int(lerp_stops(i / 1023)) for i in range(1024)]
    grad = Image.new("L", img.size)
    px = grad.load()
    w, h = img.size
    span = w + h * 0.45
    for y in range(h):
        for x in range(w):
            px[x, y] = lut[int((x + y * 0.45) / span * 1023)]
    rgb = Image.merge("RGB", (grad, grad, grad))
    img.paste(rgb, (0, 0), mask)


def ground():
    img = Image.new("RGB", (W, H), BG)
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    ImageDraw.Draw(glow).ellipse((-200, -260, 700, 420), fill=(48, 48, 54))
    img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(160)), 0.5)
    rnd = random.Random(7)
    px = img.load()
    for _ in range(W * H // 6):
        x, y = rnd.randrange(W), rnd.randrange(H)
        r, g, b = px[x, y]
        d = rnd.randint(-6, 6)
        px[x, y] = (max(0, r + d), max(0, g + d), max(0, b + d))
    ImageDraw.Draw(img).rounded_rectangle((40, 40, W - 40, H - 40), radius=28, outline=(42, 42, 48), width=2)
    return img


def card(name, kicker, title_lines, sub):
    img = ground()
    d = ImageDraw.Draw(img)
    d.text((96, 104), kicker.upper(), font=outfit(24, 500), fill=DIM)
    f = ImageFont.truetype(BEBAS, 132)
    y = 150
    for line in title_lines:
        metal_text(img, (92, y), line, f)
        y += 118
    d = ImageDraw.Draw(img)
    d.text((96, y + 26), sub, font=outfit(30, 400), fill=MUTED)
    d.text((96, H - 104), "Joshua Marcum · linkedin.com/in/securityengineerd", font=outfit(22, 400), fill=DIM)
    img.save(OUT / f"{name}.png", optimize=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    card("home", "Cybersecurity portfolio", ["SECURITY ENGINEER", "SECURITY ARCHITECT"],
         "Security architecture · Detection & response · Linux automation")
    card("about", "About · Joshua Marcum", ["SENIOR SECURITY", "ENGINEER"],
         "Work history, skills and background")
    card("work", "Projects", ["SECURITY TOOLS"],
         "Security tools I built to solve problems off-the-shelf platforms didn't cover.")
    print("wrote", sorted(p.name for p in OUT.glob("*.png")))
