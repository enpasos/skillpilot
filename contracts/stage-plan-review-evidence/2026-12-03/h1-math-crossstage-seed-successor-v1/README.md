# H1 – Hessen Mathematics CrossStage seed/learning successor

This named record follows the sealed 2026-11-16 backend-current-seed-fixtures-v1
record, which remains unchanged. It concerns exactly four duration-specific
Hessian Mathematics CrossStage scopes. All four predecessor seed sets are
independently recomputed from the unchanged catalog and baseline views and then
compared with the old fixture identities. The successor's role precedence,
applicability filter, and transitive atomic prerequisite closure are recomputed
from the generated new views and catalog, not from expected counts or exported
learner results. The closure expands referenced clusters and inherits requires
from every containment parent before following transitive prerequisites.

| Profile | Duration | Seeds before → after | Closed learning before → after |
|---|---|---:|---:|
| GK | G8 | 779 → 780 | 869 → 869 |
| GK | G9 | 793 → 794 | 884 → 884 |
| LK | G8 | 918 → 920 | 929 → 930 |
| LK | G9 | 932 → 934 | 944 → 945 |

All four scopes promote `1ce8af38` (polynomial function/graph) from preparation
to regular; it was already in the prerequisite closure. Both LK scopes gain
`1429363f` (inverse-function assessment), already present in GK. This task is
the only new member of the LK learning closure. No seed or learning atom is
removed. The historical predecessor's learning-basis count describes the
November catalog snapshot, not the H1 baseline, so it is not the closure input.

The JSON uses the exact full UUID deltas accepted in H1. Applying those deltas
to the retained seed identities and asserting exact equality preserves the
existing test semantics. The learning-set digest is SHA-256 of the UTF-8 bytes
of the sorted UUIDs, separated by LF and ending with LF. Both before and after
seed and learning digests are recorded. The catalog and four view input hashes
are explicit. No new content review, learner result, or mastery is claimed.

From repository root:
```sh
DIR=contracts/stage-plan-review-evidence/2026-12-03/h1-math-crossstage-seed-successor-v1
python3 -B "$DIR/recompute-h1-math-crossstage.py" . /tmp/h1-math-seeds.json
cmp "$DIR/seed-fixtures.actual.json" /tmp/h1-math-seeds.json
```
