# Scope and transfer in 28 lessons · 20 December 2026

Two independent Codex readings compared both languages with the prerequisites, two transfer cases per goal, the closing task and the recall material. The [index](review-index.json) binds these decisions to the lessons. Card and figure corrections from the [final check](recall-2026-12-20.md) supersede earlier judgments on those items.

| Reviewer | SHA-256 of the original reading |
|---|---|
| A · GPT-6.2 Astra | `a14f3f7c5596c236215d2276e6e2b78498e28cd56c754e8c67850235df74ca7f` |
| B · GPT-6.1 Sol | `8f3b9bfd0c97c6083263e4d94522de2b9fa30cb72685c3b1ff132831c5e02a05` |

## Boundaries of a method

| Goal | Check and decision |
|---|---|
| `51a51fa2-ecfb-52d2-8e70-32b1fcd9d3ad` | Hold the matrix fixed and move the target outside the column space. Only a consistent system has the family with n − r free coordinates. |
| `69f6c0a5-d2e5-5be5-81ba-f621c47ad040` | The zero space has only the empty basis. For positive rank, doubling one basis vector gives a different basis with the same span. |
| `872326b4-4e60-59d5-be6e-7e46dd40c95c` | An out-and-back trip along one edge gives the zero current. The loop definition excludes repeated edges. Reversing the orientation of a branch changes the sign of its coordinate. |
| `f1f9d76b-e2fd-52de-9013-2febc372092f` | Two nonzero perpendicular vectors satisfy orthogonality. A counterexample needs a nonzero inner product between the two spaces. Testing generators suffices by bilinearity. |
| `f650ceda-a170-571f-9c78-655ab9821d96` | Projecting (h, −6) onto the line through (3, 1) gives zero exactly at h = 2. Using the last mentioned nullspace instead would give h = −18. The question names the intended line. |
| `228639dc-0c39-5266-a6ea-7ac250441d83` | The best fitted vector is unique. For columns a and 2a the transfer still admits every coefficient pair with x₁ + 2x₂ = 2/3. The title allows this. |
| `d02a25f0-ee57-5556-b8f5-815566cbaa6a` | A line through the origin has a unique best slope precisely when some observation time is nonzero. If all times are zero, every slope gives the same loss. |
| `d7420c0d-a0b1-547f-aadb-55047cc51350` | Orthogonal columns must have positive lengths for the separate projection coefficients. A nonzero rescaling changes a coefficient inversely and leaves the projection fixed. |
| `e4f0e97e-8167-5dc2-8d9f-8a1fb47e8084` | Pulling b and c out of different rows leaves the determinant of the swapped identity. Its value −1 gives the term −bc, even when either factor vanishes. |
| `1e83de1e-9574-5e17-8e49-45a9adb7225a` | Adding a multiple of an edge shears the solid and preserves its base and perpendicular height. The two values of h in the planar example are coordinates on opposite sides of the base line. |

## Spectra and motion

| Goal | Check and decision |
|---|---|
| `30cb20ef-76da-5c34-a777-fe936c986660` | The identity preserves every direction. For a nonzero rank-one square matrix the image can lie in the kernel. A nonzero input mapped to zero is then an eigenvector for zero. |
| `cfbf5cb9-dcc4-54cd-8c31-07d07ffd7c47` | Both languages name the characteristic polynomial. Its equation for the roots works with either overall sign convention. |
| `28654f60-be3f-51e6-aeec-0d35aa63bb07` | For det(A − λI), the next-to-leading coefficient is (−1)ⁿ⁻¹ times the trace. Every nonidentity permutation moves at least two indices. |
| `c2fc0019-59a7-5882-872b-7ecb5c5ee124` | The comparison includes negative integers. A scalar shift moves each root by the scalar and preserves its eigenspace. The same shortcut fails for a general sum. |
| `c5edbcd4-7568-569a-9981-682d356c0f13` | A specified action on an eigenbasis determines the matrix uniquely. In a defective example, knowing the action just on the eigenspace leaves the rest undetermined. |
| `c2835cd9-1fa9-572f-b063-16375517c62b` | The matrices diag(1, 2) and diag(2, 1) have the same eigenvalues and different squares. The title now names diagonalization. In the transfer with opposite eigenvalues the scaled powers alternate. |
| `c4be0896-3ff0-5d8e-b851-c8146ff8435c` | The sequence begins 1, 8, 49, 272. The ratio tends to 5 as the contribution of the smaller mode declines. |
| `b0ec5a72-7a25-5d9f-892f-57c9499ec60a` | Changing the first corner requires new initial values. The last-row expansion gives the same recurrence. Growth by a factor of three in the example is asymptotic. |
| `350ff224-daf5-5e61-89ca-733917cf3659` | At a characteristic root, −bλ − k = λ². With state (y′, y) the image of (λ, 1) is (λ², λ). The decay case fits the single −3 mode at initial position 4 and velocity −12. |
| `570b3dce-c660-5ec6-8304-1440db235f70` | The entries in each column of A − I sum to zero. This supplies a nonzero left null vector and proves singularity. |
| `f9aa65c8-7221-53d4-b9be-56419fe71eb1` | Normalizing the equilibrium gives (5/8, 3/8). For 80 kayaks the expected counts are (50, 30) with 15 transfers each way on average. A single day can differ. The diagram and both descriptions explicitly distinguish these statements. |
| `afbf9b2c-c56e-5af4-aaef-b10a43e6e4d9` | The gap 2√(s² + 1) separates the eigenvalues. In the transfer with off-diagonal 2 the gap is 2√(s² + 4). The original picture failed the separate check of the minus sign. The [replacement](recall-2026-12-20.md#two-revised-figures) has its own readings. |

## Changes of basis

| Goal | Check and decision |
|---|---|
| `dc750adf-de41-529b-8eb0-cd96d85253dc` | Starting from AAᵀ requires a unit eigenvector for the selected positive squared singular value. An arbitrary unit vector could give a right vector of the wrong length. |
| `099771da-10b1-57e1-9948-019c9341be2f` | For diag(3, 3, 1), a common two-dimensional rotation acts only on the two frames for 3. Multiplication by the orthogonal matrix and its transpose leaves that block unchanged. |
| `136d1ba1-e1d8-5b49-bfd5-e7fc9dcd90f1` | At order four both i and −i are primitive roots. The first step counterclockwise selects i. The power test only checks order. At n = 1 the only root is 1. Both editions of card `64c7401a-e06e-5681-ae19-9d848162da24` use that convention and keep this goal as their sole origin. |
| `4162f580-d1b3-5818-9123-099029c9750e` | With the averaged inner product, cosine and sine both give moment 1/2 against their sum. A mixed moment therefore supplies an equation. A moment against just one orthogonal basis function determines its coefficient. |
| `d2e4d5bd-9885-594f-9668-14a93ce7a592` | Decay in an eigenbasis depends on the active components. An invertible change of basis preserves decay and may preserve lengths as well. A Jordan block at 1 shows the limit of reasoning from eigenvalues alone. |
| `ae0c2615-ca17-54bd-911f-55202d1046d8` | For the row matrix [1 0], the only diagonal entry is 1 and the second coordinate remains free. In the full rectangular factor the zero columns identify all such coordinates. |

The transfer checks support the existing skill boundaries. The revised wording introduces no new prerequisite or assessment target. The two readings also verified the common origins of the shared cards. A change to a lesson or to its recall material requires a fresh check of the affected dependencies.
