Verdict: confirmed (at or above)
Edition: sha256:a2e28caad4997924f35a32ac8d1adb333ab20fd89a5fd53980469ac272b2939c
Real tasks compared:
- LISA Sachsen-Anhalt, Zentrale Klassenarbeit 6, 2024, A1d (2 BE)
- LISA, Zentrale Klassenarbeit 6, 2026, A1i (1 BE)
- ISB, BMT8 2025, 7a (1 BE)
Comparison:
The real parts read coordinates, place a point so that a segment is parallel or a triangle right-angled, and give the fourth vertex of a parallelogram, all in one step. The closing task uses four quadrants with an own scale, finds a rectangle's corners from symmetry and depth conditions (B, several linked steps, no method given), judges a wrong program input (C) and separates line from segment (D). This is clearly at least the real demand. Grade 5 has no official paper; the four parts stay within reach (drawing is allowed in D).
What real tasks demand beyond this:
- Choosing one's own point with a required property, several answers possible (A1i): no particular later block; the right-angle idea is in 1d35deb2.
- Area from coordinates and a second triangle of equal area (BMT8 2025, 7b, 7c): grade 6 (3954f321).
Must fix: none.
Should improve: none.
Checked for an earlier edition: the changed parts (A/D) leave the comparison true.

Last reading of 25 December 2026, edition sha256:bc6eba8355b7b2a6f9053e247e4fa834deba960b2c44ceec707503f13feea589: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. Opened both pictures: P(−3|2) and Q(4|−1) with segment and line, and the quadrilateral A(−3|−2), B(2|−1), C(3|2), D(−1|3) with and without grid. All texts fit them. Solved the tile task myself: the crossing point is (-10|10), and I recomputed that every single corner with a wrong sign or really swapped coordinates moves it by more than the allowed 4 cm, so the new sentence in rubric A is true. The corners in B are (-40|20), (-40|-40) and (40|-40), the input in C is (-40|30), and in D the line reaches R(40|-10) in steps of 20 to the right and 10 down while S(40|0) lies above it. Four cores give 10 of 12, one missing core leaves 9. The records hold, but the English exercise of goal 1 was broken by the new point notation.

Edition sha256:a2e28caad4997924f35a32ac8d1adb333ab20fd89a5fd53980469ac272b2939c: an editor decided about the findings of that reading (1 to be fixed, 0 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. The cart exercise now writes its readings as A(2|30) and B(4|30) in both languages, in the same form as the lesson and the closing task; the English text had shown a raw formatting command before. I drew it with 1 s and 10 cm per square: both points lie three squares up, at two and four squares to the right, exactly as the comparison solution says. The closing task is unchanged and I solved it again: crossing point (−10|10), lower corners (−40|−40) and (40|−40), input (−40|30), and R on the line through P and Q with S above it. The four omission results of 9 of 12 and the level comparison therefore hold.
