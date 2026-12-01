# Source note · `0fee53f2` "Geschwindigkeit beim waagerechten Wurf als Vektor bestimmen" in Hesse

Slice A4, 1 December 2026, author Claude (A4 builder). Input to row 1 (source) of the quality card of U11 (E.3,
`he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49`); no mapping file changes. Every quotation is taken from the PDF
itself, read page by page with PyMuPDF; the PDF page numbers equal the printed ones.

**Goal.** `0fee53f2-1c02-5b12-9b6c-aa9fa462d921`, in the E.3 node of the eight Hessian views since the E.1 cut ("reference
frames and the velocity vector of the throw belong to E.3"; generator list `E1_TO_E3`). Description: "Die lernende Person
kann die Geschwindigkeit beim waagerechten Wurf aus waagerechter und senkrechter Komponente zusammensetzen und Betrag und
Richtung bestimmen, etwa den Auftreffwinkel." `requires`: `89a8cf15` (Waagerechter Wurf analysieren), `68c90ba6`
(Bezugssysteme und Geschwindigkeitsüberlagerung), the Mathematics goal `3b6fa042` (Den Betrag eines ebenen Vektors
bestimmen). Applicable in all 16 Länder; no `sourceRef`.

**Source.** Hessisches Ministerium für Kultus, Bildung und Chancen: Kerncurriculum gymnasiale Oberstufe Physik,
`curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf`, SHA-256
`46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`, 48 pages.

## The rows read

PDF page 31, "E.3 Waagerechter Wurf und Kreisbewegung" (page 30: „verbindlich: Themenfelder 1 bis 3“):

> Bezugssysteme, Superpositionsprinzip

> waagerechter Wurf (Versuch, Darstellung der Flugbahn im x-y-Diagramm als Überlagerung)

PDF page 19, basic concept "Superposition und Komponenten" (page 18: „Die Basiskonzepte liegen allen Themenfeldern zugrunde“):

> Die Überlagerung gleicher physikalischen Größen oder die Zerlegung von physikalischen Größen in Komponenten wird zum
> Beispiel bei der Kräfteaddition, bei der Vektorsumme von Feldstärken, bei der Bewegung von geladenen Teilchen in
> Feldern, beim Induktionsgesetz, bei der Interferenz von Wellen oder bei der Polarisation verwendet.

> Dieses Basiskonzept soll bei der Erarbeitung der Inhalte des Kurshalbjahrs Q1 in besonderem Maße angewendet und
> thematisiert werden.

PDF page 34, "Q1.1 Elektrisches Feld", a later official use of the throw:

> Bewegung geladener Teilchen bei Eintritt senkrecht zur Feldrichtung (quantitativ)

> Vergleich mit waagerechtem Wurf

No row of the KCGO names the velocity of the throw, its components, its magnitude or an angle of impact (text search
over all 48 pages with soft hyphens removed): "Auftreff…" does not occur, and "Vektor" occurs only as "Vektorsumme von
Feldstärken" (page 19) and "Feldstärkevektoren" (page 33, Q1.1), both for fields.

**Mapping.** In `curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json`
(SHA-256 `b3235257903cb6a0d2228ae13e41d5bfe29054f4413329ea883bdcfa8e142417`, status complete) the row "Bezugssysteme,
Superpositionsprinzip" (`he-phys-sekii-e-3-b01-a01-83f52118`) maps "exact" to `68c90ba6`, the row "waagerechter Wurf …"
(`he-phys-sekii-e-3-b02-a01-0dcf1772`) "exact" to `89a8cf15`, and the Q1.1 row "Vergleich mit waagerechtem Wurf"
(`he-phys-sekii-q1-1-b40-a01-4c43cde7`) "partial" to `89a8cf15`. No row maps to `0fee53f2`.

## Origin: not a split text

The brief says that `0fee53f2` was split at the E.1 cut from a goal with a row, so that its witness is the row of its
origin. The history shows something narrower. The goal entered with commit `42af44fbc3` (23 November 2026, "cut E.1
motion goals into measurement, laws, fall and vector goals") as one of four new goals. The text of `89a8cf15` did not
change in that commit; what moved is a prerequisite: before the cut `89a8cf15` required `68c90ba6` (then "… Relativgeschwindigkeiten vektoriell
überlagern …") and `d6dc0e02`, after it `09029573` and `262f807a`, and `0fee53f2` took over the
requirement of `68c90ba6`. So the vector aspect of the throw was carried before the cut by the prerequisite edge from the
throw to the frames goal, and the frames goal maps to the row "Bezugssysteme, Superpositionsprinzip".

The throw row alone would not carry `0fee53f2`: it asks for the trajectory ("Darstellung der Flugbahn im x-y-Diagramm als
Überlagerung"), not the velocity. The superposition row names the principle by which the velocity is composed from its
components, in the same Themenfeld and applied there to the throw.

## Who needs it

- In every catalog, two goals require `0fee53f2` directly: `fbecbd60` "Schiefen Wurf beschreiben" (E.4 row "schiefer
  Wurf", page 31; E.4 is not among the binding Themenfelder 1 to 3) and the task `4ea1b93f` (tagged SekI, in no Hessian
  view). Transitively also the tasks `7f83e25c` and `dd99528a`.
- No Q1 goal requires it. The Q1.1 row "Vergleich mit waagerechtem Wurf" is today carried by `89a8cf15` (partial), not by
  the velocity goal.
- In the eight Hessian views, `fbecbd60` stands in the E.4 node "Weitere Bewegungen (nicht verbindlich)".

## Decision proposed for the quality card

**Carried**, with the two E.3 rows of page 31 as a joint witness: "Bezugssysteme, Superpositionsprinzip" (the principle,
literal) applied to "waagerechter Wurf" (the motion, literal), and the basic concept "Superposition und Komponenten"
(page 19) as cross-cutting support. In Hesse `0fee53f2` is therefore a regular target of U11, not SkillPilot's own goal
and not a candidate for an extension. N16 covers it with 6 BE.

**Difference to the brief.** Section 4 names the throw row as the witness. That row alone names only the trajectory; the
witness is the superposition row together with the throw row. If a reviewer reads the superposition row as fully
carried by `68c90ba6`, the fallback is: `0fee53f2` becomes a preparation of `fbecbd60` (E.4), whose Themenfeld is not
binding, so in the base without E.4 it would have no official target to prepare, and it would move to the same
extension as E.4. This note proposes "carried" because the Themenfeld E.3 binds the superposition principle for the
throw it names next, and the throw's velocity is where that principle acts on a velocity rather than a path. The new
mapping row (`he-phys-sekii-e-3-b01` to `0fee53f2`, partial) is for the source-tracing conversion of Hesse, not for lane A.
