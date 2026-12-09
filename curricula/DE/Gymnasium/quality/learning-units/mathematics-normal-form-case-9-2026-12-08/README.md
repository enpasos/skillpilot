# Fall 9: die Normalenform einer Ebene als Voraussetzung zweier Grundkursziele

Stand: 8. Dezember 2026, ergänzt am 9. Dezember. Basis: `a188d1ad94` (Paket MA, Zweig
`feat/mathe-he-abitur-voraussetzungen`, PR #438). Am 9. Dezember mit `main` zusammengeführt bis `07d9d1e4f2` (MA #438
gemergt, hessische Diodenaufgaben #435, #439, #440); was das berührt, steht unter „Nach dem Merge mit `main`“.
Zweig `fix/mathe-normalenform-fall-9`. Grundlage ist die Analyse in `tmp/m9-handover/analyse.md` (außerhalb des
Repositorys). Die Entscheidungen zu Text, vierter Kante, Profilen und Prüfungen hat der Koordinator (Claude) am
8. Dezember 2026 getroffen, nicht der Product Owner. Alle Zahlen hier sind auf der MA-Basis gemessen.

## Änderung im Katalog

Im Mathematikkatalog `DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json` ändern sich die `requires`-Listen von drei Zielen
und der Text eines Ziels.

| Ziel | Kurs | Vorher | Nachher |
|---|---|---|---|
| `79c4cd21` „Lotfußpunktverfahren zur Punkt-Ebene-Abstandsbestimmung anwenden“ | GK, LK | `36e0de23`, `8cb5c712` | `8cb5c712`, `68d4faef` |
| `baf7276f` „Schnittpunkte von Geraden mit Ebenen berechnen“ | GK, LK | `fa02cf14`, `36e0de23`, `d76766a5`, `ce491ec0`, `ea4bd128` | `fa02cf14`, `effe43eb`, `d76766a5`, `ce491ec0`, `ea4bd128` |
| `2f8a3a90` „Geraden, Ebenen und Schnittfiguren analysieren“ (Klausuraufgabe) | GK, LK | 12 Ziele, darunter `68d4faef` | dieselben ohne `68d4faef`, dazu `36e0de23` |

- `36e0de23` ist „Normalenform und Hessesche Normalenform einer Ebene anwenden (LK)“, nur `LK`.
- `68d4faef` ist „Abstand zweier Punkte im Raum berechnen“, `8cb5c712` „Punkte an Ebenen spiegeln“, `effe43eb`
  „Geraden im Raum parametrisch darstellen“.
- `2f8a3a90` erreicht `68d4faef` jetzt über `79c4cd21`. Die direkte Kante entfällt allein deshalb, weil die
  Relation transitiv minimal bleiben muss. Fachlich trägt sie nichts: Keine Teilaufgabe berechnet einen Abstand
  zweier Punkte.
- Mathematik behält 1.616 `requires`-Relationen und 1.317 Ziele.

**Text von `79c4cd21`.** Vorher: „Die lernende Person kann ein Lotfußpunktverfahren erarbeiten und anwenden, um den
Abstand eines Punktes von einer Ebene zu bestimmen und geometrisch zu begründen.“ Nachher: „Die lernende Person kann
ein Lotfußpunktverfahren erarbeiten und anwenden, um den Abstand eines Punktes von einer Ebene zu bestimmen, und
geometrisch begründen, warum die Lotstrecke die kürzeste Verbindung des Punktes zur Ebene ist.“ Die englische Fassung
sagt dasselbe. Beide ersten blinden Lesungen verlangten genau diese Begründung; mehr verlangt der Text nicht.

**Bild von `79c4cd21`.** Das Bild passt zum neuen Text: links die Rechnung mit Lotgerade, Lotfußpunkt und Abstand,
rechts die Seitenansicht mit Rechtwinkelzeichen. Der Alternativtext beschrieb vorher das Lernziel. Jetzt beschreibt er
das Bild selbst, mit den Zahlen der Rechnung im Bild. Die unabhängige A/M-Prüfung hat ihn gegen das Bild gelesen und
für richtig befunden. Wie die anderen 312 bildbeschreibenden Alternativtexte des Katalogs schreibt er die Rechnung
als Klartext (keiner davon nutzt TeX); die Formelprüfung liest keine Alternativtexte, ihre Schranke bleibt bei 477.

**Karten.** Kein Deck enthält eine Karte mit `79c4cd21` oder `baf7276f` als Ursprung (67 Decks, 849 Karten geprüft).

Kataloghash (roh) `0777dbcb…` → `cb1ad7dc4f2626f1c1b932512b6fe708885078ab0f5fb603139e38f4a6e3bd63`; ohne die
Lerneinheiten `42a73d2a…` → `0ed1a2d9…` (volle Werte in `mathematik-katalogaenderung.actual.json`).

## Warum

**Die Zieltexte.** `36e0de23`: „… kann die Normalenform einer Ebene, einschließlich Hessescher Normalenform,
aufstellen, interpretieren und für Abstandsberechnungen nutzen.“ `baf7276f`: „… kann Schnittpunkte von Geraden mit
Ebenen mithilfe von Parametergleichungen und Ebenengleichungen berechnen und die Ergebnisse geometrisch deuten.“

- Das Lotfußpunktverfahren braucht einen Normalenvektor, eine Ebenengleichung, die Lotgerade in Parameterform, ihren
  Schnitt mit der Ebene und den Abstand zweier Punkte. Die Hessesche Normalenform ist ein anderes Verfahren für
  denselben Abstand, keine Voraussetzung.
- Der Abstand zweier Punkte lag weder vor noch nach den drei Kanten in der Hülle von `79c4cd21`: Weder
  „Abstand zweier Punkte im Raum berechnen“ (`68d4faef`) noch „Betrag eines Vektors im Raum bestimmen“ (`fb7a4fa0`)
  war darin, auch nicht über `36e0de23` (Hülle 17 Ziele auf der Basis, 16 nach den drei Kanten). Die Analyse und der
  erste Entwurf dieses README sagten, alle Bausteine blieben in der Hülle; für diesen Baustein stimmte das nicht. Ohne
  ihn könnte das Profil keinen schiefen Fall mit Abstandsberechnung tragen. Deshalb die vierte Kante; mit ihr kommen
  `68d4faef` und `fb7a4fa0` in die Hülle (jetzt 53 Ziele). Normalenvektor, Ebenengleichung und Gerade in
  Parameterform bleiben ohne `36e0de23` darin, über `8cb5c712` → `fac75b4a` → `24174bba` → `effe43eb`. Ein Ziel zum
  Schnitt einer Geraden mit einer Ebene (`3def350a`, `baf7276f`) war nie in der Hülle; das ist ein offener V9-Punkt.
- Der Durchstoßpunkt braucht die Gerade in Parameterform. Sie kam bisher nur über `36e0de23` → `fac75b4a` →
  `24174bba` → `effe43eb` in die Hülle von `baf7276f`; deshalb ersetzt `effe43eb` die Kante. Der Zwilling `3def350a`
  „Schnittpunkt von Gerade und Ebene berechnen“ verlangt genau `effe43eb` und `ea4bd128`. Eine Kante auf `24174bba`
  gibt es nach Entscheidung des Koordinators nicht.
- Die Klausuraufgabe `2f8a3a90` prüft das Aufstellen der Hesseschen Normalenform (Teilaufgabe 3: „Stellen Sie die
  Ebene $E$ in Hessescher Normalenform dar.“), und ihr `examData.coveredGoalIds` nennt `36e0de23` schon. Deutung und
  Abstandsberechnung prüft sie nicht; die Kante ist deshalb nur eine teilweise Prüfung (eigener Abschnitt unten). Ohne
  diese Kante würde `36e0de23` in allen 40 Leistungskurssichten eine eigene Bestehenspflicht (Regel vom 3. Dezember
  2026).

**Die hessische Quelle.** Extraktion
`curricula/DE/Gymnasium/input/HE/upper-secondary/source-extraction/DE_HE_MATHEMATIK_SEKII_KC2024.source-extraction.json`,
Passage `he-math-sekii:Q2.3` („HMKB Kerncurriculum Mathematik gymnasiale Oberstufe, Q2.3, S. 42/43“). Die Zitate
stammen aus der Extraktion, nicht aus dem PDF.

| Zeile | Kurs | Zitat | Ziel |
|---|---|---|---|
| 4569 | GK_LK | „Untersuchen der Lagebeziehung von Gerade und Ebene sowie Bestimmen von Durchstoßpunkten (insbesondere mithilfe der Koordinatengleichung)“ | `24174bba`, `3def350a` |
| 4669 | GK_LK | „Erarbeiten und Anwenden von Lotfußpunktverfahren zur Abstandsbestimmung von Punkt und Ebene“ | `79c4cd21` |
| 4769 | LK | „Normalenform einer Ebene“ | `36e0de23` |
| 4841 | LK | „Erarbeiten und Anwenden von Lotfußpunktverfahren zur Abstandsbestimmung zwischen Punkten, Geraden und Ebenen“ | `79c4cd21` |

**Quellrouten und Plätze von `79c4cd21` je Land.** Acht Quellrouten, alle Oberstufe ohne Kursangabe: BB 2, BE 2,
BW 2, HE 2. In den 100 Mathematiksichten ist das Ziel reguläres Ziel in 22 (BB 4, BE 4, BW 4, BY 2, HE 8),
Vorbereitung in 58 (DE 4, BY 2, HB 4, HH 4, MV 4, NI 4, NW 4, RP 8, SH 8, SL 4, SN 4, ST 4, TH 4) und in 20 Sichten
nicht in der Lernbasis. Die Textschärfung ändert keine dieser Zahlen. `68d4faef` hat sechs Quellrouten (BB 1, BE 2,
BW 1 in der Sek I und 1 in der Oberstufe, HE 1).

**Was eine lernende Person an den Zielen voraussetzen darf** (`knowledge-context --full`, gesicherte Ziele):

- `79c4cd21` 15 → 51. `36e0de23` fällt weg; mit `68d4faef` kommen der Punktabstand und seine Grundlagen aus der
  Sek I hinzu (Pythagoras, Koordinaten, Streckenlängen).
- `baf7276f` 19 → 15. Es fallen `36e0de23`, `fac75b4a`, `57b11e9a` und `24174bba` weg; Abstand, Winkel und
  Lagebeziehung braucht der Text nicht.
- `2f8a3a90` unverändert 100.

## Teilweise geprüft

Die neue Direktkante `2f8a3a90 → 36e0de23` weist nur einen Teil des Ziels nach (Befund 1 der unabhängigen Prüfung,
gpt-6.2-sol, nur lesend). `36e0de23` verlangt, die Normalenform einschließlich Hessescher Normalenform aufzustellen,
zu interpretieren und für Abstandsberechnungen zu nutzen. Teilaufgabe 3 prüft nur das Aufstellen der Hesseschen
Normalenform. Interpretation und Abstandsberechnung prüft keine Teilaufgabe. Das bleibt hinter der
Vollständigkeitsregel R1 aus Paket MA zurück, und der Eintrag in `examData.coveredGoalIds` ersetzt keinen
Prüfungsnachweis.

Die Kante bleibt nach Entscheidung des Koordinators:

- Die Hülle von `2f8a3a90` ist vor und nach Fall 9 gleich (102 Ziele). Die Anrechnung ist also nicht größer als auf
  der Basis. Eine bisher indirekte Anrechnung steht jetzt als direkte Kante da.
- Nur `2f8a3a90` verlangt `36e0de23`. Ohne die Kante hätte das Ziel keinen Weg von einer abschließenden Aufgabe, und
  Mathematik Sek II fiele an GVR-012.
- Teilaufgabe 3 zu erweitern wäre ein neuer Anerkennungsanspruch. Dafür verlangt die Graph Definition eine
  überarbeitete Ausgabe mit eigener Aufgaben-ID, wie bei der Klausur zum waagrechten Wurf. Das ist für dieses Paket
  zu groß.

**Folgearbeit:** eine überarbeitete Ausgabe von `2f8a3a90` mit eigener ID, in der Teilaufgabe 3 zusätzlich den
Abstand des Punktes $P$ von der Ebene $E$ mit der Hesseschen Normalenform berechnet und das Vorzeichen deutet. Sie
gehört zur Klasse von Issue #437 (Aufgaben, die Ziele anrechnen, die sie nicht prüfen).

## Rollen und Sichten

Modell wie das Backend (`role-changes.actual.json`): Z reguläres Ziel, V Vorbereitung (geschlossene Lernbasis),
∅ nicht in der Lernbasis; die Kursregel der Aufgaben ist angewandt, in Bayern nicht.

| Ziel | vorher Z/V/∅ (100 Sichten) | nachher |
|---|---|---|
| `36e0de23` | 40/40/20 | 40/0/60 |
| `79c4cd21` | 22/58/20 | 22/58/20 |
| `baf7276f` | 2/0/98 | 2/0/98 |
| `effe43eb` | 78/2/20 | 78/2/20 |
| `2f8a3a90` | 40/0/60 | 40/0/60 |
| `68d4faef` | unverändert | unverändert |

**40 Rollenwechsel, alle bei `36e0de23` von V zu ∅**, je in den Grundkurssichten: 2 je Land (DE, BB, BE, BW, BY,
HB, HH, MV, NI, NW, SL, SN, ST, TH), 4 in HE, RP und SH. Grundkurslernende bekommen die Normalenform nicht mehr als
Vorbereitung. Die vierte Kante ändert keine Rolle: dieselben 40 Wechsel wie ohne sie. Kein reguläres Ziel ändert sich,
und die Abdeckung der regulären Ziele (Regel vom 3. Dezember) bleibt gleich.

**23 der 100 Sichten sind neu erzeugt:** BB 5, BE 5, BY 3 (`gk`, `seki`, `sekii-gk`), SL 5, TH 5. Keine
Abschnitts-ID verschwindet, und die IDs jeder Sicht sind dieselben wie auf der Basis.

- **BB, BE:** Der Abschnitt „Abstände zwischen Punkten, Geraden und Ebenen“ (`…scalar-product-distances-sekii-q2`,
  darin `79c4cd21`) rückt einen Platz vor, vor „Lineare geometrische Abbildungen und Abbildungsmatrizen“. Kein Ziel
  wechselt den Abschnitt.
- **BY:** In den drei Grundkurssichten entfällt die Vorbereitungsplatzierung von `36e0de23`.
- **SL, TH:** In den acht Oberstufensichten wandert `36e0de23` von „Ebenen durch verschiedene Gleichungsformen
  beschreiben“ (`math-source-ed62ab23-…-sekii-e`) nach „Abstände, Schnittwinkel, Spiegelungen und Anwendungen im
  Raum“ (in den Grundkurssichten nur verfasst, zur Laufzeit herausgefiltert). In allen zehn Sichten rücken
  `fac75b4a`, `57b11e9a` und `24174bba` aus demselben Abschnitt nach „Einführungsphase > Körper, Flächen und Volumen
  im Raum“ vor `8cb5c712` und `79c4cd21`. Vorher standen dort `8cb5c712` und `79c4cd21` vor ihren Voraussetzungen.
- **Hessen:** keine Sicht ändert sich.

**Erzeugung.** Die Kette `generateMathDurationCompositionViews.ts --write`, `normalize_mathematics_stage_views.py
--write`, `generate_mathematics_seki_excerpts.py --write`, danach die drei `--check`. Der Generator spielt die vier
geprüften Felder der drei Ziele (`requires`, bei `79c4cd21` auch `description`, `descriptionEn`, `resourceLinks`) als
jüngste Ergänzung vor H6 zurück, gebunden an die Hashes in `mathematik-katalogaenderung.actual.json`.

**Sek-I-IDs.** Der erste Commit hielt in `de-bb-seki` und `de-be-seki` je drei frühere Abschnitts-IDs fest
(`retainedSectionIds`). Mit der vierten Kante entsteht wieder die Reihenfolge der Basis, und die IDs sind ohne diese
Festlegung dieselben. Die Festlegung, ihre Prüfung und der Test sind deshalb wieder entfernt;
`math-seki-source-membership.json`, `generate_mathematics_seki_excerpts.py` und
`test_mathematics_seki_excerpts.py` sind gleich der Basis.

**Reihenfolge von `68d4faef` und `79c4cd21`.** Die vierte Kante verlangt, dass der Punktabstand vor dem
Lotfußpunktverfahren gelernt wird. In 92 Sichten stehen beide Ziele. In 34 steht `68d4faef` schon vorher. In 58
steht es in einem späteren Abschnitt:

- In 50 Sichten ist `79c4cd21` dort nur Vorbereitung (`prerequisiteOnly`) in einem Abschnitt der notwendigen
  Grundlagen, `68d4faef` reguläres Ziel. Ein Abschnitt nur mit Vorbereitungen ist keine Lerneinheit, und die
  Lernfreigabe folgt dem Graphen. Deshalb entsteht dort kein Befund, und die Lernenden lernen den Punktabstand zuerst.
- In 8 Sek-I-Sichten ist keines der beiden Ziele in der Lernbasis.
- In den beiden zusammengeführten bayerischen GK+LK-Konfigurationen (`de-by-gym-math-gk+lk`,
  `de-by-gym-sekii-math-gk+lk`) ist `79c4cd21` im Leistungskurs reguläres Ziel. Dort meldet der Einheitenvalidator je
  einen neuen Befund der Stufe 2 `boardOrder` (`LU-E3`) in der Einheit
  `split-s18-164eb50f-1a5e-44a2-932e-561862e1378e-sekii-j12`: Die Grundkurssicht stellt `79c4cd21` als Vorbereitung
  in den Grundlagenabschnitt vor `68d4faef`, die Leistungskurssicht in der richtigen Reihenfolge. Das ist kein Fehler
  der Stufe 1 und verweigert nichts; der Befund ist offen (siehe unten).

## Lerneinheiten und Aufgabenplatzierung

Saubere Läufe von `validate:learning-units` in drei getrennten Bäumen, ohne Zweigwechsel: die Basis in einem eigenen
Auszug, der erste Commit `8e1a5326f1` in einem eigenen Auszug, der Endstand im Arbeitsbaum. Die Tabelle des Validators
zählt die einzelnen Sichten und den Katalog getrennt; zusammengeführte GK+LK-Konfigurationen stehen nur in
`findings.json`.

| Stand | Sichten Stufe 2 | Sichten Stufe 3 | Katalog Stufe 3 |
|---|---|---|---|
| Basis `a188d1ad94` | 37.902 | 58.438 | 961 |
| erster Commit `8e1a5326f1` | 37.910 | 58.438 | 962 |
| Endstand | 37.902 | 58.180 | 962 |

- **Die Abweichung „Stufe 2 +8, Stufe 3 +1“ gegenüber MA** ist echt und kommt vom ersten Commit. Ich hatte sie
  einem ungültigen Basislauf zugeschrieben; die sauberen Läufe zeigen die Ursache:
  - Stufe 2 +8: In den acht BB- und BE-Oberstufensichten rückte der Abschnitt „Abstände zwischen Punkten, Geraden und
    Ebenen“ (`79c4cd21`) vor „Abstände, Schnittwinkel, Spiegelungen und Anwendungen im Raum“, der seine Voraussetzung
    `8cb5c712` hält (`boardOrder`; dazu vier zusammengeführte Konfigurationen).
  - Stufe 3 +1: Im Katalog nach Regel liegt `24174bba` in der Einheit `bb25e25c` auf keinem Weg mehr von einer
    eigenen Prüfung (`LU-R1`), weil `baf7276f` es nicht mehr über `36e0de23` erreicht. Die acht `LU-R1` von `36e0de23`
    in SL und TH wechseln nur den Abschnitt.
- **Erster Commit → Endstand:** Mit der vierten Kante steht der Abstandsabschnitt in BB und BE wieder hinter seinen
  Voraussetzungen; die acht `boardOrder` entfallen. Die zwei bayerischen `boardOrder` (oben) betreffen nur
  zusammengeführte Konfigurationen. Stufe 3 der Sichten: −262 `LU-R1` und +4 `opening` (in den zusammengeführten
  Konfigurationen weitere −250 und +4). Der Katalogbefund zu `24174bba` bleibt.

**Aufgabe `2f8a3a90`.** Sie verlangt `68d4faef` nicht mehr direkt. In 48 der 76 Leistungskurskonfigurationen
liegt sie deshalb in einer tieferen Einheit:

- 40 Konfigurationen: vorher schloss sie die Einheit darüber ab, jetzt wandert sie ans Ende der Einheit, die alle
  geprüften Ziele enthält. In Hessen ist das „Gerade und Ebene“ unter Q2.3 (`he-upper-2-q2-3`) statt Q2.
- 4 (NW): sie wanderte schon und wandert jetzt in eine tiefere Einheit.
- 4 (SL): sie schließt weiter die Einheit darüber ab, jetzt eine tiefere.
- 28: unverändert.

Damit liegen die Ziele der Einheit auf einem Weg von dieser Aufgabe, und 512 Befunde `LU-R1` entfallen (262 in
einzelnen Sichten, 250 in zusammengeführten). In Hessen hat `he-upper-2-q2-3` jetzt ein eigenes Ziel ohne eigene
Eröffnung: das sind die 8 neuen Befunde `opening` (Stufe 3, vier LK- und vier GK+LK-Konfigurationen). Über alle Aufgaben: `closesUnitAbove` 687 → 667, `moves` 4.812 → 4.832.

**Dashboard Phase 2** (Ziele, die direkt nur Ziele ihres Kurses verlangen): je Land 28 → 24 offene Befunde; BB 2 → 1,
BE 2 → 1, BW 3 → 2, HE 1 → 0 (alle 975 Hessens im Kurs). Die vierte Kante ändert daran nichts; der Endstand ist
gleich dem ersten Commit, die Platzierungszahlen sind gleich der Basis.

## Tiefenverständnis (CQR-303)

`reportDeepUnderstandingRollout.ts --mode=check`: Mathematik 811/811, alle fünf Tore 811, Abschluss 6/6, streng
vollständig; Physik 497/497. Die Fächerblöcke sind gleich dem Basisbericht (`deep-understanding-current.actual.json`).
Chemie, Biologie und Wirtschaft melden auf beiden Seiten dieselben 822 blockierenden Befunde, weil ihre Belegdateien
im schlanken Arbeitsbaum fehlen.

**D (Beschreibungen).** Zwei Stapel unter
`goal-description-review/mathematik/rollout-v1/2026-12-08/`:

- `math-normalenform-fall9-20261208` (beide Ziele, alter Text): `79c4cd21` revise in beiden Runden, deshalb dort
  zurückgestellt; `baf7276f` keep in Runde A (gpt-6.2-astra), revise in Runde B (gpt-6.2-sol). Nach der Entscheidung des
  Koordinators gilt Runde A wie in früheren Fällen: `keep_current`, Runde B als `revisionDissent`
  (`rejected_keep_current`, mit ihrem Textvorschlag und Begründung).
- `math-normalenform-fall9-revision-20261208` (nur `79c4cd21`, neuer Text): keep in beiden Runden,
  `current_after_revision`.
- Zwei Nachfolgeeinträge im Rollout ersetzen die alten Indizes (`description-successors.actual.json`).
- Eine zweite Lesung des ersten Stapels auf dem neuen Text (79c4cd21 keep ×2, baf7276f revise ×2) hatte dieselbe
  Stapel-ID wie der erste Stapel und wurde für keine Resolution verwendet. `description-successors.actual.json` hält
  Pfade, Hashes und Entscheidungen dieser Lesungen fest, nicht die Rohdaten selbst; diese liegen außerhalb des
  Repositorys unter `tmp/m9-handover/codex-d2/`.

**P (Verständnisnachweise).** Vorschlag gpt-6.2-sol, unabhängige Prüfung gpt-6.2-astra; jede Prüfung bindet ihre
tatsächliche Eingabe über `revisionCheckSha256`.

- `79c4cd21`: zwei Erwartungen (Lotfußpunkt und Abstand; die Lotstrecke als kürzeste Verbindung), Fälle waagrechte
  und schiefe Ebene, die Minimalität über $|PQ|^2=|PF|^2+|FQ|^2$. Prüfung: `accept`.
- `baf7276f`: eine Erwartung über die drei Ausgänge, drei unabhängige Nachweise: genau ein Schnittpunkt, parallele
  Gerade ohne gemeinsamen Punkt und, nach Entscheidung des Koordinators, die Gerade in der Ebene
  ($k:\vec X=(2,1,-1)+s(1,2,-3)$, $G:x+y+z=2$). Prüfung: `accept_with_corrections`; die Korrekturen lassen den
  Rechenweg offen (kein vorgeschriebenes Einsetzen), wie es der Zieltext tut. Gespeichert ist das korrigierte Profil,
  wie in Fall 6.
- Zwei Retained-Konfigurationen halten die übrigen Zeilen der beiden früheren Eigentümer bytegleich (4 aus
  `retained-2`, 1 aus `retained-01048eaf0c7dd555`); dazu kommen die zwei aktuellen Konfigurationen der beiden Ziele.
  Die native P-Prüfung der vier Konfigurationen meldet 0 blockierende Befunde.

**A/M.** `79c4cd21` atomar, keine Merkkarte nötig; frische Fingerabdrücke in beiden Ledgern, 810 Zeilen unverändert.
Prüfer gpt-6.2-astra, nur lesend (`goal-evidence/2026-12-08/math-normalenform-fall9-AM/`).

**V9.** Das Register ist unverändert (`a48b52ca…`). Aktive Mathematik-Transfers 423 → 421: `baf7276f` und
`2f8a3a90` verlieren ihren Transfer, `79c4cd21` hatte keinen, `68d4faef` und `36e0de23` bleiben aktiv
(`v9-transfers.actual.json`). Die strenge Prüfung auf dem aktuellen Stand (gpt-6.2-astra) besteht für keines der drei
geänderten Ziele (`v9-current-binding.actual.json`, offene Punkte unten). Die Befunde dieser Prüfung liegen vor
Fall 9. Nicht so die neue Direktkante `2f8a3a90 → 36e0de23`: Sie ist selbst eine Lücke nach R1 (Abschnitt
„Teilweise geprüft“). Kein Tor liest diese strenge Prüfung.

## Mathematik-Paket v1.3 und Veröffentlichungskette

- Die erneuerten A/M-Ledger machen das H6-Profil der Veröffentlichungsbelege veraltet. Die Kette geht deshalb auf einen
  Kandidaten von Fall 9 weiter: Profil 1.3.7
  (`de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261208-case9.profile.json`) aus den
  A/M-Nachfolgen, Quellprüfungskandidat `20261208-case9` mit Schema und Statusseite. H6 bleibt als Vorgänger mit
  eigenem `--check`.
- Neuer Inhaltsdigest `sha256:fa14fb174d4c240e965d9e84474cc470bfe47224531c023e02a4d09b1b126d1a` (der erste Commit
  hatte `3a75f709…`). Das Ledger
  `package-redistribution/de-gymnasium-mathematik-v1.3-case9-20261208.review.json` ist neu erzeugt und unterscheidet
  sich vom Stand des zweiten Commits nur in `contentDigest`, `buildInputsSha256` und `resourceIndexSha256`.
- Digest in `scripts/run_curriculum_release_model_conformance.sh` und `ProvisionedCurriculumPackageConformanceTest`.

## Gebundene Stellen

- **Semantik-Ledger** `mathematik.semantic-kinds.json`: Fingerabdrücke erneuert, Entscheidungen unverändert.
- **Visualisierungs-QA** `mathematik.qa.json`: Beschreibung von `79c4cd21` neu übernommen.
- **K4-Pfeilbeleg** `k4-current-offer.successor.actual.json`: neu erzeugt; es ändert sich nur der Hash des
  Mathematikkatalogs. Der Konsumentenbeleg von Fall 6 bleibt gültig. Nach dem Merge mit `main` ist der Beleg auf dem
  zusammengeführten Stand noch einmal erzeugt: Er trägt jetzt die Physik der Diodenaufgaben (#435) und unterscheidet
  sich vom MA-Beleg auf `main` nur im Hash des Mathematikkatalogs. Der Zeiger
  `scripts/config/physics-arrow-current-receipts.json` nennt für K4 diesen Ordner, für die Konsumenten weiter Fall 6.
- **Physik:** Keine Physiksicht enthält eines der Ziele.
- **Quellbegründungen:** Der neue Text von `79c4cd21` machte die beiden Mathematikberichte veraltet. Neu erzeugt in
  der Reihenfolge der Kette, mit den festgehaltenen MEM-Antworten als Replay (`--mem-replay`): `math-public`,
  `math-all-relevant`, Abdeckung, Lückenliste, Zuordnungsstapel 01, danach der Index `docs/qa-ci/status/README*.md`.
  Es ändern sich nur die Beschreibung von `79c4cd21`, die Erzeugungszeiten und im Index zwei Einträge von Fall 9
  (Quellprüfungsseite des Kandidaten, Pfad des M-Berichts).
- **Qualitätsstatus:** Mathematik bleibt M7. Der schlanke Status ist auf der Basis und auf dem Endstand im selben
  Pfad erzeugt und als Unterschied in den vollständigen Status übertragen: Es ändern sich nur die Liste der aktiven
  Transfers (1.201 → 1.199) und der Pfad des M-Berichts. Kein Pin, kein Boden und kein Tor ist gesenkt.
- **Zählungen** in `AGENTS.md` und `CLAUDE.md`: unverändert (Mathematik 1.616 Relationen, 1.317 Ziele).
- **Geprüfte Startmengen im Backend** (`LearnerControllerIntegrationTest`): Der Test bindet die geschlossene
  Lernmenge der hessischen Grundkurssichten über alle Stufen mit Anzahl und Hash. Er fiel auf dem Endstand mit
  768 statt 769 (G8) und 783 statt 784 (G9). Ursache ist Fall 9: `36e0de23` verlässt die Lernbasis der
  Grundkurse. Auf der Basis `a188d1ad94` stimmen Anzahl und Hash mit dem Test überein. Der Nachfolger
  `contracts/stage-plan-review-evidence/2026-12-08/case9-math-seed-successor-v1/` rechnet die Mengen unabhängig vom
  Backend mit dem versiegelten H5-Algorithmus und dem versiegelten Skript der Kursregel nach, auf der Basis und auf
  dem Endstand, und prüft dabei die Basis gegen alle 128 Testmengen. Ergebnis: sechs Bereiche ändern sich (HE, RP und SH,
  Grundkurs über alle Stufen, je G8 und G9), jeder verliert genau `36e0de23` aus der Lernmenge, keine Startmenge
  ändert sich. Der Test liest den Nachfolger wie die früheren (H1 bis KR) und prüft Vorgänger und Inhalt.

## Gespeicherte Pläne und gespeicherter Zustand

Gemessen mit drei Tests in `CourseTaskScopeIntegrationTest` (Backend mit dem Endstand des Katalogs und der Sichten,
eigene Testdatenbank; Ergebnis unter „Läufe“):

1. **Hessischer Grundkursplan, der `36e0de23` erfasst hat.** Ein Block auf dem Abschnitt
   `he-upper-2-q2-3-distances-reflection` der GK-Sicht ist mit der Normalenform gespeichert, dazu ein eigenes
   Ergebnis 1,0. Nach Regel E (7. Dezember) liegt das Ziel im weitesten Umfang der hessischen Oberstufe, dem
   Leistungskurs: Der Plan wird ohne den Eintrag gelesen und ist nicht veraltet, weder in der Planansicht noch in der
   Übersicht; `isLearningPlanCompatible` ist wahr, und das Ziel steht nicht in der Frontier. Kein Lesen schreibt die
   gespeicherte Zeile. Das eigene Ergebnis bleibt gespeichert, wird gezeigt und geht in die Sicherung; nach der
   Wiederherstellung hält der Block den Eintrag wie gespeichert und wird wieder ohne ihn gelesen.
2. **Leistungskurspläne in Saarland und Thüringen.** Je ein Block auf dem früheren Abschnitt „Ebenen durch
   verschiedene Gleichungsformen beschreiben“ hat neben dessen heutigen Zielen die vier verschobenen erfasst
   (`36e0de23`, `57b11e9a`, `24174bba`, `fac75b4a`). Nach der Regel vom 25. November behält der Block alle vier, der
   Plan ist nicht veraltet, und kein Lesen schreibt. Der neue Abschnitt der Abstände enthält `36e0de23`.
3. **Gespeichertes aktives Ziel `36e0de23` eines hessischen Grundkurslernenden** (Zustand `TEACHING`). Coach und
   Cockpit lesen kein aktives Ziel, das Cockpit zeigt den Zustand `FRONTIER`, und das Ziel steht nicht in der
   Frontier. Der gespeicherte Wert bleibt nach beiden Lesungen unverändert. Nach Entscheidung des Koordinators ist das
   hinnehmbar: Die lernende Person wählt das nächste Ziel neu, und nichts Gespeichertes geht verloren.

Betroffen sind die 40 Grundkurssichten mit dem Wechsel V → ∅ und die Leistungskurssichten in SL und TH. Die
Sek-I-Abschnitts-IDs ändern sich nicht (oben), also kann kein gespeicherter Plan und kein Fokus eine verschwundene
ID nennen. Wie viele gespeicherte Pläne und aktive Ziele es in der Produktion gibt, ist nicht gemessen; der Auftrag
erlaubt keinen Zugriff auf Produktion.

## Läufe

Protokolle außerhalb des Repositorys unter `tmp/m9-handover/ci/`.

### Nach dem Merge mit `main` (9. Dezember 2026)

Merge von `main` `07d9d1e4f2` mit einem Merge-Commit, ohne Konflikt. Seit der Basis brachte `main` die hessischen
Diodenaufgaben (#435, über den Merge von MA), #439 und #440. Neu erzeugt ist nur der K4-Pfeilbeleg (oben unter
„Gebundene Stellen“). Alles andere ist auf dem zusammengeführten Stand aktuell:

- **Qualitätsstatus:** frischer Basislauf des schlanken Status auf `07d9d1e4f2` und ein Lauf auf dem zusammengeführten
  Stand im selben Arbeitsbaum, der Unterschied auf den Status von `main` übertragen (2 Pfade, 0 Konflikte: Liste der
  aktiven Transfers und Pfad des M-Berichts). Das Ergebnis ist bis auf den Zeitstempel gleich dem Status dieses
  Zweigs; er bleibt unverändert. Mathematik bleibt M7.
- **Ansichten:** `generateMathDurationCompositionViews.ts --check`, `normalize_mathematics_stage_views.py --check`
  (mit dem Bedarf der Physik aus `main`) und `generate_mathematics_seki_excerpts.py --check` zeigen 0 Unterschiede.
- **Curriculum-Schritte** (`ci/steps/r4.tsv`): 87 grün, 6 rot, 5 nicht gelaufen. Die sechs roten sind dieselben
  Umgebungsfehler des schlanken Baums wie im Lauf vorher, mit gleicher Ausgabe (813 fehlende Linkziele, 822
  Blocker im Tiefenverständnis, 2.612 Meldungen der KI-Transparenz). Grün unter anderem `validate:graph`,
  `check:transitive-minimality`, `validate:composition-views`, `validate:learning-units`,
  `check:curriculum-maturity-floors -- --base-ref origin/main`, die Quellbegründungen,
  `check:generated-status-registry` und `git diff --exit-code -- docs/qa-ci/status`.
- **Konformität** (`FULL=false`, `ci/r4/step77-conformance.log`): grün, Inhaltsdigest unverändert
  `sha256:fa14fb17…`.
- **Backend**, 14 Klassen in einem Gradle-Lauf (`ci/r4/gradle/`): 466 Tests, 0 Fehler, 3 übersprungen wie vorgesehen
  (Paketspeicher der vollen Konformität, zwei Messungen mit Umgebungsvariable). Darunter
  `LearnerControllerIntegrationTest` 39/39, `CourseTaskScopeIntegrationTest` 26/26, `LearnerServiceTest` 150/150 und
  die neuen Klassen aus `main` zum Zwischenspeicher der Planprüfung. `ClaudeV1CompletionRouteIntegrationTest` lief
  lokal nicht noch einmal; ihn prüft die CI des Pull Requests.
- Hinweis: Der Sparse-Checkout des Arbeitsbaums nahm die Belegordner unter `goal-evidence/2026-12-08/` nach einem
  Zweigwechsel nicht wieder auf. Ein erster Konformitätslauf brach daran ab. Danach ist der Ordner im Sparse-Muster,
  und alle Läufe oben liefen mit allen Dateien.

### Vor dem Merge (8. Dezember 2026)

- **Curriculum-Schritte von `run_ci.sh curriculum`** einzeln auf dem Endstand (`ci/steps/r3.tsv`), ohne Netz,
  `npm ci` und `pip install`: 84 grün, 9 rot, 5 nicht gelaufen. Drei der roten waren echt und sind behoben:
  `check:goal-source-rationales:math-public`, `…:math-all-relevant` und `check:generated-status-registry` (Folgen des
  neuen Textes und der neuen Quellprüfungsseite; Commit `9379473700`). Danach sind diese drei und die übrigen
  Prüfungen der Kette (Abdeckung, Lückenliste, Zuordnungsstapel, Hinweise, Indizes) grün (`ci/r3-sr/`). Die sechs
  anderen roten scheitern an der Umgebung des schlanken Arbeitsbaums, wie im Lauf von MA, und keine meldet etwas
  Neues: `check:docs-links` (Ziele außerhalb des Sparse-Checkouts), `check:goal-visualization-assets` und
  `check:goal-source-rationales:build-artifact` (ohne `prepare:runtime-assets` und `build:application`),
  `run_package_consumer_smoke.py --self-test` (kein `bwrap`), `test:deep-understanding-rollout` (822 statt 688
  Blocker in Chemie, Biologie und Wirtschaft, deren Belege fehlen; MA: 823) und `check_ai_transparency_inventory.mjs`
  (fehlende Dateien des schlanken Baums, 2.612 statt MA 2.614). Nicht gelaufen: der vollständige Status (ersetzt
  durch den Unterschiedsstatus oben), `prepare:runtime-assets`, `build:application`, `pip install` und die
  Konformität, die danach einzeln lief.
- **Grün unter den Schritten** unter anderem: `validate:graph`, `test:transitive-minimality`,
  `check:transitive-minimality`, `test:curriculum-maturity-floors`, `check:curriculum-maturity-floors -- --base-ref
  origin/main`, `validate:learning-units`, `test:learning-unit-contracts`, die Daueransichten, die Sek-I-Auszüge,
  `normalize_mathematics_stage_views.py --check`, `test_mathematics_stage_views.py`,
  `generate_curriculum_package_v13_contracts.py --check` und `git diff --exit-code -- docs/qa-ci/status`.
- **Sek-I-Auszüge** zusätzlich: `generate_mathematics_seki_excerpts.py --check` (0 Unterschiede, 12 Routen) und
  `test_mathematics_seki_excerpts.py` (7 Tests) grün.
- **Konformität** `SKILLPILOT_FULL_PACKAGE_CONFORMANCE=false bash scripts/run_curriculum_release_model_conformance.sh`:
  grün (13 Minuten): unabhängige Modellprüfung, aktuelle Prüfbindungen, bytegleiche
  Modellbauten, Quellprüfung des Kandidaten `20261208-case9` mit Selbsttest (`ci/r3-step77-conformance.log`).
- **Backend**, jede Klasse einzeln (`--offline --no-daemon -PbackendTestForks=1 --max-workers=2 test --rerun`),
  nacheinander (`ci/gradle/final.tsv`, `ci/gradle/fix.tsv`):

| Klasse | Tests | übersprungen | Fehler | Sekunden |
|---|---|---|---|---|
| `CourseTaskScopeIntegrationTest` | 26 | 0 | 0 | 68 |
| `CourseTaskScopeFixtureTest` | 2 | 0 | 0 | 9 |
| `LearnerServiceTest` | 150 | 0 | 0 | 140 |
| `CompositionViewServiceTest` | 70 | 0 | 0 | 24 |
| `LandscapeServiceTest` | 57 | 0 | 0 | 78 |
| `LearnerControllerIntegrationTest` | 39 | 0 | 1 | 130 |
| `OpenAiDeCoachConnectionServiceTest` | 26 | 0 | 0 | 9 |
| `LearnerPlanningScopeServiceTest` | 14 | 0 | 0 | 29 |
| `AutomaticCompletionIntegrationTest` | 8 | 0 | 0 | 26 |
| `AutomaticCompletionFrontierTest` | 19 | 0 | 0 | 10 |
| `DeclaredCourseUnitsTest` | 8 | 0 | 0 | 8 |
| `InlineExamImageProjectionTest` | 7 | 0 | 0 | 9 |
| `RegularTargetCreditIntegrationTest` | 7 | 0 | 0 | 24 |
| `UnitIntroductionForeignFocusReviewTest` | 6 | 0 | 0 | 25 |
| `CatalogUnitsByRuleTest` | 5 | 0 | 0 | 10 |
| `ClaudeV1StrictFocusIntegrationTest` | 5 | 0 | 0 | 49 |
| `TaskUnitPlacementCatalogTest` | 4 | 1 | 0 | 15 |
| `TaskUnitPlacementFixtureTest` | 2 | 0 | 0 | 9 |
| `CatalogUnitsEqualityHarnessTest` | 1 | 1 | 0 | 8 |
| `ProvisionedCurriculumPackageConformanceTest` | 1 | 1 | 0 | 8 |
| `ClaudeV1CompletionRouteIntegrationTest` | 1187 | 0 | 0 | 4259 |
| `LearnerControllerIntegrationTest` nach der Korrektur | 39 | 0 | 0 | 130 |

`LearnerControllerIntegrationTest` fiel im ersten Lauf in einem Test: die geprüften Lernmengen der hessischen
Grundkurssichten (oben unter „Gebundene Stellen“). Nach dem Nachfolger der Startmengen ist die Klasse grün.
Übersprungen sind drei Tests mit eigener Bedingung: die Paketkonformität des Backends (nur mit dem Paketspeicher
der vollständigen Konformität), der Vergleichsharnisch der Kataloge und eine Ausgabe der Aufgabenplatzierung
(beide nur mit einer gesetzten Ausgabevariablen). Jede Klasse startete erst nach 60 Sekunden ohne anderen
Gradle-Lauf; `ClaudeV1CompletionRouteIntegrationTest` und der zweite Lauf von
`LearnerControllerIntegrationTest` überschnitten sich danach mit einem Gradle-Lauf eines anderen Agenten, daher
die lange Laufzeit.

## Offene Punkte

1. **V9-Befunde der strengen Prüfung** (aktueller Stand, gpt-6.2-astra; die Befunde liegen vor Fall 9):
   - `79c4cd21`: Die Spiegelung (`8cb5c712`) nutzt das Verfahren nicht; der Schnitt der Lotgeraden mit der Ebene
     (`3def350a` oder `baf7276f`) ist über keine direkte Voraussetzung erreichbar.
   - `baf7276f`: „Lineare Gleichungen systematisch lösen“ (`325771e1`) ist nicht erreichbar; `fa02cf14` und
     `d76766a5` überschneiden sich.
   - `2f8a3a90`: neun der zwölf direkten Voraussetzungen prüft keine Teilaufgabe.
2. **Teilweise geprüft:** `2f8a3a90 → 36e0de23` prüft nur das Aufstellen der Hesseschen Normalenform (R1-Lücke
   durch Fall 9). Folgearbeit: überarbeitete Ausgabe von `2f8a3a90` mit eigener ID (Abschnitt oben, Klasse #437).
3. **Text von `baf7276f`:** Drei der vier Lesungen wollten ihn schärfen. Er bleibt nach Entscheidung des Koordinators.
4. **Bayern:** zwei Befunde `boardOrder` in den zusammengeführten GK+LK-Konfigurationen (oben). Sie lösen sich, wenn die
   Grundkurssicht `79c4cd21` hinter `68d4faef` stellt oder die Zusammenführung die Leistungskursfolge übernimmt.
5. **Hessen:** `he-upper-2-q2-3` hat jetzt ein eigenes Ziel (die Klausuraufgabe) und keine eigene Eröffnung
   (8 Befunde `opening`, Stufe 3).

## Dateien

| Datei | Inhalt | Bytes | SHA-256 |
|---|---|---|---|
| `quality/learning-units/mathematics-normal-form-case-9-2026-12-08/deep-understanding-current.actual.json` | Tiefenverständnis jetzt gegen Basis, Transfers 1.201 → 1.199 | 3.427 | `4271a821377cf73851faae8af5a351ff7f8d61d1e40a3c56ba70be94519f94e8` |
| `quality/learning-units/mathematics-normal-form-case-9-2026-12-08/description-successors.actual.json` | D-Nachfolgen der zwei Ziele und alle sechs Rohlesungen mit Hash | 4.623 | `2b04c4f1df2020ef1f7864fda9d6d1f403866efc6cfb045eb9c3f08ecf6789b2` |
| `quality/learning-units/mathematics-normal-form-case-9-2026-12-08/k4-current-offer.successor.actual.json` | K4-Pfeilbeleg mit dem neuen Kataloghash, erzeugt auf dem Stand nach dem Merge mit `main` `07d9d1e4f2` | 65.424 | `9ac0723b8187c5d6cfe61b0998fcf58b947503a3c8e31fefb725579ca3841dd1` |
| `quality/learning-units/mathematics-normal-form-case-9-2026-12-08/mathematik-katalogaenderung.actual.json` | geprüfte Felder der drei Ziele vorher/nachher, Kataloghashes (Replay im Generator) | 7.522 | `dd910bc957dcb85ad7c5b3e551d216bcc42ffc229fae573cea614d58d261d694` |
| `quality/learning-units/mathematics-normal-form-case-9-2026-12-08/role-changes.actual.json` | Rollen Z/V/∅ je Sicht, 40 Wechsel | 7.506 | `b02f69e9df145c5719552b5c6c6ebe7d02a3a8b724900d3f14b0a8d7f7eaa13e` |
| `quality/learning-units/mathematics-normal-form-case-9-2026-12-08/v9-current-binding.actual.json` | strenge V9-Prüfung der drei geänderten Ziele mit Befunden | 5.533 | `81262607cf5cb52ef5a33102180485fb96d4f3dd5850455709272adf046ca138` |
| `quality/learning-units/mathematics-normal-form-case-9-2026-12-08/v9-transfers.actual.json` | V9-Transfers der sechs beteiligten Ziele auf Basis und jetzt | 4.490 | `26d66d2ef2e1127aecede64d48e2f8662837bd80c9dff53572d65c6ad0032a19` |
| `quality/goal-description-review/mathematik/rollout-v1/2026-12-08/math-normalenform-fall9-20261208/resolution-index.json` | D-Index des ersten Stapels (`baf7276f`) | 1.468 | `91fd89dfe6c0da9c714122c5fe4681eaa04038529d986a8fb47988d8825e7229` |
| `quality/goal-description-review/mathematik/rollout-v1/2026-12-08/math-normalenform-fall9-revision-20261208/resolution-index.json` | D-Index des Revisionsstapels (`79c4cd21`) | 1.409 | `89a1767342248bbaa0ba10549dd35e82623e06c82afe5250ad5f127187909486` |
| `quality/goal-evidence/2026-12-08/math-normalenform-fall9-20261208/profile-successions.actual.json` | P-Nachfolgen und Retained-Zuordnung | 5.197 | `c0ad1ed099d543e418e7828b5ba89ea5fe0258655eff4bc47587abce1fad92aa` |
| `quality/goal-evidence/2026-12-08/math-normalenform-fall9-20261208/independent-profile-review.actual.json` | P-Vorschlag und unabhängige Prüfung je Ziel | 6.422 | `92ab6ae2ef0d624c5b2c340db41b8e305693561ae052d14787ef6a00e167f927` |
| `quality/goal-evidence/2026-12-08/math-normalenform-fall9-20261208/native-positive-evidence-check.actual.json` | native P-Prüfung der vier Konfigurationen | 848 | `e17cbaf104f1dd0f0adf02c7496973d2cd3f976a1e45d598602bc00df9d8ed97` |
| `quality/goal-evidence/2026-12-08/math-normalenform-fall9-AM/independent-review.actual.json` | A/M/V9-Prüfung der drei Ziele | 4.596 | `2bed37582f8af20b22a169eae46919bbc44149fa52ca545a6eec502bfc78f46b` |
| `quality/goal-evidence/2026-12-08/math-normalenform-fall9-AM/successions.actual.json` | A- und M-Nachfolge (810 Zeilen unverändert) | 7.516 | `86f4d6544ff780712c4376b34c76f7b5f7614f55a8c6b5865981d9d6794aed2e` |
| `quality/package-redistribution/de-gymnasium-mathematik-v1.3-case9-20261208.review.json` | Umverteilungs-Ledger, Digest `fa14fb17…` | 1.144.338 | `49b8fa5bbcd225014683a4fcaf3eddb686a42ad9cc390b5e301524b215c17491` |
| `contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261208-case9.profile.json` | Veröffentlichungsbelege 1.3.7 | 38.831 | `da9eb4d8ca07247acc65eb6188ebaa6eafd2f3df9422e82d094b8e67ae5d3011` |
| `contracts/stage-plan-review-evidence/2026-12-08/case9-math-seed-successor-v1/seed-fixtures.actual.json` | Nachfolger der geprüften Start- und Lernmengen (6 Bereiche) | 5.939 | `5f23527db2f40e1741a1968f9989e99ae9980e055e36a02048e006f704818431` |
| `contracts/stage-plan-review-evidence/2026-12-08/case9-math-seed-successor-v1/recompute.py` | unabhängige Nachrechnung dazu | 4.744 | `7ac70525165cbcdf940e7fc2d22e51075d5bc87afb5fdc1e0bf978c0d6d5ac93` |
