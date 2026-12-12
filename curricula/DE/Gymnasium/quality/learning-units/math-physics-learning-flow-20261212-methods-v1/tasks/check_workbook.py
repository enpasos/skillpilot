# SPDX-License-Identifier: Apache-2.0
"""Exercise the actual German and English spreadsheet keys without running user formulas."""

import ast
import hashlib
import io
import json
import operator
import re
from pathlib import Path
from decimal import Decimal as D, ROUND_HALF_UP
from fractions import Fraction as F
from openpyxl import Workbook, load_workbook
from openpyxl.formula.translate import Translator

here = Path(__file__).resolve().parent
proof = json.loads((here / "review.actual.json").read_bytes())
catalog = Path("curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json")
(goal,) = [
    item
    for item in json.loads(catalog.read_bytes())["goals"]
    if item["id"] == proof["goalId"]
]
exam = goal["examData"]


def digest(value):
    return hashlib.sha256(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()
    ).hexdigest()


assert digest(exam) == proof["currentExamDataSha256"]
reviewed = {**exam, "reviewNote": proof["previewNote"]}
assert digest(reviewed) == proof["reviewedExamDataSha256"]
payload = (
    json.dumps({**goal, "examData": reviewed}, ensure_ascii=False, indent=2) + "\n"
)
assert hashlib.sha256(payload.encode()).hexdigest() == proof["candidateSha256"]
assert proof["postReviewChanges"] == ["examData.reviewNote"]


def native(f):
    return int(f) if f.denominator == 1 else float(f)


def n5(f):
    return (D(f.numerator) / D(f.denominator)).quantize(
        D("0.00001"), rounding=ROUND_HALF_UP
    )


def recognise(solution):
    chunk = solution.split("**")[2]
    fields = re.findall(r"\x60([0-9., |]+)\x60", chunk)
    base = [[F(v.strip().replace(",", ".")) for v in x.split("|")] for x in fields]
    assert base == [[0, 1, F(1, 2), F(1, 2), 2], [0, 0, 4, F(1, 2), 1]]
    T, X, H, P, V1, V2, X4 = re.findall(r"\x60(=[A-Z0-9+*\-]+)\x60", chunk)
    assert X4 == Translator(X, origin="B3").translate_formula("B4")
    return {
        m: (cells, dict(zip("ABCDE", (T, X, V, H, P))))
        for m, V, cells in zip("AB", (V1, V2), base)
    }


def arithmetic(expr, context):
    def go(node):
        if isinstance(node, ast.Name):
            return context[node.id]
        if isinstance(node, ast.BinOp):
            return {
                ast.Add: operator.add,
                ast.Sub: operator.sub,
                ast.Mult: operator.mul,
            }[type(node.op)](go(node.left), go(node.right))
        if isinstance(node, ast.Constant) and type(node.value) in (int, float):
            return F(str(node.value))
        raise ValueError(ast.dump(node))

    assert re.fullmatch("=[A-Z0-9.+*()-]+", expr)
    return go(ast.parse(expr[1:], mode="eval").body)


def closed(m, s0, v0, h, p, k):
    t = k * h
    if m == "A":
        return [t, s0 + v0 * t + p * h * h * k * (k - 1) / 2, v0 + p * t]
    v = v0 * (1 - h * p) ** k
    return [t, s0 + (v0 - v) / p, v]


def place(sh, m, inputs, forms):
    headers = [
        "t (s)",
        "s (m)",
        "v (m/s)",
        "h (s)",
        "a (m/s²)" if m == "A" else "λ (1/s)",
    ]
    sh.append(headers)
    sh.append([native(val) for val in inputs])
    n = 2 / inputs[3]
    assert n.denominator == 1
    end = int(n) + 2
    for i in range(3, end + 1):
        for c, form in forms.items():
            sh[f"{c}{i}"] = Translator(form, origin=f"{c}3").translate_formula(
                f"{c}{i}"
            )
    return end


def calc(sh, early=False):
    context = {f"{c}2": F(sh[f"{c}2"].value) for c in "ABCDE"}
    rows = [[context[f"{c}2"] for c in "ABC"]]
    for i in range(3, sh.max_row + 1):
        for c in "ACBDE" if early else "ABCDE":
            cell = f"{c}{i}"
            context[cell] = arithmetic(sh[cell].value, context)
        rows.append([context[f"{c}{i}"] for c in "ABC"])
    return rows


def run(m, base, forms, h, p, s0=None, v0=None, early=False, frozen=False):
    inputs = base.copy()
    inputs[3] = F(h)
    inputs[4] = F(p)
    if s0 is not None:
        inputs[1:3] = [F(s0), F(v0)]
    modified = forms.copy()
    if early:
        modified["B"] = "=B2+D2*C3"
    if frozen:
        modified["C"] = "=C2-D2*C2"
    sh = Workbook().active
    end = place(sh, m, inputs, modified)
    data = io.BytesIO()
    sh.parent.save(data)
    data.seek(0)
    sh = load_workbook(data, data_only=False).active
    rows = calc(sh, early)
    control = [closed(m, *inputs[1:], k) for k in range(end - 1)]
    if not early and not frozen:
        assert rows == control
    else:
        assert rows != control
    assert rows[-1][0] == 2
    return dict(
        sheet=m,
        inputs=[native(v) for v in inputs],
        fill="A3:E" + str(end),
        lastRowFormulas=[sh[f"{c}{end}"].value for c in "ABCDE"],
        rows=[[native(v) for v in row] for row in rows],
    )


def check_plot(solution, runs):
    lines = solution.split(chr(96) * 3)[1].replace(",", ".").strip().splitlines()
    assert len(lines) == 12
    for idx, tag in enumerate(["A05", "A025", "B05", "B025"]):
        run = runs[tag]
        mode = tag[0]
        assert lines[idx * 3].split() == [mode, str(run["inputs"][3]), "s"]
        for j in [1, 2]:
            qty, unit, spark, *values = lines[idx * 3 + j].split()
            assert (qty, unit) == [("s", "(m)"), ("v", "(m/s)")][j - 1]
            raw = [F(row[j]) for row in run["rows"]]
            assert [D(v) for v in values] == [n5(v) for v in raw]
            levels = "▁▂▃▄▅▆▇█"
            assert spark == "".join(
                levels[int(7 * v / (6 if mode == "A" else 4) + F(1, 2))] for v in raw
            )


de, en = exam["solutionContent"], exam["solutionContentEn"]
spec = recognise(de)
assert spec == recognise(en)
variants = {
    "A05": ("1/2", 2),
    "A025": ("1/4", 2),
    "Achange": ("1/4", 1),
    "B05": ("1/2", 1),
    "B025": ("1/4", 1),
    "B2": (2, 1),
    "Bchange": ("1/4", "1/2"),
    "Btransfer1": (1, "1/2", 3, 8),
    "Btransfer05": ("1/2", "1/2", 3, 8),
}
runs = {name: run(name[0], *spec[name[0]], *args) for name, args in variants.items()}
for solution in (de, en):
    check_plot(solution, runs)
for rid, expected in {
    "Achange": [2, 3.75, 2.5],
    "Bchange": [2, 5.25113, 1.37444],
    "B2": [2, 8, -4],
    "Btransfer1": [2, 15, 2],
    "Btransfer05": [2, 13.9375, 2.53125],
}.items():
    assert [n5(F(v)) for v in runs[rid]["rows"][-1]] == [D(str(v)) for v in expected]
continuousB = D(4) * D(-2).exp()
assert continuousB.quantize(D("0.00001")) == D("0.54134")
errors = {}
for rid in ["A05", "A025", "B05", "B025"]:
    actual = runs[rid]["rows"][-1][1:]
    reference = (
        [D(6), D("4.5")] if rid.startswith("A") else [4 - continuousB, continuousB]
    )
    errors[rid] = [
        float((D(x) - y).quantize(D("0.00001"))) for x, y in zip(actual, reference)
    ]
assert errors == {
    "A05": [-1, 0],
    "A025": [-0.5, 0],
    "B05": [0.29134, -0.29134],
    "B025": [0.14089, -0.14089],
}
wrong = run("B", *spec["B"], *variants["Btransfer1"], early=True)
assert wrong["rows"][1] == [1, 7, 4] and runs["Btransfer1"]["rows"][1] == [1, 11, 4]
stuck = run("B", *spec["B"], *variants["Bchange"], frozen=True)
assert stuck["rows"] == runs["B025"]["rows"]


def same_formula_mutations(m, settings):
    base, forms = settings
    # Allocate eight steps once. In the first run the learner stops after four.
    # Afterwards, mutate input cells in place and preserve every formula.
    limit = exam["scoring"]["passingPoints"]
    affected = exam["scoring"]["steps"][0 if m == "A" else 3]
    assert "Formeln umschreiben" in affected["description"]
    assert "requires rewriting formulas" in affected["descriptionEn"]
    assert "Die Formeln bleiben gleich." in exam["taskContent"]
    assert "Keep the formulas unchanged." in exam["taskContentEn"]
    result = {}

    def first_row_with_literal(ref, value):
        return {
            k: (f.replace(ref, str(native(value))) if k in "ABC" else f)
            for k, f in forms.items()
        }

    def recalc(rule, ref, initial, alternate):
        inputs = base.copy()
        inputs[3] = F(1, 4)
        sh = Workbook().active
        place(sh, m, inputs, rule)
        sh[ref] = native(initial)
        old = calc(sh)
        original = [[cell.value for cell in row] for row in sh.iter_rows(min_row=3)]
        sh[ref] = native(alternate)
        new = calc(sh)
        assert original == [
            [cell.value for cell in row] for row in sh.iter_rows(min_row=3)
        ]
        return old, new

    for cell, key, alt in [
        ("D2", "step", F(1, 4)),
        ("E2", "parameter", base[4] / 2),
        ("B2", "initialPosition", F(3)),
        ("C2", "initialVelocity", F(8)),
    ]:
        inputs = base.copy()
        inputs[3] = F(1, 4)
        index = "ABCDE".index(cell[0])
        value = base[index]
        prior, post = recalc(forms, cell, value, alt)
        original = inputs.copy()
        original[index] = value
        inputs[index] = alt
        assert prior == [closed(m, *original[1:], k) for k in range(9)]
        assert post == [closed(m, *inputs[1:], k) for k in range(9)]
        assert prior[-1] != post[-1]
        if index < 3:
            result[key] = {
                "changedInput": cell,
                "matched": True,
                "end": [native(x) for x in post[-1]],
            }
            continue
        hardcoded = first_row_with_literal(cell, value)
        manual = first_row_with_literal(cell, alt)
        unchanged, failed = recalc(hardcoded, cell, value, alt)
        _, masked = recalc(manual, cell, value, alt)
        assert unchanged == prior and failed == prior and failed != post
        assert masked == post and manual != hardcoded
        core_ceiling = exam["scoring"]["maxPoints"] - affected["points"]
        assert core_ceiling < limit
        result[key] = dict(
            changedInput=cell,
            initial=native(value),
            alternate=native(alt),
            firstRunCorrect=True,
            formulas=hardcoded,
            rewritten=manual,
            expectedAfterChange=[native(x) for x in post[-1]],
            actualWithLiteral=[native(x) for x in failed[-1]],
            allRowsMatchedAfterManualRewrite=True,
            failsPart=m + "1",
            maximumWithOtherPartsPerfect=core_ceiling,
        )
    return result


counterexamples = {
    m: same_formula_mutations(m, settings) for m, settings in spec.items()
}


assert len(runs) == 9 and sum(len(r["rows"]) for r in runs.values()) == 56
assert [r["points"] for r in exam["scoring"]["steps"]] == [10] * 6
assert (exam["scoring"]["passingPoints"], exam["scoring"]["maxPoints"]) == (51, 60)
print(
    "B10: two language versions, 9 workbooks, 56 states, 8 text plots per language, 4 ineffective input probes."
)
