Verdict: confirmed
Edition: sha256:757cd7e96280ca9595a4ceaa56aab4025223367fd70e23b68d999086db2b07bd
Remaining must fix: none.

Omission scripts:
- a (damping from the shifted peak): 9/12, pass mark 10, fails.
- b (amounts from order of rates): 9/12, pass mark 10, fails.
- c (correct the model by differentiating): 9/12, pass mark 10, fails.
- d (compare two intervals): 9/12, pass mark 10, fails.

Fair pass: A learner with all four cores and no details gets 10/12, and consistent follow-through and other valid methods count in full.

Last reading of 25 December 2026, edition sha256:88f90be1d6ea804234ac02ffbe5703c264faa16b79c9912e4381929e3dc54f29: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I checked the lesson amounts by numerical integration: 0.264 and 0.148 litres in the first hour for k=1 and k=2, 0.330 litres in the second hour, and 4e^(-4)-8e^(-12) mg in the exercise. My solution of the closing task gives k=1/12 for the peak at seven minutes and a boundary peak from k=1/5, t=ln(6)/k with a true rate ratio of 1/6, which is below 20 percent, the missing term (1-e^(-kt))/k^2 in G_k, and a second 13-minute interval with 111.4 mg against 100.9 mg, so 10.5 mg more. New are only the English texts of the two pictures. They agree with the drawings, where the three exponential curves cross the y-axis at 2, 1 and 0 and the area under x e^x from 0 to 1 is 1. The numbers in the path record and the four omission scripts with 9 of 12 are the ones I found.

Edition sha256:757cd7e96280ca9595a4ceaa56aab4025223367fd70e23b68d999086db2b07bd: an editor decided about the findings of that reading and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I solved A from r′(t) = (1 − k(t + 5))e^(−kt): the peak at minute seven gives k = 1/12, the peak time 1/k − 5 gets earlier as k grows, and from k = 1/5 on the maximum lies at the start. The changed detail now scores the direction of the peak together with the threshold, so all three questions of A have their marks, in the same words in both languages. I also recomputed the other parts, t = ln(6)/k with the ratio below 1/6, the correction (1 − e^(−kt))/k² and the difference (21k − 1)/(4k²) ≈ 10.5 milligrams, and they fit their scoring. The records hold because the core of A and all points are unchanged, so four cores without details still give 10 of 12 and a missing part gives 9.
