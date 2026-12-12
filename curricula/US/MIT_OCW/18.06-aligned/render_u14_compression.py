"""Render the four-sample worked example in both course languages (Matplotlib)."""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np


def main():
    signal = np.array([12, 10, 9, 5])
    basis = np.array([[1, 1, 1, 1], [3, 1, -1, -3], [1, -1, -1, 1], [1, -3, 3, -1]]).T
    coefficients = np.linalg.solve(basis, signal)
    energy = coefficients ** 2 * np.sum(basis ** 2, axis=0)
    kept = np.argsort(energy)[-2:]
    reconstruction = basis[:, kept] @ coefficients[kept]
    squared_error = np.sum((signal - reconstruction) ** 2)
    assert np.allclose(reconstruction, [12.3, 10.1, 7.9, 5.7])
    assert np.isclose(squared_error, 9 / 5)

    ink, teal, rust = "#24383b", "#037b78", "#a94b2c"
    fig, axis = plt.subplots(figsize=(9, 5.5), layout="constrained", facecolor="#fffdf8")
    axis.set_facecolor(fig.get_facecolor())
    samples = np.arange(1, len(signal) + 1)
    axis.plot(samples, signal, color=teal, linewidth=2.3, marker="o", markersize=10,
              markerfacecolor="white", markeredgewidth=2.4, label=r"$x_i$")
    axis.plot(samples, reconstruction, color=rust, linewidth=1.9, linestyle="--",
              marker="x", markersize=9, markeredgewidth=2.1, label=r"$\hat{x}_i$")
    axis.set(xlim=(0.8, 4.25), ylim=(4, 14), xticks=samples, yticks=[4, 6, 8, 10, 12, 14])
    axis.set_xlabel("$i$", loc="right", fontsize=18)
    axis.spines[["top", "right"]].set_visible(False)
    axis.spines[["left", "bottom"]].set_color("#71918c")
    axis.tick_params(colors=ink, labelsize=14, length=4)
    axis.grid(axis="y", color="#90a5a0", linewidth=0.6, alpha=0.28)
    axis.legend(frameon=False, loc="upper right", ncol=2, fontsize=19)
    axis.set_title(r"$\hat{\mathbf{x}}=9\,\mathbf{w}_1+\frac{11}{10}\,\mathbf{w}_2$",
                   loc="left", fontsize=22, color=ink, pad=13)
    axis.text(0.06, 0.13, r"$\|\mathbf{x}-\hat{\mathbf{x}}\|^2=\frac{9}{5}$",
              transform=axis.transAxes, fontsize=20, color=ink)
    path = Path(__file__).parent / "static/assets/goal-visualizations/mit-1806/u14-signal-compression.png"
    fig.savefig(path, dpi=160)
    plt.close(fig)


if __name__ == "__main__":
    main()
