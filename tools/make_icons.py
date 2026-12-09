"""Draw the app icons: a red doghouse with an arched door and the name above it.

Run from anywhere:  python tools/make_icons.py
Needs Pillow (pip install pillow). Writes the four icon PNGs to the repo root.
The name is lettered in Patrick Hand, the page's font. On first run the font is
downloaded from Google Fonts' GitHub repo into tools/.fonts/ (not committed).
"""
from pathlib import Path
from urllib.request import urlretrieve

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = Path(__file__).resolve().parent / ".fonts" / "PatrickHand-Regular.ttf"
FONT_URL = "https://github.com/google/fonts/raw/main/ofl/patrickhand/PatrickHand-Regular.ttf"

BG = (251, 246, 233)
RED = (245, 15, 15)
INK = (27, 27, 27)
GRASS = (156, 200, 78)
CREAM = (255, 251, 240)
SS = 4  # draw at 4x, then shrink, for smooth edges


def render(size, zoom=1.0):
    """Draw in a 512x512 design space; zoom < 1 shrinks it around the centre."""
    W = 512 * SS
    im = Image.new("RGB", (W, W), BG)
    d = ImageDraw.Draw(im)

    def p(x, y):
        return ((256 + (x - 256) * zoom) * SS, (256 + (y - 256) * zoom) * SS)

    def k(v):
        return v * zoom * SS

    def box(x0, y0, x1, y1):
        return [*p(x0, y0), *p(x1, y1)]

    line = round(k(9))
    # ground
    d.ellipse(box(72, 408, 440, 440), fill=GRASS)
    # body
    bx0, bx1, by0, by1 = 122, 390, 222, 424
    d.rectangle(box(bx0, by0, bx1, by1), fill=RED, outline=INK, width=line)
    # plank lines below the name
    for y in (330, 377):
        d.line([p(bx0, y), p(bx1, y)], fill=INK, width=round(k(5)))
    # roof
    d.polygon([p(256, 96), p(416, 226), p(96, 226)], fill=RED)
    d.line([p(96, 226), p(256, 96), p(416, 226), p(96, 226)], fill=INK, width=line, joint="curve")
    # door: round top, flat on the ground
    dx0, dx1, dtop = 210, 302, 300
    r = (dx1 - dx0) / 2
    d.ellipse(box(dx0, dtop, dx1, dtop + 2 * r), fill=INK)
    d.rectangle(box(dx0, dtop + r, dx1, by1), fill=INK)
    # name above the door. Patrick Hand is a light face: a thin cream stroke
    # thickens the letters, after a black outline is drawn around them.
    font = ImageFont.truetype(str(FONT), round(k(84)))
    at = p(256, 264)
    d.text(at, "Snoopy", font=font, anchor="mm", fill=INK,
           stroke_width=round(k(9)), stroke_fill=INK)
    d.text(at, "Snoopy", font=font, anchor="mm", fill=CREAM,
           stroke_width=round(k(2.5)), stroke_fill=CREAM)
    return im.resize((size, size), Image.LANCZOS)


def main():
    if not FONT.exists():
        FONT.parent.mkdir(parents=True, exist_ok=True)
        urlretrieve(FONT_URL, FONT)
    render(512).save(ROOT / "icon-512.png", optimize=True)
    render(192).save(ROOT / "icon-192.png", optimize=True)
    render(180).save(ROOT / "apple-touch-icon.png", optimize=True)
    # Android crops maskable icons to a circle; keep the house inside it.
    render(512, zoom=0.8).save(ROOT / "icon-maskable-512.png", optimize=True)


if __name__ == "__main__":
    main()
