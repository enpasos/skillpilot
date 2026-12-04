"""Reproduce the first independent reviewer's measurements on the delivered PNGs.

Run from the repository root. Read only the decoded pixels and the image manifest.
"""
import hashlib
import json
import statistics
from pathlib import Path

from PIL import Image


def wave_measurement(image):
    """Measure maxima of the purple middle wave, independently on either side of lead."""
    def purple(rgb):
        red, green, blue = rgb
        return blue > green + 25 and red > green + 10 and blue > red + 15

    def peaks(start, stop):
        centres = []
        for x in range(start, stop):
            ys = [y for y in range(625, 667) if purple(image.getpixel((x, y)))]
            centres.append((x, statistics.mean(ys)))
        minimum = min(y for _, y in centres)
        groups = []
        for x, y in centres:
            if y <= minimum + 0.75:
                if groups and groups[-1][-1] == x - 1:
                    groups[-1].append(x)
                else:
                    groups.append([x])
        # Discard partial groups at either end of the measurement window.
        return [statistics.median(xs) for xs in groups if xs[0] > start and xs[-1] < stop-1]

    before = peaks(418, 1125)
    after = peaks(1228, 1503)
    left = [b-a for a, b in zip(before, before[1:])]
    right = [b-a for a, b in zip(after, after[1:])]
    assert len(left) == 12 and len(right) == 4 and set(left) == set(right) == {54}
    return dict(beforePeaksX=before, afterPeaksX=after,
                beforeIntervalsPx=left, afterIntervalsPx=right)


def arrow_measurement(image):
    """Bound the red core of each arrow; use inclusive screen-pixel distances."""
    def red_bounds(box):
        points = []
        for x in range(box[0], box[2]+1):
            for y in range(box[1], box[3]+1):
                red, green, blue = image.getpixel((x, y))
                if red > 2*green and red > 2*blue and red-green > 70:
                    points.append((x, y))
        xs, ys = zip(*points)
        return [min(xs), min(ys), max(xs), max(ys)]

    left = red_bounds((208, 350, 291, 557))
    right = red_bounds((977, 350, 1068, 666))
    scale = red_bounds((1020, 728, 1162, 792))
    lengths = [left[3]-left[1]+1, right[3]-right[1]+1, scale[2]-scale[0]+1]
    assert abs(lengths[0]-lengths[2]) <= 1 and lengths[1] == 2*lengths[0]
    return dict(leftBoundingBox=left, rightBoundingBox=right, legendBoundingBox=scale,
                strongRedRasterSpansInclusivePx=lengths, antialiasingTolerancePerArrowPx=1,
                legendNewtons=12)


if __name__ == "__main__":
    folder = Path(__file__).parent
    records = json.loads((folder/"manifest.json").read_text())["records"]
    expected = json.loads((folder/"unabhaengige-pixelmessung.actual.json").read_text())["rows"]
    for record, reader, receipt in zip(records, (wave_measurement, arrow_measurement), expected, strict=True):
        image_path = Path(record["output"]["path"])
        with Image.open(image_path) as image:
            assert image.size == (1600, 900)
            result = reader(image.convert("RGB"))
        actual = dict(goalId=record["ownerGoalId"], canonicalAssetPath=str(image_path),
                      sha256=hashlib.sha256(image_path.read_bytes()).hexdigest(), **result)
        assert actual == receipt, (actual, receipt)
        print(record["ownerGoalId"], json.dumps(result))
