"""Draw two joint distributions with identical local outcomes at station B."""
import argparse
from fractions import Fraction
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SIZE = (760, 550)
INK = "#182E3F"
BLUE = "#18586B"
PAPER = "#FFFCF6"
CELL = "#EDF4F4"
FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")


def label(draw, point, text, size, *, bold=False, anchor="lm", fill=INK):
    family = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    font = ImageFont.truetype(str(FONT_DIR / family), size)
    draw.text(point, text, font=font, fill=fill, anchor=anchor)


def table(draw, left, degrees, weights):
    marginal_at_b = [Fraction(sum(column), 8) for column in zip(*weights)]
    assert marginal_at_b == [Fraction(1, 2), Fraction(1, 2)]
    width = 351
    draw.rounded_rectangle((left, 155, left + width, 462), 16, fill="#FFFFFF", outline="#ACBFC1", width=2)
    label(draw, (left + width / 2, 185), f"A bei {degrees}°", 27, bold=True, anchor="mm")
    cols = (left + 140, left + 272)
    for x, name in zip(cols, ("B+", "B−")):
        label(draw, (x, 238), name, 29, bold=True, anchor="mm", fill=BLUE)
    for y, row, name in zip((292, 354), weights, ("A+", "A−")):
        label(draw, (left + 37, y), name, 27, bold=True, anchor="mm")
        for x, count in zip(cols, row):
            draw.rounded_rectangle((x-60, y-25, x+60, y+25), 6, fill=CELL)
            for i in range(count):
                cx = x + (i - (count - 1) / 2) * 29
                draw.ellipse((cx-9, y-9, cx+9, y+9), fill=BLUE)
    draw.line((left + 13, 394, left + width - 13, 394), fill="#779192", width=2)
    label(draw, (left + 10, 428), "B allein", 21, bold=True)
    for x, share in zip(cols, marginal_at_b):
        label(draw, (x, 428), f"{share.numerator}/{share.denominator}", 30, bold=True, anchor="mm", fill=BLUE)


def render(out):
    image = Image.new("RGB", SIZE, PAPER)
    draw = ImageDraw.Draw(image)
    label(draw, (22, 38), "Verschränkte Paare im Modell", 39, bold=True)
    label(draw, (23, 85), "Neue Photonenpaare. B misst immer bei 0°.", 28)
    label(draw, (25, 129), "Ein Punkt entspricht ⅛ Modellwahrscheinlichkeit.", 24)
    # For |Φ+⟩ with linear polarizers, P(++ or --) = cos²(θ).
    table(draw, 21, 30, ((3, 1), (1, 3)))
    table(draw, 388, 60, ((1, 3), (3, 1)))
    label(draw, (380, 506), "Bei B ist jedes Zeichen gleich wahrscheinlich.", 28, bold=True, anchor="mm")
    image.save(out, format="PNG", optimize=False, compress_level=9)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=["dd725435-fcd1-5649-b1b2-ab93f23e032f"], required=True)
    parser.add_argument("--output", type=Path, required=True)
    render(parser.parse_args().output)
