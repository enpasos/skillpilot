"""Render the shared German/English Unit 4 subspaces illustration.

Requires NumPy and Matplotlib (tested with 2.2.5 and 3.10.3 respectively).
All geometry is constructed in R³ and orthographically projected by the
same linear map, so the figure preserves the vector addition exactly.
The default output is in the course asset directory, independent of the
working directory.
"""

import argparse
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Polygon
from matplotlib.path import Path as PolygonPath
import numpy as np

# Exact 3D input from the worked example.
p_normal = np.array([1, -1, 2])
q_normal = np.array([2, 1, -1])
d = np.array([1, -5, -3])
u = np.array([1, 3, 1])
v = np.array([1, -1, 1])
s = u + v
assert np.array_equal(np.cross(p_normal, q_normal), -d)
assert p_normal @ d == q_normal @ d == 0
assert p_normal @ u == q_normal @ v == 0
assert p_normal @ v != 0 and q_normal @ u != 0
assert p_normal @ s == q_normal @ s == 4
matplotlib.rcParams.update(
    {"font.family": "DejaVu Sans", "mathtext.fontset": "dejavusans"}
)

# Orthographic projection onto an orthonormal image plane. Rotate both
# coordinates in the image plane to give the intersection line a gentle slope.
basis = np.array([[2, -5, -6], [3, 0, 1]]) / np.sqrt([65, 10])[:, None]
angle = np.deg2rad(-18)
rotation = np.array([[np.cos(angle), -np.sin(angle)], [np.sin(angle), np.cos(angle)]])
projection = rotation @ basis
assert np.allclose(projection @ projection.T, np.eye(2))
origin = np.array([530, 490])
scale = 100


def project(point):
    return origin + scale * (projection @ point)


P_COLOR = "#006c70"
Q_COLOR = "#a33c27"
INK = "#1d2a36"
P_FILL = "#c4e0dc"
Q_FILL = "#f2ceb7"

fig = plt.figure(figsize=(12, 8), dpi=128, facecolor="white")
ax = fig.add_axes([0, 0, 1, 1], xlim=(0, 1536), ylim=(0, 1024))
ax.set_aspect("equal")
ax.set_axis_off()

# Two finite windows of the infinite planes, parameterized using their
# common direction d and the respective vector u or v. Render translucent
# fills so both plane outlines remain visible.
# P and Q have different finite window sizes so neither their outer
# edges nor their widths suggest an extra common line.
windows = [
    (u, 0.35, 1.34, P_FILL, P_COLOR, p_normal, v),
    (v, 0.31, 1.12, Q_FILL, Q_COLOR, q_normal, u),
]
view_normal = np.cross(basis[0], basis[1])
# Both transverse directions project equally far from the intersection line.
# Their view depths therefore determine which plane is in front on each side.
assert np.isclose(basis[1] @ u, basis[1] @ v)
# On either side of the line of intersection, one of the planes is in
# front of the other. Draw the back halves first, then the front halves.
# The partial transparency reveals the second plane and the arrows.
halves = []
for b, width, height, fill, color, normal, other in windows:
    corners = [
        a * d + t * b
        for a, t in [
            (-width, -height),
            (width, -height),
            (width, height),
            (-width, height),
        ]
    ]
    assert all(np.isclose(normal @ corner, 0) for corner in corners)
    # The finite windows also separate the arrow tips in the 2D view.
    window = PolygonPath([project(x) for x in corners])
    assert window.contains_point(project(b))
    assert not window.contains_point(project(other))
    assert not window.contains_point(project(s))
    for sign in [-1, 1]:
        half = [
            -width * d,
            -width * d + sign * height * b,
            width * d + sign * height * b,
            width * d,
        ]
        depth = view_normal @ (sign * b)
        halves.append((depth, half, fill, color))
for i, (_, points, fill, color) in enumerate(sorted(halves, key=lambda h: h[0])):
    vertices = np.array([project(x) for x in points])
    ax.add_patch(
        Polygon(
            vertices,
            closed=True,
            facecolor=fill,
            edgecolor="none",
            alpha=0.84,
            zorder=1 + 0.1 * i,
        )
    )
    ax.plot(*vertices.T, color=color, linewidth=2.0, zorder=1.05 + 0.1 * i)


# One and the same projection is used for line, vectors and translated sides.
# In particular, exact vector addition is preserved by the projection.
def line(a, b, color, linewidth, **kwargs):
    ax.plot(
        *np.array([project(a), project(b)]).T,
        color=color,
        linewidth=linewidth,
        solid_capstyle="round",
        **kwargs,
    )


def arrow(a, b, color, linewidth, **kwargs):
    ax.add_patch(
        FancyArrowPatch(
            project(a),
            project(b),
            shrinkA=0,
            shrinkB=0,
            arrowstyle="-|>",
            mutation_scale=24,
            linewidth=linewidth,
            edgecolor=color,
            facecolor=color,
            capstyle="round",
            joinstyle="round",
            **kwargs,
        )
    )


z = np.zeros(3)
line(-0.73 * d, 0.73 * d, INK, 2.9, zorder=3)
line(u, s, Q_COLOR, 2.5, linestyle=(0, (5, 4)), zorder=4)
line(v, s, P_COLOR, 2.5, linestyle=(0, (5, 4)), zorder=4)
arrow(z, u, P_COLOR, 4.1, zorder=5)
arrow(z, v, Q_COLOR, 4.1, zorder=5)
arrow(z, s, INK, 4.1, zorder=5)
ax.scatter(*project(z), s=65, color=INK, zorder=6)


# Language-independent mathematical labels, consistent with the curriculum.
def label(x, y, value, color=INK, size=25, **kwargs):
    ax.text(
        x,
        y,
        value,
        color=color,
        fontsize=size,
        va="center",
        ha="center",
        zorder=7,
        **kwargs,
    )


label(200, 744, "$P$", P_COLOR, 32)
label(682, 535, "$Q$", Q_COLOR, 32)
label(148, 650, r"$P\cap Q$", INK, 22)
label(286, 677, r"$\mathbf{u}$", P_COLOR, 28)
label(624, 628, r"$\mathbf{v}$", Q_COLOR, 28)
label(447, 835, r"$\mathbf{u}+\mathbf{v}$", INK, 28)
label(555, 454, r"$\mathbf{0}$", INK, 22)

# Companion mathematical legend. It gives all three-dimensional values
# without relying on apparent two-dimensional locations in the projection.
label(1225, 846, "$P$", P_COLOR, 32)
label(1225, 796, "$x-y+2z=0$", P_COLOR, 25)
label(1225, 746, r"$\mathbf{u}=(1,3,1)\in P$", P_COLOR, 24)

label(1225, 621, "$Q$", Q_COLOR, 32)
label(1225, 571, "$2x+y-z=0$", Q_COLOR, 25)
label(1225, 521, r"$\mathbf{v}=(1,-1,1)\in Q$", Q_COLOR, 24)

label(1225, 396, r"$P\cap Q$", INK, 30)
label(1225, 338, r"$=\{t(1,-5,-3)\mid t\in\mathbb{R}\}$", INK, 20)

label(1225, 195, r"$\mathbf{u}+\mathbf{v}=(2,2,2)$", INK, 25)
label(1225, 141, r"$\mathbf{u}+\mathbf{v}\notin P\cup Q$", INK, 24)

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "--output",
    type=Path,
    default=Path(__file__).parent
    / "static/assets/goal-visualizations/mit-1806/u4-subspaces.png",
)
args = parser.parse_args()
fig.savefig(args.output, dpi=128, facecolor="white")
plt.close(fig)
