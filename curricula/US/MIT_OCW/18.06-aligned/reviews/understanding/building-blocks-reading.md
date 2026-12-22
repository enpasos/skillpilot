# Understanding goals after the cut into building blocks

**Occasion.** On 17 December 2026 the course was cut into 37 building blocks in three parts, and the unit numbers were dropped. In 57 of the 114 understanding goals, references to former units were replaced by the content they named or removed. Some sentences were sharpened, and the prerequisites of six goals changed.

**What was read.** On 17 December 2026 the 57 goals were read in German and English: description, descriptionEn and requires, old (`main`) against new. The reader was Claude Opus 5.5, working independently of the authoring session. A first reading covered all 94 changed entries of the course (goals, tasks, openings, decks). A second reading covered the final text of the 57 goals. It included 17 goals that changed after the first reading, 7 of them not seen before. Where in doubt, the full goal text in the catalog was read. Final catalog: SHA-256 `ea23b27a22deb2bb464007f5eb248a7d372381ae13815bff5fbdb022cf1afaae`. The extended data differs from `main` only in `treeOrder`.

**Standard.** For each changed passage:
- It is mathematically correct.
- German and English say the same.
- Every reference to other content is covered by a direct or transitive prerequisite, or marked as coming later.
- The demanded performance is unchanged, and the goal still asks for exactly one checkable performance.

For each prerequisite change, the check found no cycle and no transitively redundant edge anywhere in the course.

**Result.** The demanded performance of all 57 goals is unchanged, so the profiles and atomicity decisions of the earlier readings still hold. Added sentences only justify or define what a goal already used. None adds a task.

**Changed prerequisites.**
- `d7420c0d` gains `d02a25f0`. The text already fits a line with centred times as an application, and the edge covers that example.
- `7c59107d` gains `ca5fadbe`. Reading $A = QR$ column by column builds a product column by column.
- `dc750adf` gains `567c2eec`. The text uses that $A^{\mathrm T}A$ is positive semidefinite. `567c2eec` does not reach `68878913`, so both edges stay.
- `382c60b6` gains `e4dd5d90`. A unitary matrix is introduced as the complex counterpart of a real orthogonal matrix.
- `70d01dae` loses `c2fc0019`. The edge was redundant: `c2fc0019` is still reached through `099771da` and `dc750adf`, so the shift $S + \mu I$ keeps its source.
- `d2e4d5bd` replaces `c2835cd9` by `c4be0896` and `382c60b6` by `ac1720f0`. Each new prerequisite requires the old one directly.
  - `c4be0896` matches $\mathbf{u}_{k+1} = A\mathbf{u}_k$ in the title.
  - `ac1720f0` states Euler's formula, which the new reason $e^{\lambda t} = e^{at}(\cos bt + i\sin bt)$ uses.
  - The building block "Connecting Part III" already follows the Fourier block, so the order of the building blocks is unchanged.

**Corrected before confirmation.**
- From the first reading:
  - `8ceef420` and `78cd130e` now name the goal on a basis of the column space, which holds the $4 \times 3$ matrix.
  - `8e60e66d` names the subspaces of $\mathbf{R}^2$ and $\mathbf{R}^3$ in both places.
  - `dc750adf` names the following goal on the full SVD; its old pointer read as the Part I goal on the four subspaces.
  - `099771da` justifies $N(A^{\mathrm T}A) = N(A)$ itself.
  - `f68f1b8d` marks the goal on the Jordan form as the following goal.
- Checked after the first reading:
  - `6cd0f3be` and `4e361263` use the German term "Basislösung" throughout.
  - `28654f60` counts each root "as often as it occurs". The term "algebraic multiplicity" is defined only later, in `db28d589`.
  - `c4be0896` defines modes, and both languages use the same verb.
  - `c8f5b75c` says "part" and "Anteil" where "mode" was undefined. `d2e4d5bd` says "Anteile" in German and keeps "modes" in English, now defined by its prerequisite `c4be0896`.
  - `d2e4d5bd` explains why the real part decides.
  - `e67f23d0` defines the energy $\mathbf{x}^{\mathrm H}A\mathbf{x}$ before using it.
  - `ac1720f0` no longer calls Euler's formula unused.
  - `1e5dd502` and `5f240566` give a reason for a fact they state.
  - `d7420c0d` gains a verb missing in German.
  - `dc750adf` names the space spanned by the directions instead of an undefined "singular subspace".

Corrections outside the 57 goals, in openings and link texts, were also applied and are not part of this record.

\* changed after the first reading · \*\* not in the first reading

| ID | Goal | What changed | Verdict |
|---|---|---|---|
| `1e5dd502`\*\* | Write a product as columns times rows | reason: every way of multiplying adds the same $a_{ik}b_{kj}$ | confirmed |
| `ea1467ac` | Compute an inverse by Gauss–Jordan elimination | unit reference → "to triangular form" | confirmed |
| `cc4d650f` | Describe the column space of a matrix | "also called the span of the columns" | confirmed |
| `4e5fa1fa` | Decide with the column space whether $A\mathbf{x} = \mathbf{b}$ is solvable | → "by elimination and back substitution" | confirmed |
| `34155562` | Find the nullspace of a matrix and show that it is a subspace | → system with infinitely many solutions | confirmed |
| `a3faa9ea` | Find the pivots and the rank of a rectangular matrix | → "as for a square system" | confirmed |
| `6cd0f3be`\*\* | Find the special solutions of $A\mathbf{x} = \mathbf{0}$ | German term "Basislösung" | confirmed |
| `4e361263`\* | Reduce a matrix to $R$ and read the special solutions | pointer to Gauss–Jordan removed; "Basislösung" | confirmed |
| `0340b3b5` | Write the complete solution $\mathbf{x} = \mathbf{x}_p + \mathbf{x}_n$ | → the classification of solutions | confirmed |
| `51a51fa2` | Tell from the rank how many solutions $A\mathbf{x} = \mathbf{b}$ has | unit reference removed | confirmed |
| `d0f11a75` | Decide whether vectors span a space and form a basis | → span of the columns | confirmed |
| `5f240566`\*\* | Find the dimension of a space | reason for equal basis sizes | confirmed |
| `4913d74a` | Find a basis and the dimension of the nullspace | unit reference removed | confirmed |
| `8ceef420`\* | Find a basis for the left nullspace | → zero-row condition, complete solution, goal on a basis of the column space | confirmed |
| `8e60e66d`\* | Find the intersection and the sum of two subspaces | → goal on the subspaces of $\mathbf{R}^2$ and $\mathbf{R}^3$ | confirmed |
| `42c9307e` | Write a rank one matrix as a column times a row | → columns times rows; goal on a basis of the column space | confirmed |
| `0203cfa6` | Solve through an invertible factor without multiplying out | → the factorization $A = LU$ | confirmed |
| `dac07628` | Judge a statement about matrices with a reason or a counterexample | → "previously learned fact" | confirmed |
| `8414a743` | Test whether two vectors are orthogonal | unit reference removed | confirmed |
| `78cd130e`\* | Show which of the four subspaces are orthogonal | → goal on a basis of the column space | confirmed |
| `00a19968` | Decide when $A^{\mathrm T}A$ is invertible | → row and column space have equal dimension | confirmed |
| `d7420c0d`\*\* | Project with orthonormal or orthogonal columns | missing German verb; prerequisite `d02a25f0` | confirmed |
| `7c59107d` | Write the result of Gram–Schmidt as $A = QR$ | unit reference removed; prerequisite `ca5fadbe` | confirmed |
| `1a7cb3ab` | Use $\det AB = (\det A)(\det B)$ and $\det A^{\mathrm T} = \det A$ | → rule for transposing a product | confirmed |
| `30cb20ef` | Recognize eigenvectors and eigenvalues | unit reference removed | confirmed |
| `28654f60`\*\* | Check eigenvalues with the trace and the determinant | roots counted "as often as they occur" | confirmed |
| `db28d589` | Recognize matrices without enough real eigenvectors | complex numbers "later in the course" | confirmed |
| `c4be0896`\*\* | Solve difference equations $\mathbf{u}_{k+1} = A\mathbf{u}_k$ | modes defined as the parts $2^k$, $(-3)^k$ | confirmed |
| `8a01847e` | Find the eigenvalues of projections and reflections from $P^2 = P$ | → orthogonal complement, product rule, projection matrix | confirmed |
| `b0ec5a72` | Find the determinants of a matrix family by a recursion and its eigenvalues | → cofactors, difference equations | confirmed |
| `04845c0d` | Measure areas and volumes with the orthogonal vectors of Gram–Schmidt | → projection onto a line, volume formula | confirmed |
| `afffbbf4` | Use the exponential $e^{\lambda t}$ and its rate of change | "this unit" → "here" | confirmed |
| `c8f5b75c`\* | Solve $d\mathbf{u}/dt = A\mathbf{u}$ and tell how its solutions behave as $t$ grows | → diagonalization, difference equations; "mode" → "part" | confirmed |
| `4e903d7a` | Write the solution with the matrix exponential $e^{At}$ | → matrix powers | confirmed |
| `350ff224` | Turn $y'' + by' + ky = 0$ into a $2 \times 2$ system | unit reference removed | confirmed |
| `f9aa65c8` | Find the steady state of a Markov chain $\mathbf{u}_{k+1} = A\mathbf{u}_k$ | → as for difference equations | confirmed |
| `afbf9b2c` | Use the real eigenvalues and perpendicular eigenvectors of a symmetric matrix | → finding eigenvalues; proof with Hermitian matrices | confirmed |
| `68878913` | Factor a symmetric matrix as $A = Q\Lambda Q^{\mathrm T}$ | unit references removed; "the same projections" | confirmed |
| `4603a52f` | Count positive and negative eigenvalues from the pivots | → the shifted matrix $A - cI$ | confirmed |
| `567c2eec` | Test and build positive definite matrices | → determinant by elimination | confirmed |
| `f68f1b8d`\* | Decide whether two matrices are similar and connect them | → product rule; Jordan form as following goal | confirmed |
| `9e355811` | Find the Jordan form of a small matrix | → block matrix; complex numbers a topic of their own | confirmed |
| `dc750adf`\* | Find the singular values and singular vectors of a matrix | following goal named; spanned directions; prerequisite `567c2eec` | confirmed |
| `099771da`\* | Write the full SVD with bases of the four subspaces | unit references removed; $N(A^{\mathrm T}A) = N(A)$ justified | confirmed |
| `9d5cda6e` | Decide whether a transformation is linear and find it from a basis | → laws of matrix multiplication | confirmed |
| `c867d5d7` | Find the matrix of a linear transformation in chosen bases | unit references removed | confirmed |
| `f462f7d5` | Approximate a signal with a few basis coefficients | unit references removed | confirmed |
| `ba4e43fb` | Find left, right and pseudoinverses of a matrix | unit references removed; $M$ from the full-SVD example | confirmed |
| `136d1ba1` | Compute with complex numbers | → complex vectors, Hermitian matrices, Fourier matrix | confirmed |
| `382c60b6` | Find lengths and inner products of complex vectors and use unitary matrices | rotation written out; prerequisite `e4dd5d90` | confirmed |
| `e67f23d0`\* | Show that a Hermitian matrix has real eigenvalues and orthogonal eigenvectors for different eigenvalues | → symmetric matrices; energy defined | confirmed |
| `4162f580` | Expand a function in its Fourier series by projections | unit references removed | confirmed |
| `ac1720f0`\*\* | Build the Fourier matrix and invert it with $F_n^{\mathrm H}F_n = nI$ | Euler's formula "stated without proof" | confirmed |
| `20884d6a` | Multiply by $F_n$ fast with two copies of $F_{n/2}$ | unit reference removed | confirmed |
| `70d01dae` | Compare the eigenvalues and the singular values of a square matrix | unit references removed; prerequisite `c2fc0019` removed | confirmed |
| `d2e4d5bd`\* | Decide the long run of $d\mathbf{u}/dt = A\mathbf{u}$ and of $\mathbf{u}_{k+1} = A\mathbf{u}_k$ from the eigenvalues, also complex ones | reason for the real part; prerequisites `c4be0896`, `ac1720f0` | confirmed |
| `ae0c2615` | Find the matrix of a linear transformation in the bases that make it simplest | unit references removed | confirmed |

Result: confirmed
