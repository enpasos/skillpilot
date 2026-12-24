# Static coverage review: replaced goal picture

Reviewed on 24 December 2026 by Claude (Opus 5.6). This is a machine review of
content and calculation. It is not human review, a learner trial, acceptance in
a provider host or evidence of learning effectiveness.

## Decision and unchanged coverage

The completion profile `math-dot-product-projection`, revision
`2026-12-24-v1`, keeps the exact two-target scope and the sole waiver rule of
the [30 October review](math-dot-product-projection-2026-10-30.md) and the
[31 October review](math-dot-product-projection-2026-10-31.md):

- Required assessment: `e98672c6-871a-5d0b-889c-5afc51040f0d`.
- Sole waivable preparation target: `3016ec37-1c2e-47db-83f5-e767923bc97e`.

Both earlier reviews remain unchanged as historical evidence.

## What changed

Only the picture beside the ordinary target changed, with its link fields and
its alternative text. The text of the goal, its direct prerequisite, the
assessment, the solution, the rubric and the pass threshold are unchanged.

The new picture shows $a=(4;0)$ on the $x$-axis and $b=(3;2)$. The perpendicular
from the tip of $b$ meets the axis at $(3|0)$, so the signed projection length is
$h=3$ and $a\cdot b=|a|\cdot h=4\cdot3=12$. The component calculation
$4\cdot3+0\cdot2=12$ agrees. Both were recalculated for this review.

The picture illustrates the ordinary target and is not part of the assessment.
The assessment still asks for the perpendicular decomposition of other vectors
in space and for the explanation of the signed projection length and the cosine
relation, with 10 of 10 points to pass. The waiver therefore remains suitable
for this exact scope. No other prerequisite receives a waiver or mastery, and
the limits named in the earlier reviews still apply.

One of the indirect prerequisites changed as well: calculating angles
(`265af6af-8eac-5632-b730-800aafcde26a`) now requires the definition of the dot
product instead of vectors in space alone. It lies outside this scope and is not
waived.

## Exact input bindings

Hashes use the canonical JSON and the exact UTF-8 bytes described in the
30 October review.

| Input | SHA-256 |
| --- | --- |
| completion-scopes/math-dot-product-projection.json | `1baab5bfe73422d8cf157cfdc63a7c9fedb3ee8bb217ea076d2e38c65bc5f177` |
| Scope-and-target-semantics review binding | `f9dd5275cf950571fbbba69cee7affbe62dbacad9441164b43747f2a432ad29b` |
| Complete ordinary goal object | `5660eb9d40c6a02b4c22571dc876793f50fd5ed32d13810c5b409da4ec8a6432` |
| Complete assessment goal object | `250fbde78aa8f2e10534694ac54bf346e2fd592cc36c3081f5a9ccea7f1fbddb` |
| Task-and-solution object | `ef5e72c9c3e7b7001d25573a436dfd181b8734c33fe974a6a287fb7d05cca19d` |
| Complete scoring object | `ec0e1d9209aa6971e2ecfac05feec8c9ac2fffe00d73b4a64cd1518c4e09771b` |
| Complete source task artifact | `aab8d02b1539d1807ca0a9848b294658d326fa0fb2178869cb1e075f87660646` |
| Goal picture | `914947cc8bb0cd0b9b53b6477649c05ac3571af07eee6f6df3542db066b610a2` |
