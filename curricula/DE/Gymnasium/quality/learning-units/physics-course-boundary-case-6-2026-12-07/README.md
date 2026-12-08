# Physik · Kursgrenze im Kern, Fall 6 allein

Das Ziel `ef0f2391` „Kondensator und Spule im Wechselstromkreis analysieren“ gehört zu Grund- und Leistungskurs. Es verlangte bisher direkt drei Ziele nur des Leistungskurses. Eine Person im Grundkurs musste dadurch Inhalt des Leistungskurses als Vorbereitung lernen. Dieses Paket streicht die drei Kanten im kanonischen Physikkatalog und fasst die Beschreibung des Ziels neu. Titel, Tags und Bild bleiben, der Alternativtext des Bildes ist neu. Alle Ansichten und Belege sind mit ihren Erzeugern neu erzeugt.

Fall 4 liegt schon im Ordner `../physics-course-boundary-core-2026-12-06/`. Dieser Ordner ist neu, damit dessen Belege unverändert bleiben. Die Fälle 7 und 8 waren mit Fall 6 im Paket KK2 gebaut (Zweig `wip/physik-kursgrenze-kern-7-8`, Kopf `460caf2332`). Ein Review fand dort, dass beide Ziele weiter über eine Kette Inhalt des Leistungskurses voraussetzen. Sie folgen deshalb in einem späteren Paket zusammen mit den Fällen 1 bis 3. Nur Fall 6 ist hier gebaut. Die Aufgabe `b585ff81` bleibt unverändert, denn ihre Folgekorrektur gehörte zu Fall 8.

## Katalogänderung

Die Zeilennummern beziehen sich auf die hessische Extraktion `curricula/DE/Gymnasium/input/HE/upper-secondary/source-extraction/DE_HE_PHYSIK_SEKII_KC2024.source-extraction.json`. Das Ziel selbst hat keine hessische Zeile.

| Ziel (GK+LK) | `requires` vorher | `requires` jetzt | Hessische Quelle der entfallenen Ziele |
|---|---|---|---|
| `ef0f2391` Kondensator und Spule im Wechselstromkreis analysieren | `330808f6`, `38e0ff49`, `73b309ed` (alle nur LK), `5f97952e`, `58d2f963` | `5f97952e` Zeigerdarstellung sinusförmiger Größen (Physik), `58d2f963` Kettenregel für transformierte Sinusfunktionen (Mathematik) | 2983 „Aufstellen der Differenzialgleichung für die Entladung eines Kondensators …“, 2957 „mathematische Herleitung … über die Flächenladungsdichte im Plattenkondensator“, 2905 „Polarisation bei Nichtleitern, Dielektrikum“ (alle Q1.1, LK) |

**Vollständige Hülle.** Gezählt sind alle Ziele, die `ef0f2391` direkt oder über andere Ziele verlangt, in Physik und Mathematik. Vorher waren es 135 Ziele, sechs davon nur im Leistungskurs: `330808f6`, `38e0ff49`, `73b309ed`, `e3bce51c`, `09f2cdbd` (Physik) und `ae5010cc` (Mathematik). Jetzt sind es 128 Ziele, keines nur im Leistungskurs. Das einzige Ziel, das `ef0f2391` verlangt, ist `e413a352` „Frequenzabhängige Schaltungen und Filter untersuchen“ (GK+LK). Seine Hülle hat jetzt 137 statt 144 Ziele, ebenfalls keines nur im Leistungskurs. Keine Aufgabe deckt `ef0f2391` oder verlangt es.

Die R3-Befunde des Physikkatalogs sind vorher und nachher dieselben fünf (`0f5346d6`, `4a58df57`, `6ea3fb3c`, `78f5003e`, `dd99528a`). Keine Aufgabe ändert ihre Deckung.

### Neue Beschreibung

Der Text des KK2-Pakets („… aus den Bauteilgleichungen durch Ableiten …“) erhielt in einer neuen Beschreibungsprüfung zweimal „revise“. Beide Lesungen bemängelten dasselbe: Das gesicherte Vorwissen enthält die Bauteilgleichungen nicht, der Text muss sie also bereitstellen. Lesung B schlug vor, sie als gegeben zu nennen, Lesung A nannte sie als Formeln. Der Koordinator hat am 7. Dezember 2026 Möglichkeit A gewählt, mit den Formeln im Text:

| | Text |
|---|---|
| vorher | Die lernende Person kann Amplitudenverhaeltnisse und Phasenbeziehungen zwischen Spannung und Stromstaerke fuer Kondensator und Spule im Wechselstromkreis aus differentiellen Zusammenhaengen erschliessen und mit Zeigerdiagrammen beschreiben. |
| jetzt | Die lernende Person kann für einen idealen Kondensator und eine ideale Spule bei sinusförmigen Spannungs- und Stromverläufen aus den gegebenen Bauteilgleichungen $i = C\,\frac{\mathrm{d}u}{\mathrm{d}t}$ und $u = L\,\frac{\mathrm{d}i}{\mathrm{d}t}$ durch Ableiten das Verhältnis von Spannungs- zu Stromamplitude sowie Betrag und Richtung der Phasenverschiebung des Stroms gegenüber der Spannung herleiten und beides in Zeigerdiagrammen darstellen. |

Die englische Fassung trägt dieselben Formeln. Die Formeln stehen in TeX; die Obergrenze in `scripts/config/formula-typesetting-bounds.json` hält (Abschnitt „Läufe“).

**Offener Punkt C.** Die Ableitungsform von Kondensatorstrom und Selbstinduktion könnte ein eigenes Ziel des Grund- und Leistungskurses werden. `ef0f2391` würde es dann direkt verlangen, und die Vorgabe im Text entfiele. Heute erklärt `37f28bc4` „Selbstinduktion und Induktivität“ die Selbstinduktion nur phänomenologisch, und das RC-Ziel `330808f6` (nur LK) arbeitet mit $Q = CU$. Vor einem solchen Ziel ist die Quellenlage in allen Ländern zu zählen. Der Punkt ist nicht Teil dieses Pakets.

### Alternativtext des Bildes

Der bisherige Alternativtext gab nur Titel und Beschreibung wieder. Der neue beschreibt das Bild: links Kondensator an einer Wechselspannungsquelle mit Zeigerdiagramm, Stromzeiger senkrecht nach oben, plus 90 Grad, „I vor U“, darunter der kapazitive Blindwiderstand; rechts dasselbe für die Spule mit Stromzeiger nach unten, minus 90 Grad, „I nach U“, darunter der induktive Blindwiderstand. Das Bild selbst ist unverändert. Die Bildfreigabe im Visualisierungs-QA-Ledger ist an die Bildbytes gebunden und bleibt.

## Vorwissen (`knowledge-context --full`)

Für `ef0f2391` sind auf dem Ausgangsstand `22987edff2` 132 Ziele gesichert, auf diesem Stand 125. Es entfallen `330808f6`, `38e0ff49`, `73b309ed`, `e3bce51c`, „Auf- und Entladen eines Kondensators“, „Methode: Lösungsansatz für DGL (Exponentialfunktion)“ (`09f2cdbd`) und „Kettenregel beim Ableiten anwenden (LK)“ (`ae5010cc`). Nichts kommt hinzu. Erhalten bleiben die Kapazität, die Selbstinduktion, die Stromstärke als Ladungsrate, die Zeigerdarstellung und die Kettenregel des Grundkurses. Den Rest liefert der Text selbst, weil er die Bauteilgleichungen vorgibt.

`e413a352` braucht keine Differenzialgleichung des RC-Kreises. Für `ef0f2391` gibt es keine Karten (kein `originGoalIds`).

## Rollen in den Ansichten

Gezählt ist je Ansicht, ob ein Ziel reguläres Ziel (Z), Vorbereitung (V) oder nicht Teil der Lernbasis (∅) ist. Grundlage sind die erzeugten Ansichten, so wie das Backend sie projiziert. [Zählung ohne Kursregel](role-changes.actual.json) · [Zählung mit der Kursregel](role-changes-course-rule.actual.json)

- **Ohne Kursregel** (Projektion vor Pull Request #398): **128 Rollen in 32 Ansichten**, alle V → ∅. Es sind `330808f6`, `38e0ff49`, `73b309ed` und `e3bce51c` in je 32 Grundkursansichten: alle Länder außer Baden-Württemberg und Bayern, dazu die bundesweite Familie. In Hessen sind es `de-he-gk`, `de-he-gk-g8`, `de-he-gk-g9` und `de-he-sekii-gk`.
- **Mit der Kursregel** (Pull Request #398: eine Aufgabe gehört nur zum Kurs, wenn alles, was sie verlangt, zum Kurs gehört): **192 Rollen in denselben 32 Ansichten**, alle V → ∅. Dazu kommen `09f2cdbd` (Physik) und `ae5010cc` (Mathematik) in je 32 Ansichten. Die Kursregel ist über die Merges von `main` (`0c60f9ba5e`, `f5b74c3f7a`, `3de28afb5c`) auch in diesem Zweig; so liest das Backend dieses Zweigs die Ansichten.

Beide Zählungen gelten unverändert auf dem gemergten Stand: `main` ändert seit der Merge-Basis weder einen Katalog noch eine Physikansicht noch die Zuordnungen, und die Funktionen des Dashboards, die die Zählung nutzt, sind dieselben.

## Ansichten

63 der 90 Physikansichten ändern ihre Bytes. Gleich bleiben 27: die Ansichten von Baden-Württemberg, die Grund- und Mittelstufenansichten Bayerns, die Leistungskurs- und Mittelstufenansichten der bundesweiten Familie, die Leistungskurs- und Mittelstufenansichten Hessens sowie die Leistungskursansichten von Hamburg, Niedersachsen, Nordrhein-Westfalen, dem Saarland und Thüringen.

| Art der Änderung | Zahl | Ansichten |
|---|---:|---|
| Die vier Kondensatorziele verlieren ihren Vorbereitungsort. | 14 | 13 Mittelstufenansichten, `de-de-gym-physics-gk` |
| Ebenso, dazu rückt ein bestehender Lernort unter „Schwingungsgleichung lösen“ (`b2fb9a25`). | 13 | stufenübergreifende Grundkursansichten von Brandenburg, Berlin, Bremen, Hamburg, Mecklenburg-Vorpommern, Niedersachsen, Nordrhein-Westfalen, Rheinland-Pfalz, Schleswig-Holstein, dem Saarland, Sachsen, Sachsen-Anhalt und Thüringen |
| `09f2cdbd` erhält einen eigenen Vorbereitungsabschnitt `physics-context-acquisition-09f2cdbd-…`. Bisher lag sein Lernort beim RC-Ziel `330808f6`. | 12 | Oberstufen-Grundkursansichten derselben Länder außer dem Saarland |
| Die vier Abschnitte `physics-context-acquisition-{330808f6,38e0ff49,73b309ed,e3bce51c}-…` entfallen. | 2 | `de-sl-sekii-gk`, `de-de-gym-sekii-physics-gk` |
| Der Abschnitt „Notwendige Grundlagen“ unter Induktion entfällt (Entscheidung D4 unten). | 3 | `de-he-gk`, `de-he-gk-g8`, `de-he-gk-g9` |
| Nur Lernorte bestehender Verweise rücken. | 7 | `de-he-sekii-gk`, `de-hb-lk`, `de-hb-sekii-lk`, `de-sn-lk`, `de-sn-sekii-lk`, `de-st-lk`, `de-st-sekii-lk` |
| Nur Reihenfolgeangaben (`childOrder`). | 12 | Leistungskursansichten von Brandenburg, Berlin, Bayern, Mecklenburg-Vorpommern, Rheinland-Pfalz und Schleswig-Holstein |

In `de-de-gym-sekii-physics-gk` öffnet der Erzeuger zusätzlich den Cluster „Kondensator“ unter „Elektrisches Feld › Potenzial und Kondensator“ (`physics-open-8fca14c7-…`). Die vier Kondensatorziele stehen dort im Baum, gehören im Grundkurs aber nicht zur Lernbasis (siehe Rollen). Die genauen Verweise je Ansicht stehen im [Beleg der Referenzorte](reference-place-successor.actual.json).

**Wegfallende Abschnittskennungen.** Ein gespeicherter Plan kann einen Abschnitt als Fokus halten. Drei Fälle verlieren hier ihre Kennung:

- `physics-required-preparation-he-physics-topic-b2b74d0a-…` in den drei hessischen Grundkursansichten. Ihn erzeugte die Funktion `retain_q2_induction_preparation` in `scripts/generate_hessen_physics_stage_views.py` genau für die vier Kondensatorziele. Nach Fall 6 findet sie nichts mehr zu halten und läuft leer. Sie ist nicht gelöscht.
- `physics-context-acquisition-330808f6-…`, `…-38e0ff49-…`, `…-73b309ed-…` und `…-e3bce51c-…` in `de-sl-sekii-gk` und `de-de-gym-sekii-physics-gk`.

Für alle gilt dieselbe Regel: Entscheidung D4 zusammen mit E (siehe „Gespeicherte Lernpläne“). Ein gespeicherter Block, von dem nichts übrig bleibt, macht den Plan veraltet. Nach der Wiederherstellung aus einer Sicherung steht der Standardfokus des Fachs. Gemessen sind nur die hessischen Profile. Für das Saarland und die bundesweite Familie gibt es keine gespeicherten Testpläne, dort ist nichts gemessen.

**Hinzukommende Kennungen.** `physics-context-acquisition-09f2cdbd-…` in 12 Ansichten und `physics-open-8fca14c7-…` in `de-de-gym-sekii-physics-gk` sind neu. Gespeicherte Pläne kennen sie noch nicht.

## Abgeleitete Belege

- **Mathematikbindung** `app/scripts/config/math-foreign-acquisition-demand-v2.json`: mit dem Erzeuger erneuert. 63 Ansichts-Hashes ändern sich, jeder Bedarfsort bleibt.
- **Semantikarten-Ledger** `physik.semantic-kinds.json`: der Fingerabdruck von `ef0f2391` ist erneuert. Der Pfeilentscheid behält seine Einstufung („nicht erforderlich“, Darstellungsart Zeiger) und zeigt auf einen [Nachfolgebeleg](directed-quantity-arrow-decisions.successor.actual.json), der den neuen Lehr- und Materialvertrag bindet. Die Erstprüfung des Verständnisnachweises hat die Einstufung unter dem neuen Text bestätigt: Zeigerdiagramme zeigen Amplituden und zeitliche Phasenlagen, keine Pfeile gerichteter Größen im Ortsraum.
- **Pfeilprüfung:** Beim [K4-Beleg](k4-current-offer.successor.actual.json) und bei den [Pfeil-Verbrauchern](arrow-consumers.successor.actual.json) ändern sich nur Hashes. Die Zeiger stehen in `scripts/config/physics-arrow-current-receipts.json`.
- **[Referenzorte](reference-place-successor.actual.json):** Nachfolger des Belegs von Fall 4 für 63 Ansichten. Beide Tests spielen die Kette wieder ab (`scripts/test_generate_laender_physics_stage_views.py`, `app/scripts/testPhysicsGoalBookInputs.ts`). Der Python-Test prüft weiter, dass die vier Kondensatorziele und `09f2cdbd` im hessischen Leistungskurs in Q1 liegen und dort sichtbar sind.
- **W1-Lesart** (`app/scripts/testPhysicsGoalBookInputs.ts`): Physik-, Mathematik- und Ledgerzeilen mit Beweis: vorher 679/1182/861, jetzt 678/1182/860. Die Zielzeile und der Ledgereintrag von `ef0f2391` verlassen den Beweis, zusammen vorher 349, jetzt 351. Ungebunden bleiben 22. Keine Bewertungsnutzlast ändert sich: 238 unverändert, 1 mit Nachfolgebeleg, wie vorher; `scripts/config/w1-scored-payload-successors.json` bleibt unverändert. Die Kette des Tests spielt die Ansichten über den Stand vor Fall 6 zurück.
- **Visualisierungs-QA-Ledger** `physik.qa.json`: neu erzeugt.
- **Begründungsberichte der Quellen:** `app/public/data/goal-source-rationales-physics-public.json` neu erzeugt.

## V9, Beschreibung, Verständnisnachweis

**V9.** Das eingefrorene Register (`curricula/DE/Gymnasium/provenance/prerequisite-reduction-proof-registry.json`) ist unverändert. `ef0f2391` hatte eine aktive Übernahme. V9 bindet den ganzen Zielkörper, deshalb ist sie jetzt nicht mehr aktiv. Aktiv sind vorher 94 und nachher 93 der 156 Physikeinträge, insgesamt 1229 und 1228. [V9-Bindung](v9-current-binding.actual.json)

Nach dem Verfahren von H5 binden die aktuelle Beschreibungsprüfung und der aktuelle Verständnisnachweis den neuen Zielkörper mit seinen neuen Voraussetzungen.

**Beschreibung.** Zwei Batches unter `curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-07/`, je zwei blinde Lesungen (A: gpt-6.2-astra, B: gpt-6.2-sol):

| Batch | Text | Lesungen | Synthese |
|---|---|---|---|
| `physik-kursgrenze-fall6-20261207` | Text aus KK2 | revise / revise | keine; zwei Lesungen „revise“ lassen sich nicht als `keep_current` zusammenführen |
| `physik-kursgrenze-fall6-gegeben-20261207` | Text mit gegebenen Bauteilgleichungen | keep / keep | `keep_current` |

Der zweite Prüfindex löst den alten Eintrag in `…/2026-10-17/existing-math-prerequisites-current-v1/resolution-index.json` ab. Der Ablöseeintrag steht in `curricula/DE/Gymnasium/quality/deep-understanding-rollout/de-gymnasium-math-physics.config.json`. Die Lesungen des zweiten Batches prüften auch, ob der Text atomar, prüfbar und durch die Hülle getragen ist und ob das Ableiten von Sinus und Kosinus und die Zeigerdiagramme dazugehören. Beide bejahten das. Lesung B hält ausdrücklich fest, dass das Induktionsgesetz in Ableitungsform nicht als Vorwissen nötig ist, weil der Text die Gleichungen vorgibt.

**Verständnisnachweis.** Die Erstprüfung (gpt-6.2-sol) verwarf das bisherige Profil. Es verlangte eine eigenständige Angabe der Bezugsrichtungen und die Abgrenzung gegen eine entgegengesetzt orientierte induzierte Spannung, beides über den neuen Text hinaus. Beim Kondensator verlangte es nur das umgekehrte Verhältnis, Strom- zu Spannungsamplitude, und die Darstellung der Amplituden im Zeigerdiagramm war nicht abgesichert. Sie schlug ein überarbeitetes Profil vor. Die zweite, unabhängige Prüfung (gpt-6.2-astra) nahm es mit drei Korrekturen an: In beiden Fällen stehen beide Bauteilgleichungen zur Wahl, und die lernende Person begründet, welchen Verlauf sie ableitet. Der Nachweis liegt in `curricula/DE/Gymnasium/quality/goal-evidence/2026-12-07/physik-kursgrenze-fall6-20261207/`:

- `current-ba821cf968279934` ist die aktuelle Einzelprüfung von `ef0f2391`.
- `retained-5a0a807e3d3982b4` behält die übrigen 8 Zeilen der bisherigen Konfiguration `…/2026-12-01/physics-he-sekii-p3-image-evidence-20261201-b02-v1/retained-0b56ed33fb2d5f23` mit unveränderten Bytes.
- [Nachfolge des Profils](../../goal-evidence/2026-12-07/physik-kursgrenze-fall6-20261207/profile-successions.actual.json) · [unabhängige Prüfung](../../goal-evidence/2026-12-07/physik-kursgrenze-fall6-20261207/independent-profile-review.actual.json) · [native Prüfung](../../goal-evidence/2026-12-07/physik-kursgrenze-fall6-20261207/native-positive-evidence-check.actual.json): 0 blockierende Befunde.
- Jedes Urteil bindet seine tatsächliche Eingabe. Die zweite Prüfung las `profile-packets/ef0f2391-….revision-check.json`; ihr Eintrag nennt dessen Digest als `revisionCheckSha256`. Die Erstprüfung las `profile-packets/ef0f2391-….json`; ihr Digest steht unter `proposal.packetSha256`.

**Atomarität und Karten.** Die Einträge in `semantic-atomicity/canonical-physics-full.review.jsonl` und `memory-card-review/canonical-physics-full.review.jsonl` sind wie im Commit `0072f46d6f` erneuert, nach einer Prüfung des neuen Texts (gpt-6.2-astra, nur lesend): atomar, keine Karte nötig.

**Vertiefte Prüfung.** Physik ist streng vollständig: 497 von 497 Zielen, ohne Befund. Der Bericht des Ausgangsstands im selben schlanken Baum hat für jedes Fach dieselben Zahlen. Er unterscheidet sich nur in den aktiven Übernahmen aus V9: 1229 vorher, 1228 nachher. [Vertiefte Prüfung](deep-understanding-current.actual.json)

## Gespeicherte Lernpläne

Für Fall 4 wurden auf dem Ausgangsstand 152 Planblöcke angelegt, in acht hessischen Profilen: Oberstufe G9 sowie stufenübergreifend G8, G9 und ohne Dauer, jeweils Grundkurs und GK+LK. Diese Blöcke sind hier zweimal wieder eingespielt:

- auf Fall 6 allein, mit dem Backend dieses Zweigs;
- auf Fall 6 mit E, mit dem Backend eines lokalen Wegwerf-Merges von `22987edff2` mit E (`8b83d1b0e1`). Der Merge ist nur ein Baum aus `git merge-tree --write-tree` und lief ohne Konflikt; kein Commit, kein Zweig. Die Vertragsdateien, die E außerhalb des Backends anlegt, sind schreibgeschützt überlagert.

Katalog, Ansichten und Bindungen sind in beiden Läufen die dieses Zweigs. Verglichen werden dieselben sechs Felder wie bei Fall 4 gegen den Lauf auf dem Ausgangsstand, der 152 von 152 bestand. [Planvergleich](plan-replay.actual.json)

| | Fall 6 allein | Fall 6 mit E |
|---|---:|---:|
| bestehen | 92 | 146 |
| scheitern | 60 | 6 |
| davon Blöcke mit den vier Kondensatorzielen | 60 | 6 |
| GK+LK-Blöcke unverändert | 72 von 72 | 72 von 72 |

Das Ergebnis ist Block für Block dasselbe wie bei den Fällen 6 bis 8 zusammen (Paket KK2). Mit E liest der Plan hier nur `c5413852` und `8c97c234` nicht mehr aus; sie gehörten zu den Fällen 7 und 8.

**Fall 6 allein.** Jeder gescheiterte Block ist ein Grundkursblock und hält alle vier Kondensatorziele. Er wird als veraltet gelesen, weil diese Ziele den Umfang des Grundkurses verlassen haben. Das sind 17 Blöcke in jedem der drei stufenübergreifenden Grundkursprofile und 9 in der Oberstufe G9.

**Fall 6 mit E.** E liest ein Ziel, das den Lernumfang verlassen hat, wie ein ausgesondertes Ziel (Entscheidung des Product Owners vom 7. Dezember 2026). Von den 60 Blöcken bestehen damit 54, und der Fortschrittszähler zählt genau die Ziele ohne die ausgelesenen. Die übrigen sechs Blöcke enthalten nur die vier Kondensatorziele. Ihr Fokus ist der Abschnitt „Notwendige Grundlagen“ unter Induktion, den Fall 6 in den drei stufenübergreifenden hessischen Grundkursansichten entfernt. Von einem solchen Block bleibt nichts übrig, und der Plan ist wie von E vorgesehen veraltet. Die Wiederherstellung aus der Sicherung hält den gespeicherten Block. Gescheitert ist nur die Prüfung des Fokus danach: Ein Fokus, den die Projektion nicht mehr kennt, wird beim Einspielen durch den Standardfokus des Fachs ersetzt (`bf980fff`, Physik; `revalidatePlannedGoalsForProjectedScope`, auf beiden Ständen derselbe Code).

Mit E liest der Plan in 56 bestehenden Grundkursblöcken außerdem 1 bis 59 weitere Ziele aus. Eines davon, `09f2cdbd`, verlässt den Grundkurs erst mit Fall 6 unter der Kursregel aus #398. Die übrigen 58 nimmt die Kursregel schon auf dem Ausgangsstand heraus. Das ist eine Wirkung von E, nicht von Fall 6, denn der Vergleichslauf des Ausgangsstands lief ohne E.

**Auf dem gemergten Stand mit E** (`94300b1cd6`, E mit #426 auf `main`): Die 152 Blöcke sind mit dem Backend dieses Zweigs noch einmal eingespielt, nun mit E in seiner endgültigen Fassung. 146 bestehen. Gegenüber dem Lauf „Fall 6 mit E“ oben ist das Block für Block dasselbe: dieselben ausgelesenen Ziele in allen 152 Blöcken, dieselben verglichenen Felder. Die sechs Blöcke „Notwendige Grundlagen“ bestehen jetzt Wiedergabe, Sicherung und Fokusprüfung nach D4. Nur der anschließende Messschritt `resolveLearningPlanGoalIds` auf ihren Abschnitt antwortet mit 400, denn den Abschnitt gibt es nicht mehr. Der Testfall des Zweigs ruft diesen Schritt nach D4 nicht mehr auf.

**Hessischer Q2-Schnitttest** (`hessianQ2CutKeepsHistoricalPlanSelections`, elf Blöcke aus `backend/src/test/resources/fixtures/he-physics-q2-before-cut-20261204.json`): ohne E und mit E je 10 von 11. Rot ist beide Male `GK,preparation`, der Block „Notwendige Grundlagen“ mit dem Ziel `e3bce51c`. Ohne E wird er als veraltet gelesen, mit E scheitert die Prüfung des Fokus nach der Wiederherstellung, aus demselben Grund wie die sechs Blöcke oben. Auf dem gemergten Stand mit E und der D4-Anpassung (Abschnitt „Entscheidung D4“) sind es 11 von 11.

**Ein aktives Ziel außerhalb eines Plans.** Hat eine lernende Person im Grundkurs eines der vier Kondensatorziele als aktives Ziel, kann es beim nächsten Aufruf der Frontier entfallen, auch ohne Plan (`backend/src/main/java/com/skillpilot/backend/service/LearnerService.java`, um Zeile 11108). Das ist nicht gemessen.

**Reihenfolge zweier Tage.** Bei den Fällen 4, 7 und 8 machte eine neue direkte Kante einen gespeicherten Zweitagesplan veraltet. Fall 6 entfernt nur Kanten und fügt keine hinzu. Eine solche Messung ist hier nicht nötig.

### Entscheidung D4: der entfernte Abschnitt „Notwendige Grundlagen“

Der Koordinator hat am 7. Dezember 2026 Möglichkeit A gewählt: Der Abschnitt bleibt entfernt, und der Testfall wird angepasst.

- Ein gespeicherter Plan, der nur aus dem Block „Notwendige Grundlagen“ besteht, ist nach Fall 6 veraltet, denn von ihm bleibt nichts übrig. So sagt es die Regel vom 24. November, und E bestätigt sie.
- Nach der Wiederherstellung aus der Sicherung steht der Standardfokus des Fachs. So behandelt das Backend schon heute jeden Fokus, den die Projektion nicht mehr kennt.
- Der Inhalt gehört nach Fall 6 nicht mehr in den Grundkurs. Ein leerer Abschnitt oder ein neues Verhalten des Backends brächte mehr Komplexität für einen Fall, der nur einzelne Pläne trifft.

Dieselbe Regel gilt für die vier `physics-context-acquisition-…`-Abschnitte in `de-sl-sekii-gk` und `de-de-gym-sekii-physics-gk` (Abschnitt „Ansichten“); gemessen ist nur Hessen.

E ist mit #426 auf `main` und über den dritten Merge in diesem Zweig. Danach ist der Testfall `GK,preparation` in `hessianQ2CutKeepsHistoricalPlanSelections` angepasst. Der Plan ist vor und nach dem Einspielen der Sicherung veraltet. Danach steht der Standardfokus `bf980fff` (Physik), die gespeicherten Blöcke bleiben unverändert, und der Fall endet dort. Der geteilte Helfer `replayHistoricalHessianBlock` erwartet einen ersetzten Fokus nur, wenn `LearnerService.learningPlanFocusResolves` für den gespeicherten Abschnitt `false` meldet. Jede andere Wiedergabe behält ihren Fokus wie bisher.

## Reifestufen

Die Statusdatei ist im schlanken Arbeitsbaum zweimal erzeugt: für den Ausgangsstand `22987edff2` und für diesen Stand. Für den Ausgangsstand waren dessen Bytes gebunden und die neuen Belegordner verborgen. Nur der Unterschied ist mit `git merge-file` auf die eingecheckten Dateien `docs/qa-ci/status/curriculum-quality-status.{json,md,de.md}` übertragen.

Der Unterschied:

- `ef0f2391` verlässt die Liste der V9-Bindung (siehe oben).
- Die Physik zählt 1712 statt 1715 `requires`, über alle Fächer sind es 11572 statt 11575.
- Der Zeitstempel ändert sich.

Reifestufen, Regeln und Geltungsbereiche bleiben gleich. **Physik bleibt M7.**

Die eingecheckten Dateien stammen aus einem anderen Lauf. Vor dem Zusammenführen wurde deshalb nur der Zeitstempel des Ausgangslaufs auf den eingecheckten gesetzt. Danach liefen alle drei Dateien ohne Konflikt durch.

Nach jedem der drei Merges von `main` (`0c60f9ba5e`, `f5b74c3f7a`, `3de28afb5c`) ist die Statusdatei im schlanken Baum noch einmal erzeugt. Sie gleicht jeweils der Erzeugung vor dem Merge bis auf den Zeitstempel. `main` hat die drei Dateien seit der Merge-Basis nicht geändert; sie bleiben deshalb, wie sie sind.

## Läufe

Alle Läufe liefen im schlanken Arbeitsbaum, zuerst auf dem Stand vor den Merges von `main` (`93ce669fde`), dann auf den gemergten Ständen `1de177a1a7` und `94300b1cd6` (Unterabschnitt „Gemergter Stand“).

**Curriculum-Schritte** (82; Logs außerhalb des Repositorys unter `tmp/kk-handover/ci/logs-k6/`): 80 grün, 2 rot.

- `test:deep-understanding-rollout` meldet „mathematik must retain M7“. Das ist ein Artefakt des schlanken Baums: Die Bilder der Mathematik fehlen dort, wie schon bei Fall 4. Der Bericht der vertieften Prüfung ist auf beiden Ständen für jedes Fach gleich, Physik 497 von 497 ohne Befund.
- `test:goal-book-pipeline` fand `pdfinfo` nicht, weil die Schrittliste die Umgebung nicht lud. Mit Umgebung wiederholt ist er grün.

`validate:graph`, `check:transitive-minimality`, `test:transitive-minimality`, `test:curriculum-maturity-floors`, `check_course_formulas.py`, beide Prüfungen der Beschreibungsbatches und `validate_schemas.py` sind grün.

**Backend:** `ClaudeV1CompletionRouteIntegrationTest` und 17 weitere Klassen, die Katalog, Ansichten und Pläne lesen, ohne E und mit E. Rot ist außer den Messfällen der Planwiedergabe nur `hessianQ2CutKeepsHistoricalPlanSelections` mit `GK,preparation` (Abschnitt „Gespeicherte Lernpläne“). Alle übrigen Tests der 18 Klassen sind grün, mit E auch `LearnerControllerIntegrationTest` (39 von 39). Ein voller Backendlauf ist nicht gemacht. Die Messmethoden gehören nicht zum Zweig.

### Gemergter Stand

`main` ist dreimal als Merge-Commit hereingeholt: `0c60f9ba5e` (MQ4, #420, #421, #424 und die Kursregel #398) in `dbe3ea210b`, dann `f5b74c3f7a` (#422, Gliederung der hessischen Mathematik-Mittelstufe) in `1de177a1a7`, dann `3de28afb5c` (E #426, #423, #425) in `94300b1cd6`. Alle drei Merges liefen ohne Konflikt. Der dritte ändert keine Datei unter `curricula/`. `main` ändert seit der Merge-Basis weder einen Katalog noch eine Physikansicht noch die Zuordnungen. Die Bindung `app/scripts/config/math-foreign-acquisition-demand-v2.json` ist auf `1de177a1a7` mit ihrem Erzeuger `scripts/generate_mathematics_foreign_acquisition_policy.py` neu erzeugt und bytegleich.

**Curriculum-Schritte** (82; Logs unter `tmp/kk-handover/ci/logs-k6m/`): 81 grün. Rot ist nur das Artefakt `test:deep-understanding-rollout` („mathematik must retain M7“). `test:goal-book-pipeline` lief diesmal mit Umgebung und ist grün.

**Backend auf `1de177a1a7`:** `ClaudeV1CompletionRouteIntegrationTest` mit der Planmessung, die 17 Klassen und sieben Klassen, die `main` geändert hat und die Physik lesen. 24 der 25 Klassen sind grün. Die Route-Klasse lief neben den Curriculum-Schritten und kippte ab dem 42. Messfall. Jeder Plan meldete dort „coverage unavailable“, danach scheiterte jedes `@BeforeEach` mit dem Status „unavailable“ (1057 Folgefälle).

Die Ursache: Der Schritt `test:stage-plan-materialization` legt mit `app/scripts/testCompositionViewEditorWrites.ts` kurz einen Ordner `.editor-write-test-*` im echten `curricula/DE/Gymnasium/composition-views` an. `CompletionProfileCatalog.verifyPinnedGeneration` prüft alle zwei Sekunden die Menge der Laufzeitdateien unter `curricula/`. Sieht es eine Änderung, schaltet es den Abschlusskatalog bis zum Ende der JVM ab. Das ist eine Störung durch den gleichzeitigen Lauf, kein Fehler von Fall 6 und keiner der Merges. Ein Backendlauf läuft deshalb nie neben den Curriculum-Schritten im selben Arbeitsbaum.

**Backend auf `94300b1cd6` mit der D4-Anpassung**, allein ohne Curriculum-Schritte. Gelaufen sind `ClaudeV1CompletionRouteIntegrationTest` mit der Planmessung sowie die Klassen, die die Merges berühren oder gespeicherte Pläne lesen:

- `CourseTaskScopeIntegrationTest`
- `LearnerLearningPlanServiceIntegrationTest`
- `LearnerLearningPlanServiceTest`
- `LearnerServiceTest`
- `PlanUnitEntryRestoreIntegrationTest`
- `LearnerControllerIntegrationTest`
- `LearningPlanFormerViewSectionIntegrationTest`
- `LearnerPlanningScopeServiceTest`
- `CoachSubjectContinuationIntegrationTest`

Alle Tests des Zweigs sind grün, auch `hessianQ2CutKeepsHistoricalPlanSelections` mit 11 von 11. Rot sind nur sechs Fälle der Planmessung (Abschnitt „Gespeicherte Lernpläne“). Die Messmethode gehört nicht zum Zweig.

## Dashboard

`p2-he-ph-2` (Hessen, Oberstufe), gemessen mit den Funktionen von `scripts/progress_dashboard.py` auf `22987edff2` und auf dem Commit dieses Pakets: `incourse` steigt von 474 auf 475 von 505. `placed` 114/116, `sized` 67/68, `ordered` 24/24 und `family` 505/505 bleiben. Der Zähler sieht nur direkte Kanten; die vollständige Hülle ist oben im Abschnitt „Katalogänderung“ geprüft.

Das Dashboard von `main` wendet seit #398 die Kursregel an. Mit diesem Code gemessen hat `main` 487 von 505 und der gemergte Stand 489, nach beiden Merges gleich (`0c60f9ba5e` und `dbe3ea210b`, `f5b74c3f7a` und `1de177a1a7`). Der dritte Merge ändert weder eine Curriculum-Datei noch das Dashboard. Über alle Physikansichten verlassen genau zwei Ziele die Liste „über den Kurs hinaus“: `ef0f2391` (Fall 6) und `6f896466` „Sterntypen und Entwicklung“. Das zweite ist Fall 4 (`0f0df0b44f`); er liegt in der Basis dieses Zweigs und ist noch nicht auf `main`. Die übrigen Zähler bleiben.
