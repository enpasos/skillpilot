# U10 · Eigenvalues and diagonalization

## Invariant directions and characteristic roots

The first lesson starts from the action on a vector. A projection onto a line fixes vectors on the line and sends its perpendicular directions to zero. A rank-one action offers a second way to see the distinction. Its scalar functional picks out a kernel, and applying it to the image generator determines the possible nonzero eigenvalue. The learner can now start this lesson after learning line projection and rank-one action. The general subspace projector has its own first use in the Part II comparison. A later SVD lesson also needs the orthogonal complements of the fundamental subspaces, and the pseudoinverse lesson uses the general projector on the column and row spaces. Their direct prerequisites keep those results available at the point of use.

The first paper uses a scalar functional with a two-dimensional kernel. A complete answer constructs two independent directions in that plane. Before this revision, omitting both the image and the kernel calculations left 18/20. The revised ceiling is 16.75/20 against a pass mark of 17. Omitting the two kernel directions alone can still leave 17.25/20. The individual submission shows which directions the learner actually found.

The characteristic equation locates the eigenvalues. The corresponding kernel equations locate the vectors. On the first paper a student who gets the roots but never connects one to an actual nonzero solution can earn at most 16.75/20. Trace and determinant then constrain the roots with multiplicity. A triangular example with one varying off-diagonal entry keeps all the eigenvalues and changes the dimension of an eigenspace. These are different conclusions that can be checked on the same matrix.

## What eigenvalues determine about a sum

Adding a scalar multiple of the identity preserves the entire eigenspace. The identity follows directly by subtracting the shifted eigenvalue from the shifted matrix, even if its eigenvectors do not span the space.

For a general sum, a single example with an unexpected eigenvalue disproves pairwise addition. To show that the individual spectra cannot determine the spectrum of the sum at all, the first paper now asks for a comparison with another pair having those same spectra. For example, take a diagonal matrix with entries 1 and 2, and a second matrix with rows (0,1) and (−2,3). Each has eigenvalues 1 and 2. Their sum has eigenvalues 3±√2. Two copies of the diagonal matrix instead give 2 and 4. In the first sum both roots are outside the possible pairwise sums. Any common eigenvector would have produced one of those sums. [First-use and recall review](u10-review-a.md) · [Assessment bounds](u10-review-b.md)

## Diagonalization, powers and initial conditions

A plane rotation can lack every real eigendirection. A matrix with a double real root can have one real eigendirection and still lack a basis. Checking the kernel distinguishes the two obstructions. Once an eigenbasis exists, the relation AS=SΛ checks the individual columns of the basis matrix and their order.

The second paper asks for the powers of the matrix with rows (−3,−2) and (15,8). Its eigenvalues are 2 and 3. Besides the usual change of basis, a learner can use the two spectral projectors 3I−A and A−2I. Each one fixes its own eigendirection and annihilates the other. The power is therefore the sum of those projectors weighted by 2 and 3 raised to the requested exponent. Entry (1,2) of the fifth power is 2·32−2·243=−422. After scaling A by 1/3, the first component tends to zero and the second projector remains.

On the earlier paper, correctly giving the transformed eigenvalues and the strict decay interval could secure 17/20 with all unrelated work complete, even if the concrete power, fifth-power entry and boundary matrix were absent. This submission now earns 15.75/20. A learner who computes a valid concrete power can still earn 19.5/20 without the limiting matrix alone. The recurrence task separately requires the transition from initial coordinates to the actual solution. Computing the first few values cannot establish that transition. [Alternative methods and partial credit](u10-review-b.md)

Each of the eight goals has two independently solved bilingual transfer cases. These include an image contained in a kernel, a collision of characteristic roots, equal input spectra with different sums, reconstruction from a plane and a line, alternating normalized powers, and recovery of initial conditions from later measurements. [Independent solutions](u10-transfer-reading.md) · [Goal profiles](u10.jsonl) · [Printed materials](u10-visuals.md)

## Typeset scoring criteria

At revision `1e4a4b6d7d4713e65f8849df2f6ea1cde1aa3a7c`, eight criteria in the eigenvalue paper and four in the diagonalization paper received TeX formatting in both languages. We compared both papers against `54e4922f826d3c88829ea7489d016881c90c4468`. Removing only math delimiters and whitespace, standardizing minus signs and writing the single TeX fraction as a quotient reproduced every prior German and English criterion exactly. The tasks and solutions, all 40 criterion IDs and weights, the two 20-point totals and the two 17-point pass marks agree. In particular, the rank-one calculation still requires the image direction and its action, and the second paper still credits the obstruction to diagonalization and the fifth-power entry separately. The earlier omission bounds and independent solutions apply to both editions.
