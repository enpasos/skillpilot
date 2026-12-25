Verdict: confirmed
Edition: sha256:71bc9b1a21152b0f59812dcb39e3551fe6e81f91955fbe081246960c092c6f89
Comics: sha256:1e4af71b57784815b69d7d59ef0e94d3d96920ec7ed3cb886eb3dabc1a8e83d0

Task and rubric: unchanged from the edition confirmed on 23 December 2026 (`12` points, pass mark `10`, four steps of `3` points: `A`, `B`, `C`, `D`). Solved anew from Part A and the stated prior knowledge; model solution agrees in both languages ($a=0$ and height $11$; all $b\in\mathbb{R}$ including $b=0$; invalid touch-to-crossing step on $G''(x)=12(x-2)^2$; $d=-32$ in both directions with strict minimum $(2\mid -3)$).

Comic & coach delivery review:
- Idea comic `e2-kurv-04-notwendig-hinreichend` (goal `d5feba00-4336-4f26-8dba-0537a797eddb`) was checked in German and English across page texts, 2K pictures (`de.png` `sha256:9cfffdc8271ab6bdd5cf1805811b5137100ad7ccf857ff162954020262cb6d4a`, `en.png` `sha256:ae97e255194d9f552c9b459fd0f565c526644418e4ee4267e74d4c7ad13c54ef`) and `content/skillpilot-comics-mathematik/1.0.0/package.json` (`math-e2-kurv-04-notwendig-hinreichend`). All if-then directions, derivatives, graphs of $x^4$ and $x^3$, and sign-change arguments for $p(x)=x^6+2x$ vs. $q(x)=x^7+2x$ are exact and free of false generalisations.
- Level carry-over: the comic contrasts $x^4$ and $x^3$ at $x=0$ and checks $x^6+2x$ vs. $x^7+2x$ from goal 3's lesson territory; it discloses none of the closing task's curve-card polynomials, parameters or scored steps, so `necessary-and-sufficient-conditions-level-2026-12-23.md` remains valid.
- Coach & chat carry-over: by default the coach receives nothing from the comics. When a learner selects the optional package `"SkillPilot Ideen-Comics · Mathematik (Gymnasium)"`, the coach receives only the comic's title, public link and accurate `sections[0]` sentence for the active learning goal being taught—never for goals on offer and never during a closing task.

Omission scripts:
- `necessary-setting`: 9/12, fails
- `all-settings`: 9/12, fails
- `audit-converse`: 9/12, fails
- `two-directions`: 9/12, fails

Fair pass: 12/12 reachable from the path. A learner who demonstrates all four core arguments passes even with a missing detail (`0.5` P) or a minor arithmetic or notation slip (at most `0.5` P total, `10/12` pass mark), and equivalent valid proofs count in full.

Remaining must fix: none. Open notes: add "an einer inneren Stelle $x_0$" / "at an interior point $x_0$" in the `package.json` one-liner and translate the goal-image descriptions in the English packet.
