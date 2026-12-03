# Renderer provenance · Physics P07

Two authentic retained author renderings: one original Pillow vector-geometry diagram and one exact ImageGen raster with independently drawn SVG precision layer. The portable sources select only the actual original functions relevant to these two targets; layout coordinates, fonts, colors, rasterization, crop and scaling operations are maintained and the code is reformatted for readability. No final image is used as an input to replay.

Run the commands in manifest.json from the repository root. Use separate Python 3.12.9 environments:

- Field (455c65ca): Pillow 12.1.0, DejaVu Sans regular and bold at /usr/share/fonts/truetype/dejavu (hashes in manifest).
- Millikan (0f803c37): Pillow 13.0.0, CairoSVG 2.9.1, cairocffi 1.7.1, native Cairo 1.18.0, the same DejaVu fonts. The retained raw ImageGen PNG and actual prompt are in composite/.

For both, output paths must not already exist. The measured replay exactly reproduced the final 1600×900 image bytes; the accepted images, alt text, QA and P evidence are unchanged. These rendering claims are not redistribution approvals: all rights remain pending human review.
