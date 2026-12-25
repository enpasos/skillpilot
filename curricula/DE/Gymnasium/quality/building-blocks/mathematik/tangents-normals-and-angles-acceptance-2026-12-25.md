Verdict: confirmed
Edition: sha256:7b5838f7d14ef48d8b24ed91a4af07e769b60000b590dd84d0bec94b62c6bf72
Comics: sha256:66885b4259c5d0bbcdd2ebcb83e8376f716d133ac1270aeae80cdd8a141766f5

Task and rubric: unchanged from the edition confirmed on 23 December 2026 (`12` points, pass mark `10`, four steps of `3` points: `A`, `B`, `C`, `D`). Solved anew from Part A and the stated prior knowledge; model solution agrees in both languages (secant slope $2$ vs. tangent slope $4$ at $(9\mid 14)$, turn $\approx 12.5^\circ$, normal angle $\approx -14.0^\circ$; border marks $30$ on tangent and $13$ on normal at $x=13$; stitch $(8\mid 21/2)$ from $f'(x)=3$ with tangent $y=21/2+3(x-8)$; right-angled crossing at $(7\mid 8)$ from $2\cdot(-1/2)=-1$ with $x=-3$ outside $[5,9]$).

Comic & coach delivery review:
- Idea comic `e2-kurv-06-tangente-normale` (goal `7c0dee9b-a827-456d-9f88-b196fc4e9a13`) was checked in German and English across page texts, 2K pictures (`de.png` `sha256:e5282c476c123161cdb8a5103a9963238e4719a93a08d0f6b9e97dbd23a0eb1f`, `en.png` `sha256:6e4e50766c29ae2a5f5969aa05aed56dd306770b7be8f57a3c58a41bacf10ba7`) and `content/skillpilot-comics-mathematik/1.0.0/package.json` (`math-e2-kurv-06-tangente-normale`). All $1\colon 1$ grid coordinates, rotated slope triangles $(1,2)\mapsto(-2,1)$, equal-scale and $m\neq 0$ hypotheses, vertical-normal special cases and slopes on $g(x)=x^2-2x+2$ are exact and free of false generalisations.
- Level carry-over: the comic visualises goal 1's own lesson parabola $f(x)=\frac{1}{2}x^2$ at $P(2\mid 2)$ and adds a slope check on $g(x)=x^2-2x+2$ at $S(1\mid 1)$ and $A(3\mid 5)$; it discloses none of the closing task's embroidery curves, slope angles, border equations, inverse normal-stitch audit or two-curve intersection, so `tangents-normals-and-angles-level-2026-12-23.md` remains valid.
- Coach & chat carry-over: by default the coach receives nothing from the comics. When a learner selects the optional package `"SkillPilot Ideen-Comics · Mathematik (Gymnasium)"`, the coach receives only the comic's title, public link and accurate `sections[0]` sentence for the active learning goal being taught—never for goals on offer and never during a closing task.

Omission scripts:
- `compare-directions`: 9/12, fails
- `mark-border`: 9/12, fails
- `recover-stitch`: 9/12, fails
- `test-crossing`: 9/12, fails

Fair pass: 12/12 reachable from the path. A learner who demonstrates all four core steps passes even with minor arithmetic, notation, rounding or unit slips (`10/12` pass mark), and equivalent valid methods count in full.

Remaining must fix: none. Open notes: add "ohne Steigungszahl" in the DE `package.json` one-liner to mirror EN's "with no numeric slope" for $m=0$, and translate the six German goal-visualisation descriptions in the English packet.
