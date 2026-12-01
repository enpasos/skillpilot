# Source notes for three E.1 goals (slice A1)

Slice A1, 30 November 2026, input for row 1 of the quality cards of U2 and U3 (slice A4). No mapping file changes. Every
quotation is taken from the PDF itself, read with `pdftotext -layout` page by page; the PDF page numbers equal the
printed ones.

**Source.** Hessisches Ministerium für Kultus, Bildung und Chancen: Kerncurriculum gymnasiale Oberstufe Physik,
`curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf`, SHA-256
`46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`, 48 pages. For the source-tracing rule of
27 November 2026 the record of each goal names its witness rows and the proposed state; the decision itself is the
quality card's.

## The rows read

PDF page 30, "E.1 Bewegungen und ihre Beschreibung", under "verbindlich: Themenfelder 1 bis 3":

> freier Fall (experimentelle Datenerhebung, grafische Darstellung, Bestimmung der Gravitationsbeschleunigung,
> Diskussion der Abweichung zum Literaturwert, Formulierung eines mathematischen Modells, Ermittlung des
> Zeit-Ort-Gesetzes)

> Idealisierung – Massepunkt (Vernachlässigung von Rotation und Ausdehnung) – Vernachlässigung der Reibung

PDF page 31, "E.4 Weitere Bewegungen", a field outside the mandatory fields 1 to 3:

> freier Fall mit Luftreibung (Herleitung der Grenzgeschwindigkeit)

PDF page 23, competence area "Erkenntnisgewinnung", "Erkenntnisprozesse und Ergebnisse interpretieren und
reflektieren":

> E7 ◼ berücksichtigen Messunsicherheiten und analysieren die Konsequenzen für die Interpretation des Ergebnisses,

PDF page 26, on the raised level of the Leistungskurs:

> Im Bereich der Erkenntnisgewinnungskompetenz wird auf erhöhtem Anforderungsniveau vermehrt auf einen formalen
> Umgang mit Messunsicherheiten und auf die Reflexion über Vor- und Nachteile oder die Aussagekraft verschiedener
> Mess- und Auswertungsverfahren Wert gelegt.

The source extraction `DE_HE_PHYSIK_SEKII_KC2024.source-extraction.json` and the Hessian mapping hold the Themenfeld
rows; the competence row E7 is in neither (checked by text search on the base). The mapping row of the free-fall
aspect (`he-phys-sekii-e-1-b09-a01-74f473d9`) names `09029573` and `e0004439`; the row "Vernachlässigung der Reibung"
(`he-phys-sekii-e-1-b12-a01-e46c679e`) names `d6dc0e02`.

## `d9a6ea85` · Fall leichter und schwerer Körper vergleichen

- **What the PDF says.** No row names light and heavy bodies, a feather or a vacuum. The free-fall row asks for a
  "mathematisches Modell" of the fall and the "Diskussion der Abweichung zum Literaturwert"; the idealisation rows ask
  for the "Vernachlässigung der Reibung". Comparing a ball and a feather in air and in a vacuum is the observation
  that justifies both: the model without air resistance holds for every compact body and fails where the air brakes
  noticeably. The fall with air friction itself is E.4, not mandatory.
- **Origin.** The goal entered at the E.1 cut of 23 November 2026 (commit `42af44fbc3`, "fall of light and heavy
  bodies"); AGENTS.md §2.4 counts it among the four goals the cut split out of existing ones. The goal texts of
  `09029573` and `d6dc0e02` before the cut do not name the comparison; the brief's reading that its origin is the
  free-fall row is a judgement, and the idealisation row "Vernachlässigung der Reibung" is an equally close witness.
- **Proposed state.** Carried, with the free-fall row (page 30) as witness and the row "Vernachlässigung der Reibung"
  (page 30) as second witness. In Hesse it is a regular target only through these rows; without them it would be a
  preparation of `d6dc0e02`, which requires it. The mapping file is not changed in lane A.

## `8aff7aac` · Messabweichungen und Fehlerarten unterscheiden

- **What the PDF says.** No Themenfeld row of E.1 names measurement deviations or error types. The free-fall row asks
  for the "Diskussion der Abweichung zum Literaturwert", which needs the distinction between random scatter and a
  systematic shift; competence E7 (page 23) asks every learner to take measurement uncertainties into account and
  analyse their consequences for the interpretation of a result.
- **Proposed state.** Preparation of the official target `09029573`, which requires it through `f6b1d812`, as the
  brief says; in addition carried by a cross-cutting row, competence E7. Whether the source-tracing record counts
  competence rows (they are in no extraction today) is for the conversion of Hesse (steps S1 to S5) to decide; until
  then the preparation route stands alone.

## `f6b1d812` · Messunsicherheiten angeben

- **What the PDF says.** Competence E7 (page 23) names "Messunsicherheiten" literally; page 26 asks the Leistungskurs
  for "einen formalen Umgang mit Messunsicherheiten". The free-fall row needs a stated uncertainty to discuss the
  deviation from the literature value.
- **Proposed state.** Preparation of `09029573`, which requires it directly, as the brief says; in addition carried by
  the cross-cutting competence E7, with the raised Leistungskurs demand of page 26 as a note for the LK views. Same
  open question as for `8aff7aac`.

## Difference to the brief

Section 4 of the brief says that `8aff7aac` and `f6b1d812` are preparations; that holds. The brief does not mention
competence E7, a literal witness for `f6b1d812` and a close one for `8aff7aac`, which lies outside the Themenfeld rows
the extraction and the mapping hold.
