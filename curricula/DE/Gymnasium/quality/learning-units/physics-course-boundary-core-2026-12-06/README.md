# Physik · Kursgrenze im Kern, Fall 4

Das Ziel „Sterntypen und Entwicklung“ (`6f896466`) gehört zu Grund- und Leistungskurs. Bisher verlangte es direkt das Hertzsprung-Russell-Diagramm (`206fe51d`), ein Ziel nur des Leistungskurses. Eine Person im Grundkurs musste dadurch Inhalt des Leistungskurses als Vorbereitung lernen. Dieses Paket ändert die `requires` dieses einen Ziels im kanonischen Physikkatalog. Als Folge streicht es das HR-Diagramm aus der Deckungsangabe einer Klausuraufgabe (Abschnitt „Folgekorrektur“). Zieltexte, Tags und Ziele bleiben unverändert. Alle Ansichten und Belege sind mit ihren Erzeugern neu erzeugt.

Das Paket „Kursgrenze im Kern“ umfasste sieben Fälle. Hier ist nur Fall 4 gebaut. Die Fälle 1 bis 3 sind nicht gebaut, die Fälle 6 bis 8 sind zurückgestellt (Abschnitt „Zurückgestellt“).

## Katalogänderung

Die Zeilennummern beziehen sich auf die hessische Extraktion `curricula/DE/Gymnasium/input/HE/upper-secondary/source-extraction/DE_HE_PHYSIK_SEKII_KC2024.source-extraction.json`. Genannt sind die Zeile des `sourceText`, das Halbjahr und das Kursniveau.

| Ziel (GK+LK) | `requires` vorher | `requires` jetzt | Hessische Quelle |
|---|---|---|---|
| `6f896466` Sterntypen und Entwicklung | `206fe51d` Hertzsprung-Russell-Diagramm (nur LK) | `50877233` Kernspaltung und Kernfusion qualitativ beschreiben, `af5dfdbc` Aufbau des Sonnensystems (beide GK+LK) | Das Ziel ist nur über zwei LK-Zeilen belegt: 7767 „Sterntypen, Sternentstehung und -entwicklung“ und 7793 „Hauptreihensterne Lebenszyklus eines Sterns“ (beide Q4.6, LK). Das HR-Diagramm hat keine hessische Zeile. Die neuen Voraussetzungen haben je eine Zeile: 6701 „Kernreaktionen, Kernspaltung, Kernfusion (Präsentation)“ (Q4.3, GK_LK) und 7429 „Sonne, Planeten, Kometen“ (Q4.6, GK_LK). |

**Warum diese Kanten.** Ohne `206fe51d` hätte `6f896466` keine Voraussetzung. Der Zieltext vergleicht Entwicklungswege nach der Anfangsmasse. Die qualitative Kernfusion liefert dafür die Energiequelle der Sterne, das Sonnensystem die Sonne als Bezugsstern. Das HR-Diagramm braucht der Text nicht.

Die beiden Lesungen der Beschreibungsprüfung und die Prüfung des Verständnisnachweises bestätigen das (siehe unten). Die Prüfung des Verständnisnachweises merkt an, dass `af5dfdbc` als ganze Voraussetzung breiter ist als nötig: Planeten- und Kometenbahnen braucht das Ziel nicht. Das ist ein Hinweis, kein Befund.

`validate:graph`, `check:transitive-minimality` (0 Befunde) und `validate_schemas.py` laufen grün.

### Folgekorrektur: Deckungsangabe der Q4-Klausuraufgabe

Die Klausuraufgabe „Q4-Klausuraufgaben Physik selbstständig lösen“ (`4a58df57`, GK+LK) führte das HR-Diagramm `206fe51d` in `examData.coveredGoalIds`. Ihr einziger Voraussetzungsweg dorthin lief über `6f896466`. Nach der neuen Kante hätte sie Deckung für ein Ziel beansprucht, das sie weder direkt noch transitiv voraussetzt. Das verletzt die Regel R3.

**Geprüft:** Aufgabentext, Musterlösung und Bewertungsschritte sind allgemein gehalten: Modelle darstellen, Materialdaten auswerten, Ergebnis deuten, Anwendung bewerten. Keiner der Teile verlangt das Einordnen von Sternen nach Leuchtkraft und Temperatur oder das Lesen des HR-Diagramms. Eine unabhängige Prüfung (Codex, nur lesend) kommt zum selben Ergebnis: Die Aufgabe prüft das HR-Diagramm nicht. Die Streichung ist fachlich richtig, eine neue Leistungskurskante wäre unbegründet. [Prüfbeleg](task-coverage-successor.actual.json) · [Prüfpaket](review-packets/4a58df57-f791-502f-8b8d-9ba155e46035.json)

**Geändert:** `206fe51d` ist aus `coveredGoalIds` gestrichen, die Liste hat jetzt 59 statt 60 Einträge. `requires`, Aufgabentext, Musterlösung und Bewertung sind unverändert. Danach liegt jedes atomare Ziel der Deckungsangabe in der Voraussetzungshülle der Aufgabe.

**Neu gebunden ist alles, was am Körper der Aufgabe hängt:**

- **Semantikarten-Ledger:** Fingerabdruck erneuert. Der Pfeilentscheid behält seine Einstufung (nicht erforderlich, andere Darstellung). Er zeigt jetzt auf einen [Nachfolgebeleg](directed-quantity-arrow-task.successor.actual.json), der den neuen Lehr- und Materialvertrag bindet.
- **K4 und Pfeil-Verbraucher:** neu erzeugt, es ändern sich nur Hashes.
- **W1:** Der bewertete Aufgabeninhalt hat sich gegenüber dem eingefrorenen W1-Index geändert. `scripts/config/w1-scored-payload-successors.json` nennt dafür den Prüfbeleg.
- **V9:** Das Register enthält eine Übernahme für die Aufgabe. Sie war bis hierher aktiv. V9 bindet den ganzen Aufgabenkörper, deshalb ist sie jetzt nicht mehr aktiv. Die `requires` sind unverändert die geprüfte reduzierte Liste. Für die Aufgabe gilt nun die aktuelle Prüfung, wie bei jedem geänderten Ziel. Aktiv sind jetzt 94 von 156 Physikeinträgen und 1229 Übernahmen insgesamt, vorher 95 und 1230. Das Register selbst ist unverändert. [V9-Bindung](v9-current-binding.actual.json)

Die Prüfung nennt außerdem das Motivationsziel `70b358bf` („Vom Sand zum Smartphone“, ein Orientierungsziel) als Deckung außerhalb der Voraussetzungshülle. Das war schon auf dem Ausgangsstand so. Diese Korrektur lässt es unverändert.

## Vorwissen (`knowledge-context --full`)

Für `6f896466` steigt die Zahl der gesicherten Ziele von 3 auf 44: 43 kommen hinzu, 2 entfallen, netto 41 mehr.

- **Was entfällt:** `206fe51d` HR-Diagramm und `80c232f1` Achsen, Skalen und Einheiten lesen.
- **Was neu dazukommt:** 41 Mathematikziele, dazu der Atomaufbau („Kern und Hülle des Atoms qualitativ beschreiben“) und die Kernfusion (`50877233`).
- **Was bleibt:** das Sonnensystem (`af5dfdbc`). Es war schon vorher gesichert und ist jetzt direkte Voraussetzung.

Gegen den neuen Kontext gelesen sind die Aufgabe und die Ziele, die `6f896466` direkt verlangen:

- **Aufgabe „Q4-Klausuraufgaben Physik selbstständig lösen“ (`4a58df57`):** verliert `206fe51d` aus ihrer Voraussetzungshülle. Ihre Deckungsangabe ist deshalb korrigiert (Abschnitt „Folgekorrektur“).
- **„Hauptreihenzeiten mit der Masse-Leuchtkraft-Beziehung abschätzen“ (`946ecf7b`, 41 → 46):** verliert das HR-Diagramm. Der Text arbeitet mit der Masse-Leuchtkraft-Beziehung und einem Brennstoffmodell. Den Begriff „Hauptreihe“ braucht er ohne Diagramm. Das ist ein Hinweis, kein Fehler.
- **`69280706` und `e1b21fe9`:** gewinnen Vorwissen (4 → 45).

Für `6f896466` gibt es keine Karten.

## Rollen in den Ansichten

Gezählt ist je Ansicht, ob ein Ziel reguläres Ziel (Z), Vorbereitung (V) oder nicht Teil der Lernbasis (∅) ist. Grundlage sind die erzeugten Ansichten, so wie das Backend sie projiziert. [Zählung auf dem Stand von `main`](role-changes.actual.json) · [Zählung mit der Kursregel](role-changes-course-rule.actual.json)

**Auf dem Stand von `main`** ändert sich 1 Rolle in 1 Ansicht: `50877233` wechselt in `de-bw-sekii-lk` von ∅ zu V. In keiner anderen Ansicht ändert sich eine Rolle.

**Mit der Kursregel** ist es dieselbe eine Änderung. Gemeint ist die Regel aus Pull Request #398, die noch nicht auf `main` liegt: Eine Aufgabe gehört nur zum Kurs, wenn alles, was sie verlangt, zum Kurs gehört.

**Warum `206fe51d` in den Grundkursen nicht entfällt:** Es bleibt Vorbereitung in 36 Grundkursansichten. `da3169ae` (GK+LK) sowie `6a73cacc` und `3a4b2f86` (GK) verlangen es weiter direkt.

**Abgleich mit der Analyse von Codex:** Die Analyse strich für Fall 4 nur die Kante und zählte deshalb keine Rollenänderung. Die eine neue Vorbereitung kommt aus der neuen Kante auf `50877233`.

**Hessen:** Keine Rolle ändert sich, und kein Abschnitt kommt hinzu oder entfällt.

15 der 90 Physikansichten ändern ihre Bytes:

| Ansicht | Was sich ändert |
|---|---|
| `de-bw-sekii-lk` | Die neue Vorbereitung `50877233` mit Lernort im Abschnitt `physics-bw-q11-12-topic-6fae0fe421f4`. Die Vorbereitung `2a6703e0` zieht in denselben Abschnitt um (vorher `…-topic-ffc0099d847e`), dazu eine Reihenfolgeangabe. |
| `de-he-gk`, `de-he-gk-g8`, `de-he-gk-g9`, `de-he-sekii-gk`, `de-he-sekii-lk` | Nur die Reihenfolge (`childOrder`). Kein Eintrag und kein Abschnitt kommt hinzu, entfällt oder zieht um. In den vier Grundkursansichten folgt auf die „Notwendigen Grundlagen“ mit dem HR-Diagramm jetzt „Vertiefung: Sonne und Sternspektren“ statt „Sonne und Sterne“, denn nur noch die Vertiefung verlangt das Diagramm. In `de-he-sekii-gk` und `de-he-sekii-lk` ändert sich zusätzlich eine Reihenfolgeangabe unter Q4. |
| `de-de-gym-sekii-physics-gk`, `de-de-gym-sekii-physics-lk` | Nur eine Reihenfolgeangabe (`childOrder`). |
| `de-nw-sekii-gk`, `de-st-gk`, `de-st-lk`, `de-st-sekii-gk`, `de-st-sekii-lk`, `de-th-sekii-gk`, `de-th-sekii-lk` | Nur der Lernort der bestehenden Vorbereitung `50877233`. Er rückt vor, in den Ergänzungsabschnitt (`…-supplements-d145ce4f`), weil `6f896466` sie jetzt verlangt. |

## Abgeleitete Belege

- **Mathematikbindung** `app/scripts/config/math-foreign-acquisition-demand-v2.json`: mit dem Erzeuger erneuert. 15 Ansichts-Hashes ändern sich, jeder Bedarfsort bleibt.
- **Semantikarten-Ledger** `physik.semantic-kinds.json`: zwei Fingerabdrücke sind erneuert (`6f896466`, `4a58df57`). Der Pfeilentscheid von `4a58df57` zeigt auf seinen Nachfolgebeleg.
- **Pfeilprüfung:** Beim [K4-Beleg](k4-current-offer.successor.actual.json) und bei den [Pfeil-Verbrauchern](arrow-consumers.successor.actual.json) ändern sich nur Hashes. Die Zeiger stehen in `scripts/config/physics-arrow-current-receipts.json`.
- **[Referenzorte](reference-place-successor.actual.json):** Nachfolger des Belegs der Mittelstufe vom 5. Dezember für 15 Ansichten. Beide Tests spielen die Kette wieder ab (`scripts/test_generate_laender_physics_stage_views.py`, `app/scripts/testPhysicsGoalBookInputs.ts`).
- **W1-Lesart:** 679/1182/861 Zeilen behalten den Beleg (Physik/Mathematik/Ledger), 349 haben ihn verlassen, 22 sind ungebunden. Die zwei zusätzlichen sind die Katalog- und die Ledgerzeile der Klausuraufgabe `4a58df57`. Von den bewerteten Aufgabeninhalten sind 238 unverändert, einer hat einen Nachfolgebeleg (die Klausuraufgabe). Keine Zeugenbehauptung bleibt offen.

## V9, Beschreibung und Verständnisnachweis

**V9.** Das eingefrorene Register (`curricula/DE/Gymnasium/provenance/prerequisite-reduction-proof-registry.json`, SHA-256 `a48b52ca…`) ist unverändert. Es enthält für `6f896466` keinen Übernahmebeleg. Die Übernahme der Klausuraufgabe `4a58df57` ist seit der Folgekorrektur nicht mehr aktiv (Abschnitt „Folgekorrektur“). Aktiv sind vorher 95 und nachher 94 der 156 Physikeinträge. [V9-Bindung](v9-current-binding.actual.json)

Nach dem Verfahren von H5 binden die aktuelle Beschreibungsprüfung und der aktuelle Verständnisnachweis den neuen Zielkörper mit seinen neuen Voraussetzungen.

**Beschreibung.** Zwei unabhängige Lesungen ergaben beide „keep“. Die Synthese hält die Beschreibung (`keep_current`). Die Beschreibungsprüfung liegt in `curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-07/physik-kursgrenze-fall4-20261207/`. Ihr Prüfindex löst den Eintrag in `…/2026-09-14/batch-055-astro-current-descriptions-3-v1/resolution-index.json` ab. Der Ablöseeintrag steht in `de-gymnasium-math-physics.config.json`. [Beschreibung](description-successors.actual.json)

**Verständnisnachweis.** Eine unabhängige Prüfung ergab „accept“, das Profil ist unverändert. Sie liegt in `curricula/DE/Gymnasium/quality/goal-evidence/2026-12-07/physik-kursgrenze-fall4-20261207/`:

- `current-17907e2ded7a541c` ist die aktuelle Einzelprüfung für `6f896466`.
- `retained-f32b2f1583c2b6c9` behält die übrigen vier Zeilen der bisherigen Konfiguration `…/2026-12-02/physics-he-sekii-p3-image-evidence-20261202-b04-after326-v1/current-e208869942785642` mit unveränderten Bytes.

Beide Prüfungen haben 0 blockierende Befunde.

**Vertiefte Prüfung.** Physik ist streng vollständig: 497 von 497 Zielen, ohne Befund. Der Bericht ist in einem schlanken Arbeitsbaum erzeugt. Dort fehlen die Zielbilder von Mathematik, Chemie und Wirtschaft, deshalb zeigen diese Fächer zu wenige streng vollständige Ziele. Der Bericht des Ausgangsstands im selben Baum hat für jedes Fach dieselben Zahlen, Ziellisten und Befunde. Er unterscheidet sich nur in den aktiven Übernahmen aus V9: 1230 vorher, 1229 nachher, weil die Übernahme der Klausuraufgabe `4a58df57` entfällt. [Vertiefte Prüfung](deep-understanding-current.actual.json)

## Gespeicherte Lernpläne

Auf dem Ausgangsstand (`20593445cc`) wurden Planblöcke für acht hessische Profile angelegt:

- Oberstufe G9 sowie stufenübergreifend G8, G9 und ohne Dauer;
- jeweils Grundkurs und GK+LK.

Die Fokusse sind:

- die ganze Oberstufe, die auch die Sternziele enthält;
- Q1 und Q2;
- Abschnitte zum elektrischen Feld, zum Kondensator, zur Induktion und zum Wechselstrom;
- die Katalogcluster „Kondensator“ und „Induktion und elektromagnetische Schwingungen“.

Alle 152 Blöcke wurden auf dem Ausgangsstand und auf diesem Stand wieder eingespielt. Verglichen wurden sechs Felder:

- erfasste Ziele;
- Ziel;
- Angebot;
- Speicherung;
- Lesen, Sicherung, Wiederherstellung und Bearbeiten;
- Fortschrittszähler.

Ergebnis:

- Ausgangsstand: 152 von 152 bestehen.
- Neuer Stand mit der Folgekorrektur: 152 von 152 bestehen. Alle sechs Felder sind auf beiden Seiten gleich, und sie sind gleich wie im Lauf vor der Folgekorrektur.

Keiner dieser Blöcke veraltet. Mit Fall 4 verlässt kein Ziel die Lernbasis eines hessischen Kurses, deshalb ist das Feld `heldGoalsLeavingScope` des Vergleichs überall leer. Die vier Kondensatorziele, die erst mit Fall 6 den Grundkurs verlassen, sind mit Fall 6 zurückgestellt und hier nicht gezählt. [Planvergleich](plan-replay.actual.json)

Die 152 Blöcke enthalten je einen Abschnitt oder Cluster. Einen Plan aus mehreren fest datierten Blöcken erfassen sie nicht. Dafür gibt es die folgende Messung.

### Gegenbeispiel aus dem Review: Reihenfolge zweier Tage

Ein gespeicherter Plan im hessischen Oberstufen-Grundkurs (`de-he-gym-sekii-physics-gk`, G9) hat zwei fest datierte Einzelzielblöcke: `6f896466` „Sterntypen und Entwicklung“ am 7. Dezember, `50877233` „Kernspaltung und Kernfusion qualitativ beschreiben“ am 8. Dezember. Der Plan ist auf dem Ausgangsstand über den Plandienst des Backends angelegt und gespeichert, dann auf beiden Ständen wieder eingespielt. [Messung](plan-order-measurement.actual.json)

| | Ausgangsstand `20593445cc` | dieser Stand |
|---|---|---|
| Anlegen | gültig | – |
| Lesen am 7. und am 8. Dezember | gültig | **veraltet** |
| Sicherung und Wiederherstellung | gültig, Blöcke gleich | **veraltet**, Blöcke gleich |
| Unverändert neu speichern | gültig | **abgelehnt** (`LearningPlanPrerequisiteScheduleConflictException`, 400) |
| Nächstes planbares Ziel | `a4d4efe1` | keines |

Der Grund: `6f896466` verlangt jetzt `50877233`, liegt aber einen Tag davor. Die Leseregel kann Ziele nicht zwischen fest datierten Blöcken verschieben und liest den Plan als veraltet. Die gespeicherten Blöcke bleiben unverändert. Ein veralteter Plan legt nach der Regel vom 26. November keinen Prüfungsumfang fest, das gewöhnliche Lernen bleibt offen.

Die Leseregel ist nicht geändert. Ob ein gespeicherter Plan gültig bleibt, wenn eine Katalogkorrektur eine Voraussetzung hinzufügt, entscheidet der Product Owner. Die Umsetzung gehört dann ins Paket E.

## Reifestufen

Der Curriculum-Status wurde im selben schlanken Arbeitsbaum zweimal erzeugt, für den Ausgangsstand und für diesen Stand. Beide Ergebnisse sind gleich bis auf den Zeitstempel und eine Zahl der Regel CQR-001: Die verfassten und wirksamen `requires` steigen um eins, im Gymnasium von 11574 auf 11575 und in Physik von 1714 auf 1715. Grund: Eine Kante wurde durch zwei ersetzt.

Physik bleibt M7. Keine Reifestufe, keine Regel und kein Bereich ändert sich.

Die eingecheckten Statusdateien unter `docs/qa-ci/status/` sind nicht im schlanken Baum neu erzeugt, denn dort fehlen Bilder und Belege. Schon der dort erzeugte Ausgangsstand weicht in 126 Zeilen von der eingecheckten Datei ab.

Übertragen ist deshalb nur der Unterschied zwischen den beiden Läufen im schlanken Baum, als Dreiwegeübertragung mit `git merge-file`. Beim Ausgangslauf waren die Bytes des Ausgangsstands eingebunden und die drei neuen Belegordner verborgen. Der Zeitstempel ist wie im Paket MA vor der Übertragung angeglichen. Übertragen sind die vier Zahlen von CQR-001 und der Zeitstempel in allen drei Dateien. Es gab keinen Konflikt. Die Prüfung im vollständigen Baum (CI, „Verify committed curriculum quality status“) steht noch aus.

Nach der Folgekorrektur ist das Paar auf dieselbe Weise neu erzeugt. Der Ausgangslauf ist bis auf den Zeitstempel gleich wie zuvor. Neu im Unterschied ist nur die Liste der Ziele unter der V9-Bindung: 1229 statt 1230 Einträge, `4a58df57` fehlt. Übertragen ist diese Liste mit dem Zeitstempel, in JSON und in der Zeile „Review binding“ beider Markdown-Dateien, wieder ohne Konflikt. `check:curriculum-maturity-floors` besteht gegen die übertragene Datei.

## Zurückgestellt: Fälle 6 bis 8

Die Fälle 6 bis 8 liegen als lokaler Arbeitsstand auf dem Zweig `wip/physik-kursgrenze-kern-6-8` (Commit `e9afc114c4`):

| Fall | Ziel | Änderung |
|---|---|---|
| 6 | `ef0f2391` Kondensator und Spule im Wechselstromkreis | Die drei LK-Kanten entfallen. |
| 7 | `52b6722a` Quanteninterferometer | `c5413852` entfällt, `d2860d7f` kommt hinzu. |
| 8 | `b9fcbad4` Lokalität und Verschränkung | `8c97c234` wird durch `6031bed0` ersetzt. |

Zwei Punkte sind offen:

1. **Zieltexte.** Die Beschreibungsprüfung von `ef0f2391`, `52b6722a` und `b9fcbad4` endete in beiden Lesungen mit „revise“. Ohne neue Texte bleiben die drei offen, und Physik fiele von M7 auf M6. Die Texte kommen später als eigenes Paket zusammen mit diesen Kanten.
2. **Gespeicherte Grundkurspläne.** Mit Fall 6 veralten 60 von 152 wieder eingespielten hessischen Planblöcken, denn die vier Kondensatorziele verlassen den Umfang des Grundkurses. Ob ein gespeicherter Plan solche Ziele wie ausgesonderte Ziele liest, entscheidet der Product Owner. Der Zweig der Kursregel (#398) liest Ziele, die durch die Kursregel entfallen, bereits so.
