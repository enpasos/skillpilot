# Reproduction

Repository-native SVG / Chromium rasterization, no generated provider raster.
Coordinates are the sole drawing source. Original render used Chrome for Testing
151.0.7922.34 with DejaVu Sans on Linux. Replayed byte-identically on the same
version. To replay from the repository root, set SKILLPILOT_CHROMIUM to this
exact Chrome binary if it is not in the default local Playwright cache.
Run the trusted manifest's replay.py command; a fresh output path is mandatory.
Rights remain pending human review; correct output is not a rights decision.
