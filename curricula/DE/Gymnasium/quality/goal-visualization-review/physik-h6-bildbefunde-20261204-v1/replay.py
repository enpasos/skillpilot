"""Reproduce the two H6 diagrams. Coordinates and font sizes are in native PNG pixels."""
import argparse
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RADIATION = "1593d95c-2aac-504c-8527-37cb61877da9"
WEIGHT = "9c328f68-41ed-55dd-9e02-34414a6246f2"
PAPER = "#fff8e9"
INK = "#20333a"
TEAL = "#006c66"
BLUE = "#3e6397"
VIOLET = "#6b428d"
RED = "#b13e27"
S = 2


class Plate:
    def __init__(self):
        self.image = Image.new("RGB", (1600*S, 900*S), PAPER)
        self.draw = ImageDraw.Draw(self.image)

    def xy(self, coords):
        return tuple(round(v*S) for v in coords)

    def text(self, x, y, value, size, *, bold=False, anchor="lm", fill=INK):
        filename = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
        font = ImageFont.truetype(filename, size*S)
        self.draw.text(self.xy((x, y)), value, font=font, anchor=anchor, fill=fill)

    def line(self, points, fill, width=5):
        self.draw.line([self.xy(p) for p in points], fill=fill, width=width*S)

    def panel(self, box, fill, *, outline=None, radius=24):
        self.draw.rounded_rectangle(self.xy(box), radius=radius*S, fill=fill,
                                    outline=outline, width=4*S)

    def circle(self, x, y, r, color, outline=None):
        self.draw.ellipse(self.xy((x-r, y-r, x+r, y+r)), fill=color,
                          outline=outline, width=4*S)

    def poly(self, points, color):
        self.draw.polygon([self.xy(p) for p in points], fill=color)

    def save(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.image.resize((1600, 900), Image.Resampling.LANCZOS).save(path, optimize=True)


def radiation(plate):
    plate.text(64, 82, "Drei Arten von Kernstrahlung", 75, bold=True)
    # The barriers run across the three examples. Their widths are schematic.
    plate.panel((48, 257, 1552, 730), "#fffdfa", outline="#e1d7bc")
    for x, name, half_width, fill, outline in [
        (645, "Papier", 8, "#f7eab6", "#9d845a"),
        (902, "Aluminium", 18, "#d5e0dc", "#71878a"),
        (1180, "Blei", 45, "#9fa8b1", "#606f7c")
    ]:
        plate.text(x, 208, name, 48, bold=True, anchor="mm")
        plate.panel((x-half_width, 260, x+half_width, 727), fill, outline=outline, radius=4)
    for y, title, particle, color in [(339, "Alpha", "Heliumkern", RED),
                                      (481, "Beta−", "Elektron", TEAL),
                                      (644, "Gamma", "Photonen", VIOLET)]:
        plate.text(75, y-20, title, 53, bold=True, fill=color)
        plate.text(75, y+34, particle, 45)
    # α and β− are contrasting examples of massive emitted particles.
    for y, color, label, end in [(345, RED, "α", 645), (488, TEAL, "β⁻", 901)]:
        plate.line([(410, y), (end, y)], color, 7)
        plate.circle(405, y, 35, color)
        plate.text(405, y-1, label, 42, bold=True, anchor="mm", fill="#ffffff")
    # Three incident rays, two removed in lead; one unscattered ray continues.
    # All parts sample the same continuous function including the lead region.
    def wave(y0, end):
        period = 54
        pts = [(x, y0-10*math.sin(2*math.pi*(x-372)/period))
               for x in range(372, end+1)]
        plate.line(pts, VIOLET, 5)
    for y, stop in [(598, 1155), (646, 1510), (694, 1196)]:
        wave(y, stop)
    plate.text(65, 792, "Weniger Photonen hinter dem Blei.", 48, bold=True)
    plate.text(65, 853, "Ungestreute Photonen behalten ihre Wellenlänge.", 46)


def force_arrow(plate, x, y, length, *, right=False):
    """The first vertex row starts at the body's centre, the last point is the tip."""
    shape = [(-6, 0), (6, 0), (6, length-33), (20, length-33),
             (0, length), (-20, length-33), (-6, length-33)]
    if right:
        plate.poly([(x+v, y-u) for u, v in shape], RED)
    else:
        plate.poly([(x+u, y+v) for u, v in shape], RED)


def weight(plate):
    plate.text(64, 77, "Masse und Gewichtskraft", 78, bold=True)
    plate.text(66, 166, "Dieselbe Kugel in zwei Gravitationsfeldern", 51)
    # Two explicitly specified example fields; no planetary assessment values.
    for x0, name, field, force in [(46, "Ort A", 3, 12), (817, "Ort B", 6, 24)]:
        plate.panel((x0, 231, x0+737, 683), "#fffefa", outline="#d9d3ba")
        plate.text(x0+40, 293, name, 56, bold=True)
        plate.text(x0+275, 295, f"g = {field} N/kg", 52)
        x, y = x0+204, 406
        plate.circle(x, y, 63, "#81c1ad", TEAL)
        plate.circle(x-19, y-23, 12, "#d4efe0")
        plate.text(x0+305, y-2, "m = 4 kg", 54, bold=True)
        force_arrow(plate, x, y, force*10)
        label_y = y + force*5 + 42
        plate.text(x0+295, label_y, "F", 54, bold=True, fill=RED)
        plate.text(x0+329, label_y+18, "G", 35, bold=True, fill=RED)
        plate.text(x0+371, label_y, f"= {force} N", 54, bold=True, fill=RED)
    plate.text(64, 760, "Pfeilmaßstab der Gewichtskraft", 49, bold=True)
    force_arrow(plate, 1030, 759, 120, right=True)
    plate.text(1190, 761, "12 N", 55, bold=True, fill=RED)
    plate.text(66, 849, "Die Masse bleibt gleich. Die Gewichtskraft hängt vom Ort ab.", 46)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=[RADIATION, WEIGHT], required=True)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    plate = Plate()
    (radiation if args.goal == RADIATION else weight)(plate)
    plate.save(args.output)
