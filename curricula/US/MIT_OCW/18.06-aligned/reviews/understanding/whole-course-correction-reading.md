# Linear Algebra correction reading

## What was read

18 December 2026. Reader: Codex (GPT-6.2 Astra), independent of the building session. I read the prior report first, then checked the named corrections in German and English, the teaching goal and closing task for the inverse block, and the specified unchanged pivot wording. File hashes were computed with `sha256sum`.

| File | SHA-256 |
|---|---|
| `la-befunde/lesungen/f-result.md` | `aecbd44310c925ee8f344eacd602c3cd61223efa896b6b832c2eaaedb779072d` |
| `curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `6fc6c137b82298d7f26d94dc86c22a82ef96fc02ed284ac913b925ba706ccd84` |

## Mathematical findings

**1. `4603a52f`, `77427ccb`, `5f7d61d8` — partly resolved (certain).** All three revised case statements correctly identify the missing pivot, and the German and English agree.

- In `4603a52f`, elimination gives second diagonal entry \(c-b^2/a=\det(A)/a\). When it vanishes, only the pivot \(a\) remains. The other eigenvalue besides zero is the trace \((a^2+b^2)/a\), which has the sign of \(a\).
- In `77427ccb`, elimination gives diagonal entries \(1,\ 15-3^2=6,\ c-1/6\). At \(c=1/6\) the last row vanishes, leaving exactly two pivots.
- In `5f7d61d8`, after the initial row exchange the last diagonal entry is \(-4+5(q-2)/3=(5q-22)/3\). At \(q=22/5\) it vanishes and the first three pivots are \(2,2,3\). The solution and the `elim-backward` scoring step agree on this.

**One contradiction remains in `4603a52f`.** Immediately after correctly explaining the missing pivot, both editions still say that the product of the pivots equals the determinant. Take \(A=\operatorname{diag}(1,0)\), which satisfies the stated assumption \(a\ne0\). Its sole pivot is \(1\), so the pivot product is \(1\), while \(\det A=0\). The same passage also introduces both diagonal entries as pivots before distinguishing the singular case. In both languages, call them *diagonal entries* in the general formula and restrict the pivot-product claim to the case where both pivots exist. The same terminology would clarify the symbolic product requested in `5f7d61d8`.

The unchanged phrase “no pivot … is \(0\)” is compatible with the convention. Every pivot is nonzero by definition. As a reason for excluding eigenvalues, the decisive fact is that **all three pivots exist** for each matrix. Their products are \(2(-2)(7/2)=-14\) for \(A\) and \((-1)(19)(-1/19)=1\) for \(A-3I\). Thus the example correctly excludes both \(0\) and \(3\).

**2. `573e5c23` — resolved (certain).** The description and promise agree in both languages. They ask first which inputs minimize \(\|Ax-b\|\), then which of those inputs minimizes \(\|x\|\). Goal `ba4e43fb` teaches precisely that distinction. Closing task `3781448c` examines both parts in one example. Its matrix is \(C=uv^{\mathsf T}\) with \(u=(4,4,-7)\) and \(v=(6,-7,6)\). For \(d=(5,3,-7)\), the residual \(d-u=(1,-1,0)\) is perpendicular to \(u\), so \(u\) is the closest output. Every input producing it satisfies \(v^{\mathsf T}x=1\). Since \(v^{\mathsf T}v=36+49+36=121\), the unique shortest such input is \(v/121\).

## Wording suggestions

**3. `5e762d18` — resolved (certain).** When the third column is \(k\mathbf c_1\), multiplication gives \(B(k,0,-1)=k\mathbf c_1-\mathbf c_3=0\). Both editions now name the line being compared. Every multiple of \((2,-1,0)\) has third coordinate zero, whereas the new nullspace vector has third coordinate \(-1\), including when \(k=0\).

**4. `f462f7d5` — resolved (certain).** Both editions now say *squared error* in both comparisons. Dropping the fourth coefficient gives \((1/5)^2(1+9+9+1)=4/5=0.8\). When two of the four pixel values \(12,10,9,5\) are kept, the smallest possible squared error comes from dropping \(9\) and \(5\), giving \(81+25=106\).

Result: not confirmed