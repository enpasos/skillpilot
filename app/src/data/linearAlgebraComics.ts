export type ComicLanguage = 'de' | 'en'

export type ComicQaStatus = 'human-approved' | 'gate-v-passed' | 'in-preparation'

export interface ComicLearningPathStep {
  before: string
  current: string
  next: string
}

export interface ComicEdition {
  title: string
  goalTitle: string
  coreIdea: string
  stumblingBlock: string
  learningPath: ComicLearningPathStep
  curriculumAnchor: string
  keywords: readonly string[]
  imagePath: string | null
  oerPdfPath: string | null
  altText: string
  panels: readonly [string, string, string, string]
  openQuestion: string
  qaStatus: ComicQaStatus
}

export interface LinearAlgebraComicEntry {
  order: number
  courseSlug: 'linear-algebra'
  unitSlug: 'u1'
  routeSlug: string
  assetSlug: string
  goalId: string
  shortKey: string
  gymnasiumBridgeGoalIds: readonly string[]
  de: ComicEdition
  en: ComicEdition
}

const IS_PACKAGE_CONSUMER_BUILD =
  typeof import.meta.env !== 'undefined' && import.meta.env.MODE === 'package-consumer'

export const LINEAR_ALGEBRA_LANDSCAPE_ID = IS_PACKAGE_CONSUMER_BUILD
  ? ''
  : '3bdc6a37-9468-50ab-aee4-0a6180db477b'
export const LINEAR_ALGEBRA_U1_UNIT_ID = IS_PACKAGE_CONSUMER_BUILD
  ? ''
  : '7306eed2-7efa-5f27-a91f-af2443aa26ca'

export const LINEAR_ALGEBRA_U1_META = {
  courseSlug: 'linear-algebra' as const,
  unitSlug: 'u1' as const,
  courseTitle: {
    de: 'Lineare Algebra',
    en: 'Linear Algebra',
  },
  unitTitle: {
    de: 'Einheit U1 · Lineare Gleichungssysteme: Geometrie und Elimination',
    en: 'Unit U1 · Systems of Linear Equations: Geometry and Elimination',
  },
  subtitle: {
    de: 'Einseitige 4-Panel-Ideencomics entlang der Verständnisziele – online lesbar und als kostenlose DIN-A4-OER-Unterrichtsblätter (PDF, CC BY 4.0) mit Lehrplan-Einordnung herunterladbar.',
    en: 'Single-page 4-panel idea comics aligned with each understanding goal—readable online and downloadable as free DIN-A4 OER classroom handouts (PDF, CC BY 4.0) with curriculum anchoring.',
  },
}

const REPOSITORY_LINEAR_ALGEBRA_U1_COMICS: readonly LinearAlgebraComicEntry[] = [
  {
    order: 1,
    courseSlug: 'linear-algebra',
    unitSlug: 'u1',
    routeSlug: 'row-picture',
    assetSlug: 'u1-01-row-picture',
    goalId: '52d2d088-ed2e-5908-9864-e257918a6c49',
    shortKey: 'linear-algebra-u1-row-picture',
    gymnasiumBridgeGoalIds: [
      'e42c208d-9555-43cc-92f5-5bb4c0688726',
      '27cfa1b3-be6f-5f81-b9a2-ae3bad9c14b6',
    ],
    de: {
      title: 'Das Zeilenbild: Wo sich Bedingungen treffen',
      goalTitle: 'Das Zeilenbild eines linearen Gleichungssystems deuten',
      coreIdea:
        'Jede einzelne Gleichung schränkt die möglichen Punkte in der (x, y)-Ebene auf eine Gerade ein (bzw. bei drei Unbekannten auf eine Ebene im Raum). Eine Lösung des gesamten Systems muss alle Zeilenbedingungen gleichzeitig erfüllen – sie liegt genau im gemeinsamen Schnittpunkt.',
      stumblingBlock:
        '„Wenn schon eine einzige Gleichung unendlich viele Punkte erlaubt – wie legt ein Gleichungssystem dann genau eine Lösung fest?“',
      learningPath: {
        before: 'Vektorkomponenten lesen (U0)',
        current: 'U1-01 · Das Zeilenbild',
        next: 'Das Spaltenbild (U1-03)',
      },
      curriculumAnchor:
        'Gymnasium Sek I (Jgst. 8, alle 16 Bundesländer: LGS mit 2 Variablen & Geradenschnitt) · Sek II Analytische Geometrie (Ebenenschnitt im Raum) · Hochschule MINT (Lineare Algebra Kap. 1 / MIT 18.06)',
      keywords: [
        'Lineare Gleichungssysteme',
        'Zeilenbild',
        'Geradenschnitt',
        'Ebenenschnitt',
        'Sek I Klasse 8',
        'Sek II Analytische Geometrie',
        'Lineare Algebra',
        'OER Arbeitsblatt Mathematik',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-01-row-picture.de.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-01-row-picture.de.oer.pdf',
      altText:
        'Vier-Panel-Lerncomic zum Zeilenbild: Jede Gleichung schränkt die Punkte der (x, y)-Ebene auf eine Gerade ein; die fallenden Geraden x + y = 3 und x + 2y = 5 schneiden sich eindeutig im Punkt (1, 2).',
      panels: [
        'Panel 1 – Eine Zeile allein: Zu x + y = 3 passen unendlich viele Punkte wie (0, 3), (1, 2) und (3, 0) – eine ganze fallende Gerade.',
        'Panel 2 – Mias Denkanstoß: Wenn eine Zeile unendlich viele Punkte zulässt, wie entsteht EINE Lösung? Pilot erklärt: Jede Zeile schränkt weiter ein; die Lösung muss auf beiden Geraden zugleich liegen.',
        'Panel 3 – Gemeinsamer Schnittpunkt in der (x, y)-Ebene: Gerade x + y = 3 (durch (0, 3), (1, 2), (3, 0)) und die flacher fallende Gerade x + 2y = 5 (durch (0, 2,5), (1, 2), (3, 1), (5, 0)) treffen sich genau in (1, 2). Probe: 1 + 2 = 3 und 1 + 2·2 = 5.',
        'Panel 4 – Ausblick in 3D: Bei drei Unbekannten (x, y, z) beschreibt jede Zeile eine Ebene im Raum, die sich zu dritt in einem Punkt schneiden können.',
      ],
      openQuestion:
        'Was passiert im Zeilenbild mit den zwei Geraden, wenn die zweite Gleichung stattdessen 2x + 2y = 6 lautet?',
      qaStatus: 'gate-v-passed',
    },
    en: {
      title: 'The Row Picture: Where Equations Meet',
      goalTitle: 'Interpret the row picture of a system of linear equations',
      coreIdea:
        'Each individual equation restricts the admissible points in the (x, y) plane to a line (or to a plane in 3D when there are three unknowns). A solution to the full system must satisfy every row constraint at once—sitting right at their common intersection.',
      stumblingBlock:
        '“If a single equation already allows infinitely many points, how does a system pin down just one solution?”',
      learningPath: {
        before: 'Vector components (U0)',
        current: 'U1-01 · The Row Picture',
        next: 'The Column Picture (U1-03)',
      },
      curriculumAnchor:
        'Secondary Algebra (2×2 linear systems & intersecting lines) · Upper Secondary Analytic Geometry (intersecting planes in 3D) · University STEM (Linear Algebra / MIT 18.06 Unit 1)',
      keywords: [
        'systems of linear equations',
        'row picture',
        'intersecting lines',
        'planes in 3D',
        'linear algebra handout',
        'MIT 18.06',
        'OER math worksheet',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-01-row-picture.en.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-01-row-picture.en.oer.pdf',
      altText:
        'Four-panel learning comic on the row picture: each equation restricts (x, y) to a line, and the downward-sloping lines x + y = 3 and x + 2y = 5 meet at the single common solution (1, 2).',
      panels: [
        'Panel 1 – One row alone: Taken by itself, x + y = 3 fits infinitely many points such as (0, 3), (1, 2), and (3, 0)—an entire downward-sloping line.',
        'Panel 2 – Mia’s question: How can two infinite lines pin down ONE answer? Pilot replies: each row adds a constraint, so the solution must lie on both lines simultaneously.',
        'Panel 3 – Common intersection in the (x, y) plane: Line x + y = 3 (from (0, 3) through (1, 2) to (3, 0)) and shallower line x + 2y = 5 (from (0, 2.5) through (1, 2) and (3, 1) to (5, 0)) intersect uniquely at (1, 2). Substitution check: 1 + 2 = 3 and 1 + 2·2 = 5.',
        'Panel 4 – 3D outlook: With three unknowns (x, y, z), each nonzero row describes a plane in 3D space.',
      ],
      openQuestion:
        'What happens to our two lines in the row picture if the second equation is 2x + 2y = 6 instead?',
      qaStatus: 'gate-v-passed',
    },
  },
  {
    order: 2,
    courseSlug: 'linear-algebra',
    unitSlug: 'u1',
    routeSlug: 'matrix-form',
    assetSlug: 'u1-02-matrix-form',
    goalId: '8ad8f803-29f0-5f85-a0c0-6edcfa9d9ba3',
    shortKey: 'linear-algebra-u1-matrix-form',
    gymnasiumBridgeGoalIds: [
      'b5062446-332f-4a67-aaf7-3bfa3e5aded9',
      '27cfa1b3-be6f-5f81-b9a2-ae3bad9c14b6',
    ],
    de: {
      title: 'Matrixform A · x = b: Feste Plätze für jede Variable',
      goalTitle: 'Ein Gleichungssystem kompakt als A · x = b schreiben',
      coreIdea:
        'Die Matrixform A · x = b trennt die Koeffizientenmatrix A sauber vom Spaltenvektor der Unbekannten x und der rechten Seite b. Jede Zeile von A gehört zu einer Gleichung, jede Spalte fest zu einer Variablen in gewählter Reihenfolge – fehlt eine Variable, hält eine 0 ihren Platz.',
      stumblingBlock:
        '„In 4x + 3z = 5 taucht gar kein y auf – rutscht die 3 in Zeile 1 von A dann einfach auf den zweiten Platz?“',
      learningPath: {
        before: 'Vektorkomponenten lesen (U0)',
        current: 'U1-02 · Matrixform A · x = b',
        next: 'Spaltenbild, Matrix · Vektor & Elimination',
      },
      curriculumAnchor:
        'Gymnasium Sek II (Koeffizientenmatrix beim Gauß-Verfahren & Matrizen als Darstellungsform, u. a. KCGO Hessen Q2, NRW, NI) · Hochschule MINT (Lineare Algebra Kap. 1 / MIT 18.06)',
      keywords: [
        'Matrixform',
        'Koeffizientenmatrix',
        'A mal x gleich b',
        'fehlende Variable Null',
        'Gauß-Verfahren',
        'Sek II Oberstufe Mathematik',
        'OER Unterrichtsmaterial',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-02-matrix-form.de.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-02-matrix-form.de.oer.pdf',
      altText:
        'Vier-Panel-Lerncomic zur Matrixform A · x = b: Feste Spaltenplätze für x, y, z und die Null als Platzhalter für das fehlende y in 4x + 3z = 5.',
      panels: [
        'Panel 1 – Das System: Festgelegte Reihenfolge x, y, z für Gl. 1: 4x + 3z = 5 und Gl. 2: 2x − 1y + 1z = 1.',
        'Panel 2 – Mias Denkanstoß: Fehlt y in 4x + 3z = 5, rutscht die 3 nach links? Nein – jede Spalte gehört fest einer Variablen!',
        'Panel 3 – Das Übersichtsschema (2×3 mal 3×1 gleich 2×1): Matrix A hat Zeile 1 = [4, 0, 3] (mit 0 für das fehlende y) und Zeile 2 = [2, −1, 1], multipliziert mit Spaltenvektor x = (x, y, z) zum Zielvektor b = (5, 1).',
        'Panel 4 – Merkregel: Zeilen in A sind Gleichungen, Spalten in A die festen Plätze der Unbekannten.',
      ],
      openQuestion:
        'Wie ändern sich die Spalten von A, wenn wir die Reihenfolge im Vektor x zu (z, y, x) umdrehen?',
      qaStatus: 'gate-v-passed',
    },
    en: {
      title: 'Matrix Form A · x = b: A Fixed Slot for Every Unknown',
      goalTitle: 'Write a linear system compactly in matrix form A · x = b',
      coreIdea:
        'Matrix form A · x = b separates the coefficient matrix A from the column vector of unknowns x and right-hand side b. Rows of A correspond to equations and columns permanently correspond to variables in fixed order—an absent variable always receives a 0 placeholder.',
      stumblingBlock:
        '“There is no y in 4x + 3z = 5! Does the 3 slide left into the second slot of row 1?”',
      learningPath: {
        before: 'Vector components (U0)',
        current: 'U1-02 · Matrix Form A · x = b',
        next: 'Column Picture, Matrix-Vector Product & Elimination',
      },
      curriculumAnchor:
        'Upper Secondary Mathematics (coefficient matrices in Gaussian elimination & matrix representations) · University STEM (Linear Algebra / MIT 18.06 Unit 1)',
      keywords: [
        'matrix form Ax=b',
        'coefficient matrix',
        'zero placeholder',
        'systems of linear equations',
        'linear algebra handout',
        'OER math worksheet',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-02-matrix-form.en.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-02-matrix-form.en.oer.pdf',
      altText:
        'Four-panel learning comic on matrix form A · x = b: fixed variable columns x, y, z and holding the absent y slot with 0 in 4x + 3z = 5.',
      panels: [
        'Panel 1 – The system: Fixed variable order x, y, z for Eq. 1: 4x + 3z = 5 and Eq. 2: 2x − 1y + 1z = 1.',
        'Panel 2 – Mia’s question: Since y is missing in 4x + 3z = 5, does 3 slide into slot two? Never—each column belongs permanently to one variable!',
        'Panel 3 – Encoding A · x = b (2×3 times 3×1 equals 2×1): Matrix A has Row 1 = [4, 0, 3] (0 holding y’s slot) and Row 2 = [2, −1, 1], times column vector x = (x, y, z) equals column vector b = (5, 1).',
        'Panel 4 – Takeaway: Rows of A match equations; columns of A match unknowns.',
      ],
      openQuestion:
        'How would matrix A change if we reversed the variable order in x to (z, y, x)?',
      qaStatus: 'gate-v-passed',
    },
  },
  {
    order: 3,
    courseSlug: 'linear-algebra',
    unitSlug: 'u1',
    routeSlug: 'column-picture',
    assetSlug: 'u1-03-column-picture',
    goalId: '8c747481-401b-5a5d-aaf7-735e7749a2ec',
    shortKey: 'linear-algebra-u1-column-picture',
    gymnasiumBridgeGoalIds: ['72dfc164-455d-4b63-85f0-96e803c9a1d5'],
    de: {
      title: 'Das Spaltenbild: Zwei Ebenen, ein Gleichungssystem',
      goalTitle: 'Das Spaltenbild als Linearkombination der Spalten deuten',
      coreIdea:
        'Zeilenbild und Spaltenbild leben nicht auf denselben Koordinatenachsen, sondern in zwei getrennten Ebenen: Links in der Unbekannten-Ebene (x, y) wählen wir die Gewichte (1, 2); rechts in der Ergebnis-Ebene (b₁, b₂) kombinieren diese Gewichte die Spaltenvektoren 1·(1, 1) + 2·(1, 2) zum Zielvektor b = (3, 5).',
      stumblingBlock:
        '„Moment mal! Im Zeilenbild ist (x, y) = (1, 2). Woher kommt jetzt (3, 5) – x ist doch 1 und nicht 3! Sind das etwa zwei verschiedene Ebenen?!“',
      learningPath: {
        before: 'Zeilenbild & Matrixform A · x = b',
        current: 'U1-03 · Das Spaltenbild',
        next: 'Lösbarkeitsfälle & Spaltenraum',
      },
      curriculumAnchor:
        'Gymnasium Sek II Analytische Geometrie (alle 16 Bundesländer: Linearkombinationen von Vektoren bilden & geometrisch deuten) · Hochschule MINT (Lineare Algebra / Strang Kap. 1–2)',
      keywords: [
        'Spaltenbild',
        'Zeilenbild vs Spaltenbild',
        'Linearkombination von Vektoren',
        'zwei Ebenen Gleichungssystem',
        'Analytische Geometrie Oberstufe',
        'Lineare Algebra',
        'OER Arbeitsblatt Mathematik',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-03-column-picture.de.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-03-column-picture.de.oer.pdf',
      altText:
        'Vier-Panel-Lerncomic zum Spaltenbild: Stellt die Unbekannten-Ebene (x, y) mit der Gewichtewahl (1, 2) der getrennten Ergebnis-Ebene (b₁, b₂) gegenüber, in der 1·(1, 1) + 2·(1, 2) exakt das Ziel b = (3, 5) trifft.',
      panels: [
        'Panel 1 – Senkrecht nach Spalten lesen: In Gl. 1 (1·x + 1·y = 3) und Gl. 2 (1·x + 2·y = 5) gewichtet x die erste Spalte (1, 1) und y die zweite Spalte (1, 2); rechts wartet das Ziel b = (3, 5).',
        'Panel 2 – Mias Aha-Frage: Im Zeilenbild schneiden sich die Geraden bei (x, y) = (1, 2). Woher kommt (3, 5)? Es ist kein Basiswechsel, sondern es sind zwei getrennte Ebenen!',
        'Panel 3 – Beide Ebenen nebeneinander: Links die Unbekannten-Ebene (x, y) mit unserer Wahl (1, 2). Rechts die Ergebnis-Ebene (b₁ für Gl. 1, b₂ für Gl. 2): Vom Ursprung (0, 0) führt 1·(1, 1) nach (1, 1) und 2·(1, 2) über (2, 3) exakt ins Ziel b = (3, 5).',
        'Panel 4 – Der Dimensions-Beweis: Käme eine 3. Gleichung für dieselben Unbekannten x, y hinzu, bliebe die (x, y)-Ebene links 2D – während die Ergebnisvektoren rechts 3D würden!',
      ],
      openQuestion:
        'Was passiert rechts in der Ergebnis-Ebene, wenn beide Spaltenpfeile auf derselben Geraden liegen?',
      qaStatus: 'human-approved',
    },
    en: {
      title: 'The Column Picture: Two Planes, One System',
      goalTitle: 'Interpret the column picture as a linear combination of columns',
      coreIdea:
        'The row picture and column picture live in two separate planes rather than being a basis change in one plane: on the left in the Unknowns Plane (x, y) we choose the weights (1, 2); on the right in the Results Plane (b₁, b₂) those weights combine the column arrows 1·(1, 1) + 2·(1, 2) tip-to-tail to hit target b = (3, 5).',
      stumblingBlock:
        '“Wait a second! In the row picture, (x, y) = (1, 2). Where did (3, 5) come from—x is 1, not 3! Are those two completely different planes?!”',
      learningPath: {
        before: 'Row Picture & Matrix Form A · x = b',
        current: 'U1-03 · The Column Picture',
        next: 'Solution Cases & Column Space',
      },
      curriculumAnchor:
        'Upper Secondary Analytic Geometry (linear combinations of vectors) · University STEM (Linear Algebra / MIT 18.06 Unit 1 & Column Space bridge)',
      keywords: [
        'column picture',
        'row picture vs column picture',
        'linear combination of columns',
        'two planes linear system',
        'Gilbert Strang 18.06',
        'OER linear algebra handout',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-03-column-picture.en.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-03-column-picture.en.oer.pdf',
      altText:
        'Four-panel learning comic on the column picture: contrasts the Unknowns Plane (x, y) holding weight choice (1, 2) with the separate Results Plane (b₁, b₂) where 1·(1, 1) + 2·(1, 2) reaches target b = (3, 5).',
      panels: [
        'Panel 1 – Reading vertically by columns: In Eq. 1 (1·x + 1·y = 3) and Eq. 2 (1·x + 2·y = 5), x weights column (1, 1), y weights column (1, 2), and target b = (3, 5) waits on the right.',
        'Panel 2 – Mia’s stumbling block: In the row picture, the two downward-sloping lines meet at (x, y) = (1, 2). Where did (3, 5) come from? Pilot confirms: two separate planes!',
        'Panel 3 – Side-by-side resolution: Left card shows the Unknowns Plane (x, y) with point (1, 2). Right card shows the Results Plane (b₁ for Eq. 1, b₂ for Eq. 2), where 1·(1, 1) to (1, 1) plus two chained arrows (1, 2) via (2, 3) land right on b = (3, 5).',
        'Panel 4 – Dimension clincher: Adding a 3rd equation in the same two unknowns keeps (x, y) 2D on the left while making every column arrow and b 3D on the right.',
      ],
      openQuestion:
        'What happens on the right in the Results Plane if both column arrows lie along the exact same line?',
      qaStatus: 'gate-v-passed',
    },
  },
  {
    order: 4,
    courseSlug: 'linear-algebra',
    unitSlug: 'u1',
    routeSlug: 'matrix-vector-product',
    assetSlug: 'u1-04-matrix-vector-product',
    goalId: '63f47380-7d68-5310-b020-5a8a8f708d13',
    shortKey: 'linear-algebra-u1-matrix-vector-product',
    gymnasiumBridgeGoalIds: [
      '6f09c97e-779b-500b-8092-3fb9696aa5bb',
      '72dfc164-455d-4b63-85f0-96e803c9a1d5',
    ],
    de: {
      title: 'Matrix mal Vektor: Spaltenregel und Zeilenregel',
      goalTitle: 'Eine Matrix über Spaltenregel und Zeilenregel mit einem Vektor multiplizieren',
      coreIdea:
        'Das Matrix-Vektor-Produkt A · v lässt sich entweder senkrecht als gewichtete Summe der Spalten von A (Spaltenregel) oder waagerecht über die Skalarprodukte der Zeilen von A mit v (Zeilenregel) berechnen – beide Wege gruppieren exakt dieselben Einzelprodukte.',
      stumblingBlock:
        '„Einmal rechne ich senkrecht mit ganzen Spaltenvektoren, einmal waagerecht Zeile mal Vektor – wieso liefert das garantiert immer dasselbe?!“',
      learningPath: {
        before: 'Matrixform, Linearkombination & Skalarprodukt',
        current: 'U1-04 · Matrix mal Vektor',
        next: 'Matrizenmultiplikation (U2)',
      },
      curriculumAnchor:
        'Gymnasium Sek II (Matrix-Vektor-Produkte bei Übergangsprozessen & Abbildungsmatrizen, u. a. Hessen Q2, NRW, NI, BY/BW) · Hochschule MINT (Lineare Algebra Kap. 1 / MIT 18.06)',
      keywords: [
        'Matrix mal Vektor',
        'Matrix-Vektor-Produkt',
        'Spaltenregel',
        'Zeilenregel Skalarprodukt',
        'Matrizenrechnung Oberstufe',
        'Lineare Algebra',
        'OER Arbeitsblatt Mathematik',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-04-matrix-vector-product.de.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-04-matrix-vector-product.de.oer.pdf',
      altText:
        'Vier-Panel-Lerncomic zum Matrix-Vektor-Produkt A · v für A = [[3, 1], [2, 4]] und v = (1, −1): Spaltenregel und Zeilenregel addieren identische Bausteine zu (2, −2).',
      panels: [
        'Panel 1 – Zwei Werkzeuge für A · v: Matrix A = [[3, 1], [2, 4]] mal Spaltenvektor v = (1, −1).',
        'Panel 2 – Mias Denkanstoß: Warum führen senkrechtes Spalten-Gewichten und waagerechtes Zeilen-Skalarprodukt immer zum selben Ergebnis?',
        'Panel 3 – Direkter Vergleich nebeneinander: Spaltenregel 1·(3, 2) + (−1)·(1, 4) und Zeilenregel (3·1 + 1·(−1), 2·1 + 4·(−1)) berechnen beide oben 3 − 1 = 2 und unten 2 − 4 = −2.',
        'Panel 4 – Format-Check (m × n): Bei n Spalten braucht v genau n Gewichte; bei m Zeilen liefert A · v genau m Einträge.',
      ],
      openQuestion:
        'Welchen einfachen Vektor v wählst du, wenn A · v exakt die zweite Spalte von A herauspicken soll?',
      qaStatus: 'gate-v-passed',
    },
    en: {
      title: 'Matrix Times Vector: Column Rule and Row Rule',
      goalTitle: 'Multiply a matrix by a vector via both the column rule and the row rule',
      coreIdea:
        'The matrix-vector product A · v can be computed either vertically as a linear combination of the columns of A (column rule) or horizontally via dot products of the rows of A with v (row rule)—both simply group the exact same pairwise products.',
      stumblingBlock:
        '“One rule works vertically with whole columns, the other horizontally row by row—why must they always agree?!”',
      learningPath: {
        before: 'Matrix Form, Linear Combination & Dot Product',
        current: 'U1-04 · Matrix Times Vector',
        next: 'Matrix Multiplication (U2)',
      },
      curriculumAnchor:
        'Upper Secondary Matrices & Linear Models (matrix-vector products in transformations & Markov models) · University STEM (Linear Algebra / MIT 18.06 Unit 1)',
      keywords: [
        'matrix vector multiplication',
        'column rule vs row rule',
        'dot product',
        'linear combination of columns',
        'OER linear algebra handout',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-04-matrix-vector-product.en.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-04-matrix-vector-product.en.oer.pdf',
      altText:
        'Four-panel learning comic on A · v for A = [[3, 1], [2, 4]] and v = (1, −1): column rule and row rule sum identical terms to (2, −2).',
      panels: [
        'Panel 1 – Two tools for A · v: 2×2 matrix A = [[3, 1], [2, 4]] times column vector v = (1, −1).',
        'Panel 2 – Mia’s question: Why do vertical column weighting and horizontal row dot products always agree?',
        'Panel 3 – Side-by-side comparison: Column rule 1·(3, 2) + (−1)·(1, 4) and row rule (3·1 + 1·(−1), 2·1 + 4·(−1)) both compute 3 − 1 = 2 on top and 2 − 4 = −2 on the bottom.',
        'Panel 4 – Entry counts (m × n): With n columns, v needs n weights; with m rows, A · v has m entries.',
      ],
      openQuestion:
        'Which simple vector v makes A · v pick out just the 2nd column of A?',
      qaStatus: 'gate-v-passed',
    },
  },
  {
    order: 5,
    courseSlug: 'linear-algebra',
    unitSlug: 'u1',
    routeSlug: 'elimination',
    assetSlug: 'u1-05-elimination',
    goalId: 'de79c37e-0a8c-5035-9c66-6e8a74de795c',
    shortKey: 'linear-algebra-u1-elimination',
    gymnasiumBridgeGoalIds: ['27cfa1b3-be6f-5f81-b9a2-ae3bad9c14b6'],
    de: {
      title: 'Elimination: Schritt für Schritt zur Dreiecksgestalt',
      goalTitle: 'Ein Gleichungssystem durch Elimination auf obere Dreiecksgestalt bringen',
      coreIdea:
        'Die Elimination zieht Vielfache einer Pivotzeile von darunterliegenden Zeilen ab, um unter jedem Pivot Nullen zu erzeugen. Weil die gesamte erweiterte Zeile samt rechter Seite umgeformt wird, bleibt die Lösungsmenge unverändert.',
      stumblingBlock:
        '„Wenn wir Zeile 2 umbauen, steht dort doch eine ganz neue Gleichung – ändert das nicht die Lösung?!“',
      learningPath: {
        before: 'Matrixform A · x = b (U1-02)',
        current: 'U1-05 · Elimination',
        next: 'Rückwärtseinsetzen & Lösbarkeitsfälle',
      },
      curriculumAnchor:
        'Gymnasium Sek II Analytische Geometrie (alle 16 Bundesländer: Gauß-Verfahren / Stufenform zur systematischen Lösung linearer Gleichungssysteme) · Hochschule MINT (Lineare Algebra Kap. 2 / MIT 18.06)',
      keywords: [
        'Gauß-Verfahren',
        'Elimination',
        'obere Dreiecksgestalt',
        'Stufenform',
        'erweiterte Matrix',
        'Pivot Multiplikator',
        'Oberstufe Mathematik Analytische Geometrie',
        'OER Arbeitsblatt',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-05-elimination.de.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-05-elimination.de.oer.pdf',
      altText:
        'Vier-Panel-Lerncomic zur Elimination an der erweiterten Matrix [3, 4 | 15; 6, 9 | 33] mit Pivot 3 und Multiplikator 2 zur oberen Dreiecksgestalt [3, 4 | 15; 0, 1 | 3].',
      panels: [
        'Panel 1 – Erweiterte Matrix & Pivot: Für 3x + 4y = 15 und 6x + 9y = 33 steht oben links das erste Pivot 3.',
        'Panel 2 – Mias Denkanstoß: Verändert der Umbau von Zeile 2 nicht die Lösung? Nein – solange die rechte Seite mitwandert, erfüllen dieselben (x, y) beide Systeme!',
        'Panel 3 – Multiplikator = 6 / 3 = 2: Zeile 2 − 2 · Zeile 1 formt [6, 9 | 33] zu [0, 1 | 3] um (6 − 2·3 = 0, 9 − 2·4 = 1, 33 − 2·15 = 3 → y = 3).',
        'Panel 4 – Obere Dreiecksgestalt erreicht: Unter der Diagonale steht 0, auf der Diagonale warten die Pivots 3 und 1.',
      ],
      openQuestion:
        'Welcher Handgriff hilft, wenn auf dem aktuellen Pivot-Platz eine 0 steht, weiter unten in derselben Spalte aber eine Zahl ungleich null wartet?',
      qaStatus: 'gate-v-passed',
    },
    en: {
      title: 'Elimination: Step by Step to Triangular Form',
      goalTitle: 'Reduce a linear system to upper triangular form by elimination',
      coreIdea:
        'Elimination subtracts multiples of a pivot row from rows below it to create zeros under every pivot. Because the operation updates the entire augmented row including the right-hand side, the solution set stays completely unchanged.',
      stumblingBlock:
        '“Changing Row 2 creates a brand-new equation—doesn’t that change the solution?!”',
      learningPath: {
        before: 'Matrix Form A · x = b (U1-02)',
        current: 'U1-05 · Elimination',
        next: 'Back Substitution & Solution Cases',
      },
      curriculumAnchor:
        'Upper Secondary Mathematics (Gaussian elimination & row echelon form) · University STEM (Linear Algebra / MIT 18.06 Unit 1)',
      keywords: [
        'Gaussian elimination',
        'upper triangular form',
        'augmented matrix',
        'pivot and multiplier',
        'row operations',
        'OER linear algebra worksheet',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-05-elimination.en.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-05-elimination.en.oer.pdf',
      altText:
        'Four-panel learning comic on elimination for augmented matrix [3, 4 | 15; 6, 9 | 33] using pivot 3 and multiplier 2 to reach [3, 4 | 15; 0, 1 | 3].',
      panels: [
        'Panel 1 – Augmented matrix & pivot: For 3x + 4y = 15 and 6x + 9y = 33, the top-left entry 3 is Pivot 1.',
        'Panel 2 – Mia’s question: Doesn’t replacing Row 2 alter the answer? No—when the right-hand side travels along, the exact same pairs (x, y) satisfy the system!',
        'Panel 3 – Multiplier = 6 / 3 = 2: Row 2 − 2 · Row 1 transforms [6, 9 | 33] into [0, 1 | 3] (6 − 2·3 = 0, 9 − 2·4 = 1, 33 − 2·15 = 3 → y = 3).',
        'Panel 4 – Upper triangular form: Zero sits below the diagonal, and pivots 3 and 1 sit on the diagonal.',
      ],
      openQuestion:
        'What simple move rescues elimination if a 0 sits in the pivot slot while a nonzero entry waits below it?',
      qaStatus: 'gate-v-passed',
    },
  },
  {
    order: 6,
    courseSlug: 'linear-algebra',
    unitSlug: 'u1',
    routeSlug: 'back-substitution',
    assetSlug: 'u1-06-back-substitution',
    goalId: '66baaa16-632c-5e19-8132-e56b5fa087bc',
    shortKey: 'linear-algebra-u1-back-substitution',
    gymnasiumBridgeGoalIds: ['27cfa1b3-be6f-5f81-b9a2-ae3bad9c14b6'],
    de: {
      title: 'Rückwärtseinsetzen: Die Treppe von unten nach oben',
      goalTitle: 'Ein gestaffeltes Gleichungssystem durch Rückwärtseinsetzen lösen',
      coreIdea:
        'In oberer Dreiecksgestalt steht in der untersten Gleichung nur noch eine einzige Unbekannte allein. Beim Rückwärtseinsetzen kehrt man die Leserichtung um: unten starten, den gefundenen Wert eine Stufe höher einsetzen und bis nach oben durchklettern.',
      stumblingBlock:
        '„Wenn ich wie gewohnt oben bei x + y = 5 anfange, fehlen mir doch beide Zahlen – wo fange ich denn an?!“',
      learningPath: {
        before: 'Elimination zur Dreiecksgestalt (U1-05)',
        current: 'U1-06 · Rückwärtseinsetzen',
        next: 'Lösungen klassifizieren (U1-07)',
      },
      curriculumAnchor:
        'Gymnasium Sek II Analytische Geometrie (alle 16 Bundesländer: Auflösen der Stufen-/Dreiecksform im Gauß-Verfahren) · Hochschule MINT (Lineare Algebra Kap. 2 / MIT 18.06)',
      keywords: [
        'Rückwärtseinsetzen',
        'Gauß-Verfahren Stufenform',
        'Dreiecksgestalt auflösen',
        'Lineare Gleichungssysteme 3 Variablen',
        'Oberstufe Mathematik',
        'OER Arbeitsblatt',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-06-back-substitution.de.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-06-back-substitution.de.oer.pdf',
      altText:
        'Vier-Panel-Lerncomic zum Rückwärtseinsetzen: Die Dreieckstreppe 2z = 6, y − z = 1, x + y = 5 wird von unten nach oben zu (x, y, z) = (1, 4, 3) aufgelöst.',
      panels: [
        'Panel 1 – Die Dreieckstreppe: x + y = 5, darunter y − z = 1, ganz unten 2z = 6.',
        'Panel 2 – Mias Denkanstoß: Oben bei x + y = 5 stecken zwei Unbekannte! Pilot rät: Dreh die Richtung um und starte ganz unten!',
        'Panel 3 – Von unten nach oben klettern: Unten liefert 2z = 6 sofort z = 3 → in der Mitte wird y − 3 = 1 zu y = 4 → ganz oben wird x + 4 = 5 zu x = 1. Lösung: (1, 4, 3).',
        'Panel 4 – Dominokette: Jede gelöste Stufe schaltet die Gleichung direkt darüber eindeutig frei.',
      ],
      openQuestion:
        'Warum klappt dieses eindeutige Auflösen auf jeder Stufe nur, wenn auf der Diagonale nirgends eine 0 steht?',
      qaStatus: 'gate-v-passed',
    },
    en: {
      title: 'Back Substitution: Climbing the Triangle Bottom-Up',
      goalTitle: 'Solve an upper triangular system by back substitution',
      coreIdea:
        'In upper triangular form, the bottom equation contains just one unknown standing alone. Back substitution reverses our reading habit: solve the bottom rung first, substitute upward into the next row, and climb to the top.',
      stumblingBlock:
        '“If I start at the top with x + y = 5, both x and y are unknown! Where am I supposed to start?!”',
      learningPath: {
        before: 'Elimination to Triangular Form (U1-05)',
        current: 'U1-06 · Back Substitution',
        next: 'Classifying Solutions (U1-07)',
      },
      curriculumAnchor:
        'Upper Secondary Mathematics (solving row-echelon / triangular 3×3 systems) · University STEM (Linear Algebra / MIT 18.06 Unit 1)',
      keywords: [
        'back substitution',
        'upper triangular system',
        'Gaussian elimination',
        '3x3 linear system',
        'OER linear algebra handout',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-06-back-substitution.en.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-06-back-substitution.en.oer.pdf',
      altText:
        'Four-panel learning comic on back substitution: climbing the staircase 2z = 6, y − z = 1, x + y = 5 bottom-up to (x, y, z) = (1, 4, 3).',
      panels: [
        'Panel 1 – Upper triangular staircase: Row 1 is x + y = 5, Row 2 is y − z = 1, Row 3 is 2z = 6.',
        'Panel 2 – Mia’s question: Starting at Row 1 leaves two unknowns! Pilot replies: reverse direction and start at the bottom!',
        'Panel 3 – Climbing bottom-up: Bottom row 2z = 6 gives z = 3 → middle row y − 3 = 1 gives y = 4 → top row x + 4 = 5 gives x = 1. Solution: (1, 4, 3).',
        'Panel 4 – Domino chain: Each solved unknown unlocks the equation immediately above it.',
      ],
      openQuestion:
        'Why does isolating each unknown step by step require every diagonal entry to be nonzero?',
      qaStatus: 'gate-v-passed',
    },
  },
  {
    order: 7,
    courseSlug: 'linear-algebra',
    unitSlug: 'u1',
    routeSlug: 'singular-cases',
    assetSlug: 'u1-07-singular-cases',
    goalId: 'f6667c63-035d-559c-a1d4-d9232a79e8bd',
    shortKey: 'linear-algebra-u1-singular-cases',
    gymnasiumBridgeGoalIds: [
      'e42c208d-9555-43cc-92f5-5bb4c0688726',
      '27cfa1b3-be6f-5f81-b9a2-ae3bad9c14b6',
    ],
    de: {
      title: 'Eine, keine oder unendlich viele Lösungen?',
      goalTitle: 'Die Lösungen eines linearen Gleichungssystems klassifizieren',
      coreIdea:
        'Hat jede Variablenspalte ein Pivot, gibt es genau eine Lösung. Fehlt ein Pivot (singulärer Fall), entscheidet allein die rechte Seite b: Liegt b außerhalb der linearen Hülle der Spalten, entsteht ein Widerspruch (keine Lösung); liegt b auf der Hülle, bleiben freie Variablen (unendlich viele Lösungen).',
      stumblingBlock:
        '„Bei der Elimination steht links plötzlich 0! Heißt ein fehlendes Pivot jetzt automatisch ‚gar keine Lösung‘ oder ‚unendlich viele‘?!“',
      learningPath: {
        before: 'Spaltenbild, Elimination & Rückwärtseinsetzen',
        current: 'U1-07 · Lösbarkeitsfälle',
        next: 'Invertierbarkeit (U2) & Spaltenraum (U4)',
      },
      curriculumAnchor:
        'Gymnasium Sek I (Jgst. 8: Lösungsvielfalt bei 2 Geraden) & Sek II (alle 16 Bundesländer: Eindeutigkeit, Widerspruch vs. freie Parameter im Gauß-Verfahren) · Hochschule MINT (Singuläre Matrizen & lineare Hülle)',
      keywords: [
        'Lösbarkeit linearer Gleichungssysteme',
        'keine Lösung unendlich viele Lösungen',
        'singuläre Matrix',
        'lineare Hülle Spaltenbild',
        'Gauß-Verfahren Widerspruch',
        'Sek I Sek II Mathematik',
        'OER Arbeitsblatt',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-07-singular-cases.de.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-07-singular-cases.de.oer.pdf',
      altText:
        'Vier-Panel-Lerncomic zu singulären Gleichungssystemen an x + y = 1 und 2x + 2y = t: Vergleich zwischen t = 3 (b außerhalb der Spalten-Geraden, keine Lösung) und t = 2 (b auf der Spalten-Geraden, unendlich viele Lösungen).',
      panels: [
        'Panel 1 – Singuläre Elimination: Bei x + y = 1 und 2x + 2y = t sind beide Spalten gleich (1, 2); Zeile 2 − 2·Zeile 1 ergibt 0 = t − 2 (2. Pivot fehlt).',
        'Panel 2 – Mias Denkanstoß: Bedeutet links 0 nun keine Lösung oder unendlich viele? Pilot zeigt: Zielvektor b = (1, t) entscheidet!',
        'Panel 3 – Zwei Fälle im Spaltenbild: Alle Mischungen von (1, 2) bleiben auf einer Geraden durch (0, 0). Für t = 3 liegt b = (1, 3) neben der Geraden (0 = 1, keine Lösung); für t = 2 liegt b = (1, 2) direkt auf der Geraden (0 = 0, unendlich viele Lösungen).',
        'Panel 4 – Alle 3 Fälle vereint: Volle Pivots → 1 Lösung; fehlendes Pivot → 0 Lösungen (b außerhalb) oder unendlich viele (b in der linearen Hülle).',
      ],
      openQuestion:
        'Wann kann ein 2×2-System wirklich jedes beliebige Ziel b in der gesamten Ebene erreichen?',
      qaStatus: 'gate-v-passed',
    },
    en: {
      title: 'One, None, or Infinitely Many Solutions?',
      goalTitle: 'Classify when a linear system has one, no, or infinitely many solutions',
      coreIdea:
        'A full set of pivots yields one unique solution. When a pivot is missing (singular matrix), the right-hand side b decides everything: if b lies outside the span of the columns, elimination hits a contradiction (no solution); if b lies inside the span, free variables give infinitely many solutions.',
      stumblingBlock:
        '“The left side collapsed to 0! Does a missing pivot mean NO solution, or INFINITELY MANY?!”',
      learningPath: {
        before: 'Column Picture, Elimination & Back Substitution',
        current: 'U1-07 · Solution Cases',
        next: 'Invertibility (U2) & Column Space (U4)',
      },
      curriculumAnchor:
        'Secondary & Upper Secondary Algebra/Geometry (parallel vs. coincident lines/planes & free variables) · University STEM (Singular Systems & Span / MIT 18.06 Unit 1)',
      keywords: [
        'singular matrix',
        'no solution vs infinitely many solutions',
        'column span',
        'missing pivot',
        'consistent linear system',
        'OER linear algebra handout',
        'CC BY 4.0',
      ],
      imagePath: '/comics/linear-algebra/u1/u1-07-singular-cases.en.png',
      oerPdfPath: '/comics/linear-algebra/u1/u1-07-singular-cases.en.oer.pdf',
      altText:
        'Four-panel learning comic on singular systems for x + y = 1 and 2x + 2y = t: comparing t = 3 (b off the column span line, no solution) with t = 2 (b on the column span line, infinitely many solutions).',
      panels: [
        'Panel 1 – Singular elimination: In x + y = 1 and 2x + 2y = t, both columns equal (1, 2); Row 2 − 2·Row 1 leaves 0 = t − 2 (missing 2nd pivot).',
        'Panel 2 – Mia’s question: Does 0 on the left mean zero solutions or infinitely many? Pilot answers: target b = (1, t) decides!',
        'Panel 3 – Side-by-side in the column picture: Every combination of (1, 2) stays on one line through (0, 0). For t = 3, b = (1, 3) sits off that line (0 = 1, no solution); for t = 2, b = (1, 2) sits right on the line (0 = 0, infinitely many solutions).',
        'Panel 4 – All 3 cases unified: Full pivots → 1 solution; missing pivot → 0 solutions (b off span) or infinitely many (b on span).',
      ],
      openQuestion:
        'When can a 2×2 system reach every target vector b in the entire plane?',
      qaStatus: 'gate-v-passed',
    },
  },
]

export const LINEAR_ALGEBRA_U1_COMICS: readonly LinearAlgebraComicEntry[] =
  IS_PACKAGE_CONSUMER_BUILD ? [] : REPOSITORY_LINEAR_ALGEBRA_U1_COMICS

export const findLinearAlgebraComic = (
  courseSlug: string | undefined,
  unitSlug: string | undefined,
  routeSlug: string | undefined,
): LinearAlgebraComicEntry | undefined => {
  if (courseSlug !== 'linear-algebra' || unitSlug !== 'u1' || !routeSlug) {
    return undefined
  }
  const normalized = routeSlug.trim().toLowerCase()
  return LINEAR_ALGEBRA_U1_COMICS.find(
    (entry) => entry.routeSlug === normalized || entry.assetSlug === normalized,
  )
}

export const findLinearAlgebraComicByGoalId = (
  goalId: string | undefined,
): LinearAlgebraComicEntry | undefined => {
  if (!goalId) return undefined
  const normalized = goalId.includes(':') ? goalId.split(':', 2)[1] : goalId
  return LINEAR_ALGEBRA_U1_COMICS.find((entry) => entry.goalId === normalized)
}

export const isLinearAlgebraU1OverviewGoalId = (goalId: string | undefined): boolean => {
  if (!goalId) return false
  const normalized = goalId.includes(':') ? goalId.split(':', 2)[1] : goalId
  return normalized === LINEAR_ALGEBRA_U1_UNIT_ID
}

export const isFirstPartyLinearAlgebraComicUrl = (url: string): boolean =>
  url.startsWith('https://skillpilot.com/comics/linear-algebra/u1/')

export const buildComicRoutePath = (
  entry: Pick<LinearAlgebraComicEntry, 'courseSlug' | 'unitSlug' | 'routeSlug'>,
  lang: ComicLanguage,
): string => {
  const base = `/comics/${entry.courseSlug}/${entry.unitSlug}/${entry.routeSlug}`
  return lang === 'en' ? `${base}/en` : base
}
