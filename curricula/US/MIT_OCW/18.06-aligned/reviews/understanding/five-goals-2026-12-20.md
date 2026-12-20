# Five revised lessons · M7 follow-up, 20 December 2026

Two Codex reviewers working independently of each other and of the edits checked the German and English lessons against the edition at `6aca99b095`. Both solved the two transfer cases per goal, checked the closing tasks, read the recall decisions and cards, and inspected the figures in both editions. Both confirmed the five final texts. The whole-goal hashes in their readings agree with the catalog. The [index](review-index.json) binds the decisions below to the revised texts.

| Independent reading | Model | SHA-256 of the original reading |
|---|---|---|
| A | GPT-6.2 Astra | `3b12a862ddc0ee5744a30e48f10ada0c6dcd567dc2b238172ad8557db7fd8ab3` |
| B | GPT-6.1 Sol | `91849d47b5b6fff2e98b94c20569d6909044512c7647b81e8d8bafd7d9adda25` |

## Decisions

**Nullspace · `34155562-0cfc-54e7-b6e4-29b65670497e`.** Give every free variable its own parameter. The identity leaves none and the zero matrix leaves all variables free. In one transfer the homogeneous solutions form the line through (1, 1, 1). The sum of the two proposed solutions of the translated system doubles the target. In the other transfer the changed row forces z = 0 and x = 2y. Both cases test the whole solution set. The shared figure and card `16fadb8b` show its location and meaning. The learner must still establish completeness and closure.

**Matrix spaces · `cec1a2a8-326a-542f-b2a4-ca2f89ba1cc4`.** The pictured off-diagonal basis matrix can be scaled by any nonzero number. Every basis must span the off-diagonal direction. Symmetry is discussed for square matrices. The two transfer checks recover three independent parameters in a rectangular space and find the exceptional value h = 2 in a family of generators. Both use a choice of coordinates, the single skill assessed here. The two drawings use one valid choice. Card `cc8845fe` recalls the ambient basis and leaves the choice of a basis for a constrained space to the learner.

**Rank-one matrices · `42c9307e-3f57-5a10-adb2-056a04d1263d`.** The missing zero matrix rules out a subspace in every size. A sum of rank two needs at least two rows and two columns. In the first transfer, cancelling the multiple of column two leaves a residual with middle entry h + 6. Only h = −6 gives rank one. In the second, the two readers reconstructed the same matrix using different column pairs. Either pair gives the required sum of outer products. Extracting the spaces from compatible factors remains one skill. Both drawings and card `f1c10d4d` use the same factor convention.

**Projection spectra · `8a01847e-f45a-511a-941d-0f4b0845a062`.** An empty block contributes no eigenvalue. For a = 0 the two actions of aP + bI coincide. A component in either space can be zero. In the oblique example the reflected second coordinate vector has squared length 17. In the other case the trace forces rank three and the determinant is 27. These are close applications of the taught decomposition. Part II also asks for a general proof and classification of a family. Both figures and cards `ee578d55` and `76793d83` still fit that decomposition.

**Comparing spectral data · `70d01dae-c0de-55d5-bd77-c2a2d77120ca`.** Both editions now compare absolute eigenvalues with singular values. A zero direction permits a common choice on both sides. A simultaneous rotation of the two frames for equal positive singular values preserves the product. The triangular witnesses in the first transfer have squared singular values 36 and 4. In the second, a shift of 2 can suffice, while a guarantee for every permitted sign needs 5. Both are decisions about compatible data. The figures show the correct stretch interval. Cards `64179628` and `b21c50c1` leave the construction and justification to Part III.

Each revised goal retains its original scope, prerequisites, atomicity decision, transfer profile, recall decision and visual evidence. The two readings resolved the wording issues on the revised texts. The independent M9 review and trials with learners are separate.
