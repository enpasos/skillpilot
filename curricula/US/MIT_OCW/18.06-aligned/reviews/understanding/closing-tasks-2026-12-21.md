# Revised closing tasks · 21 December 2026

The 38 closing tasks, their solutions and rubrics were revised for M9. Five lessons changed a sentence or a formula: `f6667c63`, `42c9307e`, `c5edbcd4`, `9e355811` and `099771da`. No lesson gained or lost a skill, and no prerequisite changed.

| | |
|---|---|
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Method | Five calls without tools, each in a fresh session (`claude -p`, effort high) |
| Scope | 101 recorded reasons for the form of practice whose task had changed, with the task and the cards, and the five changed lessons in both languages with their atomicity reason and evidence profile |
| Result | 98 reasons and all five lessons hold; three reasons named an object of the earlier task and were corrected |
| Second reading | The task on complex numbers (`bbf2c263`) was then cut to about half its results. Its three reasons were read again with the new task (packet 5). `136d1ba1` and `382c60b6` had been adapted before and hold; `e67f23d0` was corrected |

After these readings one English sentence of the lesson on complex numbers was brought into line with the German one, as the language comparison of its path reading asked: going through every exponent modulo 8 tests whether a list is complete. It had said that this proves the lists complete. No reason or profile speaks of this sentence. A new language comparison of the whole block in a fresh session then found no difference. It binds `136d1ba1`.

Later the same day the rubrics of four closing tasks were made unambiguous: `929ac461`, `f42a6733`, `5f7d61d8` and `5077499c`. Their tasks, solutions and points and all lessons stayed the same. The recorded reasons speak of the tasks, so they hold unchanged.

The English lesson `de79c37e` then gained the definitions of *augmented matrix* and *multiplier*, which its German text already had. No skill, reason or prerequisite changed. The reader compared both editions again and found them equivalent; the [answer](../building-blocks/u1-elimination-english-definitions-2026-12-21.md) is recorded with the building blocks.

The path readings of the 38 building blocks in [reviews/building-blocks](../building-blocks/README.md) cover the same tasks, solutions, rubrics and lessons in full.

## Corrected reasons

- `8ad8f803`: the learner builds the matrix from three measurements; no equations are given.
- `34155562`: the matrix has three rows and four columns, and its nullspace is spanned by two vectors.
- `d02a25f0`: the inverse problem starts from two predictions of the fitted line; the task has no condition at a fifth point.
- `e67f23d0`: the task requires the construction of the matrix; a pass alone does not certify it.

The corrected texts stand in [decisions.json](../recall/decisions.json). They follow the reader's proposals.

## Inputs

| Packet | SHA-256 of the packet |
|---|---|
| 1 | `a30f230cb2f46ebd7cdc4d229972ea6fadc2b81b55f12f1bdb5683f55d4caea1` |
| 2 | `f6bcd048447d6d59f6308f1180a149ea20e80c46dfe725a217536758bae7d6d2` |
| 3 | `2326e52aa87a06ff6dedbce695388a6ca01c1c8c7cbb626fd55e795d84ef0a7d` |
| 4 | `56f6f04687c36672549e551520eb4c51e81d4a057233ae01cefb76945bb9c724` |
| 5 | `13bceebb491304b2a7a00af6e848d3116e292f5a0815c7afc67d14761d37f446` |

The reader's answers follow unedited.

## Packet 1

REASON b8e742fe | holds | Part 1 asks for (1,-4) in the order x, y and for the log entry (0,1,-1), which is a move from z to y, i.e. a reversed pair.
REASON 9e3c9b4b | holds | Part 2 asks for the displacement (2,0,-3)→(-1,4,-1), its reverse, and the start of (5,-2,1) ending at (4,1,0).
REASON a6c64e79 | holds | Part 3 asks for 3p−2q component-wise and for c with second component 3−c=0.
REASON 1cec0d1b | holds | Part 4 asks for p·q and for t in p·(t,1,1)=6, where t is the missing first component.
REASON 52d2d088 | holds | Part 1 uses two lines, part 2 uses three planes with the check of (1,2,1), and part 3 adds the column picture.
REASON 8ad8f803 | wrong | No equations are given. A is reconstructed from the three measurements, e.g. column 1 = (2,0,2) from A(2,0,0)=(4,0,4), and only then written as Ax=b for b=(4,3,10). Corrected: The learner first builds A from measurements and then writes the system for b=(4,3,10) as Ax=b with x=(x,y,z) in fixed order. The first U1 closing task elicits this move between table, matrix and equation form, and every following system uses it.
REASON 8c747481 | holds | The reason is general, and part 3 uses the column picture with the target (6,-1,t) and weights on the columns.
REASON 63f47380 | holds | Part 4 asks for Av with v=(2,1,0) once by row dot products and once as 2·col1+col2, and the card names both rules.
REASON de79c37e | holds | Part 1 asks for multipliers and whole-equation operations, e.g. R2−2R1 and R3−R1, and the card gives m=a_ij/a_jj.
REASON 66baaa16 | holds | The triangular system 2x−y=1, 2y+z=8, z=2 has nonzero diagonal, so back substitution starts with z=2 as the card says.
REASON f6667c63 | holds | In part 2 the last equation becomes 0=s−5, which is redundant for s=5 and contradictory otherwise.
REASON ce200b4c | holds | Part 1 asks for the formats of AB (2×2) and BA (3×3), which the card covers.
REASON ca5fadbe | holds | Part 2 writes column 2 of AB as a combination of the columns of A with the entries (−1,1,4) of column 2 of B, as the card says.
REASON 1e5dd502 | holds | Part 3 splits AB into three column-times-row terms and factors [[10,−5,20],[−4,2,−8]] as (5,−2)ᵀ(2,−1,4).
REASON 2110ccc4 | holds | Part 4 cuts M into 2×2 blocks and uses block multiplication with left-hand blocks, e.g. P·Y+Q=0 for the unknown block.
REASON d78472df | holds | Part 1(a) compares HG with GH (equal only for s=0), and part 1(b) needs reassociation.
REASON abab02f7 | holds | Part 2 asks for x≠0 with Mx=0, e.g. x=(2,−1,1) at t=5, and for why M then has no inverse.
REASON ea1467ac | holds | Part 3 starts from [M I] with t=6 and asks for M⁻¹ by Gauss–Jordan.
REASON 03fb084e | holds | Part 1 asks for E21, E31 and E32 and for row 2 of E21A as a combination of the rows of A.
REASON 57b00a02 | holds | Part 2 asks for (BC)⁻¹=C⁻¹B⁻¹ by multiplication and for C⁻¹=(BC)⁻¹B from the given 2×2 matrices.
REASON 825f9aad | holds | Part 3 asks for A=LU and A=LDU1 and for solving Lc=b, Ux=c with b=(−3,8,−2) without re-eliminating A.
REASON d9919c53 | holds | Part 4 uses the cost ≈n³/3 for elimination and ≈n² per right-hand side, and the card states the pair-counting convention.
REASON f3abbc29 | holds | Part 1(a) is the homogeneous plane x+4y−2z=0 and part 1(b) is the translated plane x+4y−2z=6, which fails at 0.
REASON 5ea8daa5 | holds | Part 2(a) asks for the intersection line of P and Q, spanned by (1,−4,−7), and part 2(b) for two vectors whose sum leaves the union.
REASON cc4d650f | holds | Part 3(c) asks for a 3×2 matrix B with C(B)=P, where P is x+2y−z=0, and part 3(a) asks for the space R^m of C(A).
REASON 4e5fa1fa | holds | A has columns (3,1,2) and (1,2,−1), which give b₃=b₁−b₂, and part 1 asks for both directions.
REASON 34155562 | wrong | B is a 3×4 matrix, not two rows by three columns. N(B) is two-dimensional (R1−2R2 and R3−R2 are opposite rows, so the rank is 2), spanned by two vectors in R⁴, not a line. Corrected: The card retrieves all solutions of Ax=0 and the n-component input space. The second paper separately asks for the whole nullspace of a 3×4 matrix, spanned by two vectors in R⁴, and for a general closure proof for every real matrix.
REASON a3faa9ea | holds | Elimination gives rows (0,2,2,−4) and (0,0,0,q+4), so column 3 is skipped and the last pivot in column 4 exists exactly when q≠−4.
REASON 6cd0f3be | holds | With x3=1, x4=0 and with x3=0, x4=1 the pivot equations give (5,−1,1,0) and (−6,2,0,1).
REASON 4e361263 | holds | Part 3 reduces to R, reads N from F, and rebuilds R̃=[[1,−3,0,4],[0,0,1,−5]] with pivot columns 1 and 3.
REASON 0340b3b5 | holds | Part 1 gives the condition 2b₁−3b₂−b₃=0 and the line (1,−1,0)+c(−3,−1,1), and part 2 with G, z and u asks for all solutions and for the vectors v=u+2z and w.
REASON 51a51fa2 | holds | Part 3 covers a 5×3 matrix of rank 3, a 2×4 matrix of rank 2 with two free variables, and a 4×4 matrix of rank 4, which is invertible.

LESSON f6667c63 | holds | German and English agree. I checked x+y=1, 2x+2y=t (columns both (1,2), solutions (1,0) and (0,1) at t=2) and x−2y=3, 3x−6y=t (second minus three times the first gives 0=t−9, points (3,0) and (5,1) both give 3·(1,3)=(3,9)). The profile cases also check: u+2v=4, 3u+6v=t gives 0=t−12 with columns (1,3), (2,6), and 3y=α, 2x−y=β has pivots 2 and 3 after the swap with x=(β+α/3)/2.
LESSON 099771da | holds | German and English agree. For A=(1,−4)ᵀ(2,3,6): σ₁=√17·7, a=(6,2,−3), b−(28/49)a=(−3,6,−2)/7 has length 1, and Av₂=0. For C: u₁, u₂, n are orthonormal, C=[[3,2],[6,−2],[−6,−1]] has column lengths 9 and 3, and Cᵀn=0. For T=abᵀ: σ=3√5, and v₂=(0,1,1)/√2 and v₃=(4,−1,1)/√18 are orthogonal to each other and to b. For F: FᵀF=diag(9,9,0), and 3u₁v₁ᵀ+3u₂v₂ᵀ sends (0,1,1) to (0,0,3). The repeated-σ rule (UσQ)(σI)(VσQ)ᵀ=UσσIVσᵀ is correct.

## Packet 2

REASON 0d15a74e | holds | The task asks for a free-variable relation at the exceptional k=-3 (det[u1 u2 u3]=3k+9) and a trivial-kernel argument for all other k.
REASON d0f11a75 | holds | Part 2 asks for a vector outside P to show that (u1,u2) fails to span R^3, for a w with (u1,u2,w) a basis, and for the four vectors u1,u2,w,u1+w, which span but are dependent.
REASON 5f240566 | holds | Part 3 asks for a basis of P certified by dim P=2, for why three vectors in P are dependent, and for why two vectors cannot span V in R^5 and four cannot be independent.
REASON 69f6c0a5 | holds | B has columns c2=-c1, c3=2c1 and c4=(3,1,2), so the pivot columns are 1 and 4, and the task asks for an independent, spanning pair of original columns after drive 1 is removed, such as columns 4 and 2 or 3.
REASON 4913d74a | holds | Part 1 asks for the special solutions (-2,1,1,0) and (1,-3,0,1), their independence and spanning, a second basis, and (c,d,2,-1)=2·(-2,1,1,0)-(1,-3,0,1)=(-5,5,2,-1).
REASON eea0eb22 | holds | Part 2 asks for the ambient spaces, the 5×8 matrix with nullity 4 (rank 4), and part 5 asks for a 3×4 construction and the refused 4×3 matrix (2+2≠3).
REASON 9b60e5d2 | holds | Part 3 asks for R=[1 0 2 -1; 0 1 -1 3; 0 0 0 0], row 2 of A=(2,1,3,1)=2·r1+1·r2 read at the pivot columns, and the membership test of (2,t,5,-5), which gives t=-1.
REASON 8ceef420 | holds | Part 4 asks for the complete E from [A I], the left-null vector (2,-1,1) next to the zero row, both implications of the consistency condition, and the multiple (6,-3,3).
REASON cec1a2a8 | holds | W (trace zero) needs adapted basis directions such as [1 0;0 -1], and part 4 asks for an extension of that basis to a basis of M.
REASON 8e60e66d | holds | Part 2 uses the formula twice: S∩W (dimension 2) giving S+W=M (3+3-2=4), and D∩W (dimension 1) giving 2+3-1=4.
REASON 42c9307e | holds | K has rank 1 only for t=-12, where K=(1,-3)^T·(2,-1,4), and the task asks for the factors and the derived spaces.
REASON 4980bdc0 | holds | With x5=0 the differences on edges 1, 2, 4, 5 give x2=1, x1=-2, x3=1, x4=5, so the task requires head-minus-tail differences to recover actual potentials (b3=1, b6=-5).
REASON 872326b4 | holds | The two cycle currents (1,-1,-1,0,0,0) and (0,0,0,1,-1,-1) span all balanced currents, and the task builds α·c1+β·c2 and pins it with y1=2, y5=-1.
REASON 079e5e62 | holds | The task asks for a chosen spanning tree and the extension to 8 nodes with ℓ=4, giving 11 edges, 5 new edges, 3 of them tree edges and 2 giving new cycles.
REASON 00a19968 | holds | The columns (3,1,-1) and (9,t,-3) are dependent exactly for t=3, and the task asks for the ‖Ax‖² argument and the rank of AA^T at t=0.
REASON f650ceda | holds | Projecting b=(3,1,1,2) onto a=(4,-1,0,2) gives x̂=15/21 with a four-coordinate p and e, a test of a^T e=0, and rank P=1.
REASON 9fe43b35 | holds | The columns (1,2,0,1) and (0,1,1,1) overlap, e is checked against both, it lies in N(A^T), and b+5·(1,2,0,1) is a shift by 5 times column 1.
REASON 96f30cd1 | holds | Part 4 asks for a derived projector for A=[2 0;1 2;0 1] and its action on C(A) and on the normal direction.
REASON 228639dc | holds | The task asks for a minimality proof for arbitrary x and for the family of least-squares solutions after appending the dependent column (3,1,3,-1)=col1+col2.
REASON d02a25f0 | wrong | The task has no fifth-point condition. After the fit for (1,2),(3,5),(4,5),(8,6), the second part gives only the times 0,1,3,5 and the predictions 2 at t=2 and 0 at t=4, and asks for all measurement vectors. Corrected reason: Paper 1 asks for fitted heights and checks on the actual residual against the two columns, followed by an inverse problem that reconstructs all measurement vectors from two predictions of the fitted line at t=2 and t=4.
REASON e4dd5d90 | holds | The 3×3 matrix Q has orthonormal columns (1,4,8)/9 and (8,-4,1)/9, with two completions ±(4,7,-4)/9, and the task solves Qx=(2,2,1) by Q^T.
REASON d7420c0d | holds | The task normalizes the shifted-time and ones columns, projects b=(2,1,4,5) using q1^T b and q2^T b, and asks for the first column of P.
REASON 00c5180c | holds | The task asks for B=b-A=(1,-1,1,0), then C=c-2A-B=(-1,0,1,1), orthogonality checks, and the breakdown at s=5.
REASON 7c59107d | holds | The task asks for the numerical entries of R, the triangular system R x̂=Q^T d solved by back substitution, and the residual vector.
REASON e4f0e97e | holds | A+W has rows 2r1, r2+w, 2r3, so det(A+W)=4·(det A+det W)=4, which needs scaling of the shared rows and linearity in the split row.
REASON 7ace2a94 | holds | Part 2 asks for two triangularizations of M, one with a swap and one with only row replacements, and the same det M from both.
REASON 1a7cb3ab | holds | The task uses det(A^T B^2), the real obstruction S^2=B because det B=-2<0, and orthogonal Q with det ±1.
REASON 07bc2b79 | holds | N has four non-identically-zero Leibniz terms, giving det N=(5·1-2·4)(3x-1)=-3(3x-1), so the signed polynomial vanishes at x=1/3 although its individual terms do not.

LESSON 42c9307e | holds | I checked both languages and they agree. The 1×4 example has special solutions (-2,1,0,0), (1,0,1,0), (-3,0,0,1), and the 3×3 example factors as (1,-2,4)^T(3,-1,2). The 4×3 example is c[1,-3,0]+d[0,0,1] with c2=-3c1, giving columns c, -3c, d. B=u[0 1 -1] with u=(2,3) forces k=-3, so Bx=u(x2-x3) and 2y1+3y2=0. In the profile, case 1 has c4-2u=(0,h+6,0), so rank one holds exactly for h=-6, with kernels x2-3x3+2x4=0 and 2y1-3y2+y3=0. Case 2 has c3=c1+c4, c2=2c1, and H=p(1,2,1,0)+q(0,0,1,1). The atomicity reason is justified, since the kernel conditions come from the two factors and the closing task scores the sum of two rank-one terms for G separately, and the representation profile with two demonstrations fits.

## Packet 3

REASON dbad4786 | holds | Part 1 asks for det K(s) = -4s - 2 by expanding along column 2 of K (entries s and 1 with cofactors -4 and -2), then a check at s = 0 along row 2 (1·2 + 2·(-2) = -2).
REASON 549c406b | holds | Part 2 asks for all nine cofactors of A and A^-1, the (1,1) and (2,3) entries of AZ (det A and a matrix with two equal rows), and the (1,2) entry of A_t^-1 = -(2t-1)/(t+7) with t ≠ -7.
REASON 7436cd38 | holds | Part 3 asks for x_3 = (7-2c)/5 and x_1 = (2c-2)/5 from replacement determinants with det G_c = -5, so both coordinates are needed. The task asks for the inverse entry as a cofactor quotient before the proof and excludes no method there, so the cofactor-formula proof is allowed.
REASON 1e83de1e | holds | The triangle edges (3,2) and (2,-1) give det -7. Moving the vertex to (4,y) gives |1-2y|/2 = 4, so y = -3.5 or 4.5. The spat has volume 7, the second edge (14,7,4) = 4·(3,2,1) + (2,-1,0) is a shear (volume 7), and the first edge (-9,-6,-3) = -3·(3,2,1) is a scaling (volume 21).
REASON 30cb20ef | holds | M x = (x1+3x2+x3)(2,1,-2) has eigenvalue 3 on (2,1,-2) and a two-dimensional kernel x1+3x2+x3 = 0, so zero is an eigenvalue, as the card's N(A) statement describes.
REASON cfbf5cb9 | holds | For B_-2 the task asks for det(B-λI) = -(1+λ)(λ+3)(λ-2) and the eigenpairs, for det(B_-2-5I) = -144 ≠ 0, and for the k with eigenvalue 4 (k = 8/3).
REASON 28654f60 | holds | The task asks for a third eigenvalue 2 of C from trace 6, the entry b = -1 of [[7,3],[3,b]] from trace and determinant, and a general 3×3 trace proof counting nonreal roots, while the card only states the multiplicity-counting convention.
REASON c2fc0019 | holds | B_-2 + 4I has the eigenvalues 3, 1, 6 on the old eigenvectors, and the task then asks for F, G with spectrum {1,2} and F+G having an eigenvalue outside {2,3,4}, plus a second pair, which the card does not supply.
REASON db28d589 | holds | R has cos = 5/13 and sin = 12/13 and so no real eigenvector. M_t has a double eigenvalue 4 at t = -1, with kernel of M_-1 - 4I spanned by (1,-3), so the geometric multiplicity is 1 against an algebraic multiplicity of 2; the task also asks for example matrices.
REASON c5edbcd4 | holds | For A = [[-3,-2],[15,8]] (eigenvalues 2 and 3, vectors (2,-5) and (1,-3)) the task asks for S and Λ, a check without S^-1, a second S by swapping or scaling, and the matrix with eigenvalue 1 on (6,1) and 3 on (4,1).
REASON c2835cd9 | holds | The task asks for A^k = SΛ^kS^-1 for the given A with eigenvalues 2 and 3, the entry (1,2) of A^5, and (cA)^k → 0 exactly for |c| < 1/3; at c = 1/3 the 3-mode stays and the 2-mode dies.
REASON c4be0896 | holds | The task asks for u_k = (y_{k+1}, y_k), the coefficients 2/3 and 1/3 in y_k = (2/3)·3^k + (1/3)·(-6)^k, y_10, and y_1 = 3 to cancel the dominant negative mode -6.
REASON 8a01847e | holds | P projects onto a plane in R^4, so the eigenvalues 1 and 0 each occur twice with trace 2. M = aP + bI is invertible for b ≠ 0 and a+b ≠ 0, and M is orthogonal for (a,b) = (2,-1) or (-2,1), with det 2P - I = (-1)^{4-k}.
REASON b0ec5a72 | holds | Part 2 asks for D_n = 4D_{n-1} - 3D_{n-2} with eigenvalues 1 and 3, E_n with A_c = [[4,-c],[1,0]] and growth factor 5 only at c = -5 (leading weight 25/6 ≠ 0), and U_n with the corner x, giving U_n = ((3x-3)/2)·3^{n-1} + (3-x)/2 and boundedness only at x = 1.
REASON 04845c0d | holds | B = b - a = (2,-1,6) with |B| = √41, det(G^T G) = 205, and z = ±6 from 5 + z² = 41. C = (-12,6,5)/41 gives volume √5·√41·√(5/41) = 5 = |det K|.
REASON afffbbf4 | holds | f_s(0) = -3-s, f_s'(0) = 9-3s, and for s = 1 the pair (C,λ) = (-4, -3/2), so the task needs the derivative of C e^{λt}, the sign of λ and the recovery of C and λ.
REASON c8f5b75c | holds | The start (4,1) = 3·(3,1) - (5,2) gives the weights 3 and -1 for the eigenvalues -1 and -2. At k = -2/3 the start (10,5) gives 2·(6,1) + (-1)·(2,-3), so the limit is (12,2), and the lines (c,2) need c = 6 or 5.
REASON 4e903d7a | holds | e^{At} = e^{-t}[[6,-15],[2,-5]] + e^{-2t}[[-5,15],[-2,6]] has four entries to derive and is evaluated at e^t = 2; the task also asks for e^{At}v = e^{-2t}v and the inverse e^{-At}.
REASON 350ff224 | holds | y'' + y' - 30y = 0 gives the matrix [[-1,30],[1,0]] on (y',y) and the roots 5 and -6, and y(0) = 1, y'(0) = -17 fix the weights -1 and 2, so y = -e^{5t} + 2e^{-6t}.
REASON 570b3dce | holds | Every column of M sums to 1, so M-I is singular, and the right fixed vector (7,13,9) of M attains the bound |λ| = 1.
REASON f9aa65c8 | holds | The balance h·a = b·f gives h = 1200f/(a+f), the multiplier is (1-a-f)^k from the start (300,900), and the two wishes give f = 2a with m² = 1/25, so (a,f) = (4/15, 8/15) or (2/5, 4/5).
REASON afbf9b2c | holds | The task asks for a general 2×2 reality and double-root argument, k = 4 and the third direction (12,-7,-4) for C, and two orthogonal vectors in the plane 3x-y+3z = 0 for D (for example (1,0,-1) and (1,6,1)).
REASON 68878913 | holds | S = [[5,10],[10,26]] has eigenvalues 1 and 30 on (5,-2) and (2,5), so P1 = (1/29)[[25,-10],[-10,4]] and P2 = (1/29)[[4,10],[10,25]], with S^-1 = P1 + P2/30, and the task also asks for the operator with 6 on (1,5) and -20 on (5,-1).
REASON 4603a52f | holds | The pivots of T are 1, -3, 5 and those of T-2I are -1, 3, -3, giving one eigenvalue above 2 and one in (0,2); no pivot is zero, so neither 0 nor 2 is an eigenvalue.
REASON 567c2eec | holds | K_2 has pivots 1, 6, 11/6, so x^T K x = (x1+3x2)² + 6(x2+x3/6)² + (11/6)x3². At c = 1/6 the eigenvector is (-3,1,-6), and N has det -10 with negative value at (-4,1).
REASON 0f09b12e | holds | B_k has dependent columns only at k = 6, with kernel (5,-2), and C has kernel (7,-2), so the sum is positive definite. A shift by cI works for c > 0, and the task also asks for M^-1 - cI with the bound c < 1/9.
REASON 3a806116 | holds | E has eigenvalues 4 and 30 on (5,-1) and (1,5), so the semiaxes are 1/2 and 1/√30, and the endpoint (5,-1)/(2√26) satisfies 5x²+10xy+29y² = 1. The task also asks for the level 4, F from the axes 1/3 and 1/2, and the circle case.

LESSON c5edbcd4 | holds | The German and English texts agree. With A = [[6,1],[-12,-1]], A(1,-3) = (3,-9) = 3(1,-3) and A(1,-4) = (2,-8) = 2(1,-4); det S = -1 gives S^-1 = [[4,1],[-3,-1]]. The swapped product S·diag(2,3)·S^-1 = [[-1,-1],[12,6]] has trace 5 and det 6, and for [[2,0,3],[0,2,-3],[0,0,-1]] the kernel of M-2I is z = 0 and M+I gives (-1,1,1). In the evidence profile, S = [(1,1,1),(1,-1,0),(0,0,1)] gives γ = z-(x+y)/2 and rows (-1,0,0), (0,-1,0), (-3/2,-3/2,2); C(2,-3) = (2,-3) and C(1,0) = (4,0) force D = diag(1,4); and C(3,-3) = (6,-3) is not proportional to (3,-3). The atomicity reason and the evidence profile fit.

## Packet 4

REASON f68f1b8d | holds | P and R both have the distinct eigenvalues 5 and 6 (P has trace 11 and det 30, R has trace 11 and det 30), so the matching-of-ordered-eigenbases construction applies, and the T1/T2/C_c decisions use trace and determinant.
REASON 9e355811 | holds | G = [[2,-1],[25,-8]] has trace -6 and det 9, so a double eigenvalue -3 with G+3I of rank 1. G is therefore defective, and its chain M_G is a 2×2 Jordan chain construction.
REASON dc750adf | holds | The task asks how the signs of the vector pairs fit for A (σ = 11, 6) and S (eigenvalues 20, -9), and the matrix G is built with u1 = G(0,1)/5 in direction (5,12), which matches choosing u_i = Av_i/σ_i.
REASON 099771da | holds | R (2×3, rank 1) and C (3×2, rank 2, left nullspace the line through (8,9,12)) both require complete factors with the extra columns taken from the orthogonal complements. The reduced outer-product form is also required.
REASON 9d5cda6e | holds | T1 and T4 need a general linearity proof, T2 (xy), T3 (y, x+1) and T5 (det) need numerical counterexamples, and T is derived on all inputs from T(1,4) and T(1,5). T4 and T5 use transpose and determinant on 2×2 matrices.
REASON c867d5d7 | holds | G(X) = Xu is represented on E11, E12, E21, E22 with output basis z1 = (1,1), z2 = (3,4), and H is compared in the basis w1, w2 by two routes for H(x), x = (5,2).
REASON f462f7d5 | holds | Part 1 uses the orthogonal basis w1..w4 (all pairwise dot products are 0) with a closest-vector check in the kept plane, and part 2 uses the non-orthogonal basis f1, f2, f3 with coefficients 5, 2, 6, a cross term and a closest vector in the plane.
REASON ba4e43fb | holds | C = (4,4,-7)ᵀ(6,-7,6) has rank 1, and the task asks for prediction p, residual e ⟂ C(C), all least-squares solutions and the unique minimum-norm x⁺. L and R are also derived for A (3×2) and B (2×3).
REASON 136d1ba1 | holds | h = (√3+i)/2 = e^{2πi/12} is a primitive 12th root of unity, and z⁶ = -64 is a different equation that needs a family argument and a check of a solution such as √3+i.
REASON 382c60b6 | holds | The second columns of V (d = -6+3i from (6-3i)·2 + 2d = 0) and of W (lower entry -3-6i from (6-3i)·2i + 2e = 0) are completed by an orthogonality equation. Wx = (7,7i) is then solved with the two rows of the inverse.
REASON e67f23d0 | holds | Part 3 requires general proofs of a real aᴴKa with real eigenvalues and of orthogonality for K and for the skew-Hermitian B, and it separately asks for a constructed G with eigenvalues 8 and -6.
REASON 70d01dae | holds | The task asks for an upper triangular witness, e.g. [[15,16],[0,-15]] with σ = 25 and 9, and a family with opposite-sign eigenvalues (λ, -225/λ) covering 9 ≤ |λ| ≤ 25. The condition U = V for S+μI (eigenvalues 9 and -25) gives μ ≥ 25.
REASON d2e4d5bd | holds | For M = -I-2P on the invariant plane, the eigenvalues are -2∓i (trace -4, det 5). The task asks for the ranges c > 0 and |c| < 1/√5, the case c = 0 and the boundary |c| = 1/√5, and the long run of P in the Fourier basis f_ℓ.
REASON ae0c2615 | holds | For R x = (Nx,0), the task builds the matched singular bases from (a), and b = (4,-8,3) has a perpendicular component (0,0,3) that is discarded, followed by a prediction Rx₀ and a residual.

LESSON 9e355811 | holds | Both languages agree and the mathematics is correct. For A = [[9,-16],[1,1]] (trace 10, det 25) with N = [[4,-16],[1,-4]], x₂ = (1,1) and x₁ = (-12,-3), AM = [[-60,-7],[-15,2]] = MJ₂(5). K+I = uvᵀ with u = (1,1,-1), v = (2,3,5), vᵀu = 0, so (K+I)² = 0, rank 1, char poly -(λ+1)³, blocks 2+1. For C with S = [[2,1],[1,1]] (det 1), SJ₂(4) = [[8,6],[4,5]] and C = [[2,4],[-1,6]], with Cx₁ = (8,4) and Cx₂ = (6,5) = 4x₂+x₁. The kernel nullities min(j,k) give 2,3 for blocks 2,1 and 1,2,3 for one 3-block. The atomicity reason and the evidence profile fit: L = [[4,-1],[4,0]] has N² = 0 and w₁ = (-1,-2) with det -1, and N(t)² has the single entry t(t-1), so the nullities 2,3 occur exactly for t = 0 or 1.

## Packet 5

REASON 136d1ba1 | holds | Part 1 asks for all six solutions of z^6 = -64 with proof of completeness, while the cards cover only division and modulus (z/w, |z|) and the solutions of z^n = 1 with w = e^{2πi/n}.
REASON 382c60b6 | holds | In part 2, V = (1/7)[[6+3i, 2],[2, d]] has a given first column, and the orthogonality condition 2(6−3i) + 2d = 0 fixes the second column (d = −6+3i). V^{-1} = V^H is then derived and both components of s are computed from V^H(7, 7i), which goes beyond the card's definitions.
REASON e67f23d0 | wrong | The claim that the construction is "optional" is no longer true: part 3 explicitly requires a Hermitian 2×2 matrix G with eigenvalues 8 and −6 and eigenvector (1, 3+2i), written as UΛU^H with its entries. Corrected reason: The card derives reality and orthogonality and states the existence of an orthonormal eigenbasis as a theorem used without proof. The paper requires both proofs for the concrete K (with p, q, r fixed by K^H = K) and, separately, the construction of G = UΛU^H, so a pass cannot certify that required construction or a proof of eigenbasis existence.
