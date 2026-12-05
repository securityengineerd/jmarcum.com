#!/usr/bin/env python3
"""Generate placeholder avatar, OG images and project covers (no photos of people).

Run from the repo root:  python3 scripts/generate-placeholders.py
Requires Pillow. Replace the outputs in public/images/ with real artwork any time.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / "public" / "images"
CYAN = (0, 254, 255)
BG = (8, 10, 12)
GRID = (22, 28, 32)
MUTED = (150, 160, 166)

GEIST = "/usr/share/fonts/truetype/sand-box/google/Geist/Geist-VariableFont_wght.ttf"
MONO = "/usr/share/fonts/truetype/sand-box/google/Geist Mono/GeistMono-VariableFont_wght.ttf"
FALLBACK = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FALLBACK_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def font(path, size, weight=None):
    try:
        f = ImageFont.truetype(path, size)
        if weight:
            try:
                f.set_variation_by_axes([weight])
            except Exception:
                pass
        return f
    except OSError:
        return ImageFont.truetype(FALLBACK_MONO if "Mono" in path else FALLBACK, size)


def backdrop(w, h, glow_xy=None):
    """Dark background with a soft cyan glow and a dot grid (mirrors the site's dots effect)."""
    img = Image.new("RGB", (w, h), BG)
    if glow_xy:
        glow = Image.new("RGB", (w, h), (0, 0, 0))
        gx, gy = glow_xy
        r = int(min(w, h) * 0.45)
        ImageDraw.Draw(glow).ellipse((gx - r, gy - r, gx + r, gy + r), fill=(0, 70, 72))
        img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(r // 2)), 0.35)
    d = ImageDraw.Draw(img)
    step = max(24, w // 40)
    for x in range(0, w, step):
        for y in range(0, h, step):
            d.ellipse((x - 1, y - 1, x + 1, y + 1), fill=GRID)
    return img


def avatar():
    s = 512
    img = backdrop(s, s, (s // 2, s // 2))
    d = ImageDraw.Draw(img)
    d.ellipse((24, 24, s - 24, s - 24), outline=CYAN, width=6)
    f = font(MONO, 190, 600)
    d.text((s / 2, s / 2), "JM", font=f, fill=CYAN, anchor="mm")
    img.save(ROOT / "avatar.png")


def og(name, title, subtitle):
    w, h = 1200, 630
    img = backdrop(w, h, (w - 200, 120))
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, 10, h), fill=CYAN)
    d.text((80, 90), "JOSHUA MARCUM", font=font(MONO, 28, 500), fill=CYAN)
    d.text((80, 230), title, font=font(GEIST, 76, 700), fill=(240, 244, 246))
    d.text((80, 340), subtitle, font=font(GEIST, 34, 400), fill=MUTED)
    d.text((80, h - 90), "linkedin.com/in/securityengineerd", font=font(MONO, 24, 400), fill=MUTED)
    (ROOT / "og").mkdir(parents=True, exist_ok=True)
    img.save(ROOT / "og" / f"{name}.png")


def cover(slug, name, tagline, status):
    w, h = 1600, 900
    img = backdrop(w, h, (w // 2, h // 2))
    d = ImageDraw.Draw(img)
    pill_f = font(MONO, 30, 600)
    label = status.upper()
    tw = d.textlength(label, font=pill_f)
    px, py = w / 2 - tw / 2 - 28, 250
    d.rounded_rectangle((px, py, px + tw + 56, py + 60), radius=30, outline=CYAN, width=3)
    d.text((w / 2, py + 30), label, font=pill_f, fill=CYAN, anchor="mm")
    d.text((w / 2, h / 2 + 10), name, font=font(GEIST, 150, 700), fill=(240, 244, 246), anchor="mm")
    d.text((w / 2, h / 2 + 140), tagline, font=font(GEIST, 40, 400), fill=MUTED, anchor="mm")
    d.line((w / 2 - 80, h / 2 + 210, w / 2 + 80, h / 2 + 210), fill=CYAN, width=4)
    out = ROOT / "projects" / slug
    out.mkdir(parents=True, exist_ok=True)
    img.save(out / "cover.png")


if __name__ == "__main__":
    ROOT.mkdir(parents=True, exist_ok=True)
    avatar()
    og("home", "Senior Security Engineer", "Security architecture · Detection & response · Linux automation")
    og("about", "About Joshua Marcum", "10+ years in security engineering and architecture")
    og("work", "Tools & projects", "EDLforge · PKIforge · OPCON · homelab infrastructure")
    cover("opcon", "OPCON", "Playbook-driven incident response, prioritized by AI.", "Coming soon")
    cover("edlforge", "EDLforge", "External Dynamic Lists, managed like code.", "Coming soon")
    cover("pkiforge", "PKIforge", "Certificate lifecycle tooling (description TODO)", "Coming soon")
    cover("observability-stack", "Observability stack", "Traefik · Prometheus · Grafana · Zabbix", "Homelab")
    cover("arch-nixos-zfs", "Arch & NixOS on ZFS", "ZFSBootMenu · encrypted ZFS · Secure Boot", "Homelab")
    print("placeholders written to", ROOT)
