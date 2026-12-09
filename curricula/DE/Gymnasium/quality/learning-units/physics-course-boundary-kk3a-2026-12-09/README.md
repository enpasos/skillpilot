# Physik · Kursgrenze KK3 (a): eigene LK-Aufgabe für `c71315c1` und die Fälle 1 bis 3

Stand vom 9. Dezember 2026. Gebaut auf `c08b0bdbdb`, dem damaligen Kopf von `fix/physik-he-aufgabenkanten-428` (#428, PR #444). Während des Baus nahm #428 `main` mit Fall 9 der Mathematik auf; sein neuer Kopf `91009817cf` ist mit einem Merge-Commit eingemischt. Danach kam #428 als `3afb98816b` auf `main`, zusammen mit #446 und #447, die nur Tests und Agentendokumente ändern; `main` ist ebenfalls mit einem Merge-Commit eingemischt. Ausgangsstand der Vergleiche ist `91009817cf`; Kataloge, Ansichten und Backend-Code sind dort und auf `3afb98816b` gleich. Physikkatalog und Physikansichten sind auf `c08b0bdbdb` und `91009817cf` byte-gleich; was nur von ihnen abhängt, ist auf `c08b0bdbdb` gemessen und gilt unverändert. Gebaut nach `tmp/kk3-handover/bau-auftrag.md`, Abschnitte 0 bis 3 und 5 bis 9, mit den Entscheidungen E1 (Option 1) und E4 des Koordinators vom 9. Dezember 2026. Das sind Entscheidungen des Koordinators (Claude), keine des Product Owners.

Das Experimentierziel `c71315c1` „Interferenzphaenomene an Einzelspalt, Doppelspalt und Gitter experimentell untersuchen“ gehört nur zum Leistungskurs. Bisher verlangten drei Ziele beider Kurse es direkt. Damit zog jeder Grundkurs es als Vorbereitung in seinen Lernumfang, und der Leistungskurs hatte keine Aufgabe, die es prüft. Dieses Paket macht drei Dinge:

1. **Eigene Aufgabe.** `28c24066` „Prüfungsaufgabe: Interferenzmuster an Einzelspalt, Doppelspalt und Gitter untersuchen und dokumentieren“ prüft `c71315c1` als einziges Ziel. Sie steht im Katalog unter „Übungen Q3“ (`b47a2a23`), trägt nur `LK` und ist in den 36 Leistungskursansichten ein reguläres Ziel. Im Grundkurs gibt es sie nicht.
2. **Drei Kanten.** `2c6af966`, `4245c54f` und `e296aba6` verlangen `6270e558` „Interferenz am Doppelspalt“ statt `c71315c1`. `e296aba6` behält `dfa53498` „De-Broglie-Wellen“. Eine Kante auf `8ad305d2` kommt nicht dazu (E1, Option 1: nur mit Beleg, und es fand sich keiner).
3. **Ein geschärfter Text.** Beide blinden Lesungen der Beschreibung von `2c6af966` verlangten eine Revision. Der Text ist geschärft und in einem zweiten Stapel neu geprüft.

Alle abgeleiteten Dateien sind mit ihren Erzeugern neu erzeugt. Einzige Ausnahme ist der Reifestufen-Status: Im schlanken Arbeitsbaum ist nur der Unterschied zweier Erzeugungen übertragen (Abschnitt „Abgeleitete Belege“).

## Katalogänderung

| Ziel | Kurs | `requires` vorher | `requires` jetzt |
|---|---|---|---|
| `28c24066` Prüfungsaufgabe: Interferenzmuster an Einzelspalt, Doppelspalt und Gitter untersuchen und dokumentieren (neu) | LK | – | `c71315c1` |
| `2c6af966` Interferenzmuster und Intensitätsverteilungen bei Einzelspalt, Doppelspalt und Gitter beschreiben | GK, LK | `c71315c1` | `6270e558` |
| `4245c54f` Klassische Wellen, klassische Teilchen und Quantenobjekte am Doppelspalt vergleichen | GK, LK | `c71315c1` | `6270e558` |
| `e296aba6` Elektronenbeugung als Materiewellenexperiment auswerten | GK, LK | `dfa53498`, `c71315c1` | `dfa53498`, `6270e558` |

Dazu nimmt „Übungen Q3“ (`b47a2a23`) die neue Aufgabe in `contains` auf. Sonst ändert sich kein Ziel des Katalogs. Der Katalog hat ein Ziel mehr (alle Gymnasialkataloge 6712 statt 6711, `docs/legal/ai-transparency-inventory.json`).

**Text von `2c6af966`.** Vorher: „Die lernende Person kann die Struktur von Interferenzmustern und Intensitaetsverteilungen bei Beugung an Einzelspalt, Doppelspalt und Gitter beschreiben und idealisierte von realen Spalten endlicher Breite unterscheiden.“ Jetzt: „Die lernende Person kann Interferenzmuster und Intensitätsverteilungen bei der Beugung an Einzelspalt, Doppelspalt und Gitter beschreiben und beim Doppelspalt und Gitter den Einfluss endlicher Spaltbreite gegenüber dem Modell vernachlässigbar schmaler Spalte erläutern.“ Die englische Fassung folgt. Der Alternativtext des Zielbilds wiederholte den alten Zieltext; er beschreibt jetzt das Bild selbst (drei Felder mit Schirmbild und Intensitätsverlauf). Das Bild bleibt dasselbe.

## Die neue Aufgabe

Quelle: `curricula/DE/Gymnasium/assessments/physik/q3-interference-patterns-20261209-v1/` (Aufgabe, Protokolle, Rechnung, README des Autors). Der Inhalt ist die dritte Fassung aus `tmp/kk3-handover/aufgabe/`, unverändert übernommen. Neun Bewertungsschritte, 22 BE, bestanden ab 18,5 BE (84,1 %, unter der Grenze von 85 %). Die Aufgabe nennt `c71315c1` in `requires` und in `coveredGoalIds` als einziges Ziel.

Die erste unabhängige Prüfung galt der Fassung mit 16 BE und urteilte „nicht einbaufertig“ ([Auftrag](task-review/prompt.md), [Antwort](task-review/answer.md)). Die dritte Fassung setzt die Befunde um; ihr README ordnet jeden Befund zu.

**Freigabe** ([Freigabebeleg](task-marking/release.actual.json)): zwei unabhängige Bewertungen (`gpt-6.2-astra` und `gpt-6.2-sol`, beide ohne Kenntnis der versiegelten Erwartung) von zehn Bearbeitungen in Deutsch und Englisch. Jede Bewertung gibt in jedem Fall und jeder Sprache dasselbe Urteil wie die versiegelte Erwartung; sieben der zehn Bearbeitungen bestehen. Kein Schritt weicht um mehr als 0,5 BE ab. Die einzige Abweichung (B-G in S06, beide Bewerter) folgt der Bewertungsregel „Nachweise zählen an jeder Stelle der Bearbeitung“ und ist im Beleg erklärt.

**Pfeile.** Die Aufgabe zeichnet und liest keine Pfeile gerichteter Größen. Die Entscheidung ist neu und einzeln erfasst ([Entscheidungen](directed-quantity-arrow-decisions.successor.actual.json), [Verbraucher](arrow-consumers.successor.actual.json)).

## Ansichten

Die Ansichten führen Aufgaben einzeln auf. Ein neues Kind eines Katalogclusters erscheint deshalb in keiner Ansicht von selbst. Beide Erzeuger lassen die geprüfte eigene Aufgabe jetzt ausdrücklich zu (`REVIEWED_OWN_TASK_ADMISSIONS` und `admit_reviewed_own_tasks` in `scripts/generate_hessen_physics_stage_views.py`, aufgerufen auch von `scripts/generate_laender_physics_stage_views.py`). Die Zulassung prüft den Vertrag der Aufgabe (atomar, freigegeben, `requires` gleich `coveredGoalIds`, Elternknoten, Kurs `LK`). Sie nimmt die Aufgabe nur in eine Ansicht des Leistungskurses auf, in der `c71315c1` reguläres Ziel ist. In Hessen steht sie im geöffneten Abschnitt „Übungen Q3 und Q4“ hinter `e1abfda1`, in den bundesweiten Ansichten unter „Q3 Elektromagnetische Wellen und Quantenphysik“ im Abschnitt „Übungen“, in den Ländern in ihrem Übungsabschnitt, wohin die Länderregel jede Zielaufgabe nach dem stellt, was sie verlangt und prüft.

56 der 90 Physikansichten ändern ihre Bytes. Keine Abschnittskennung entfällt, keine kommt hinzu.

| Land | geänderte Ansichten | nur die Aufgabe | verschobene Zieleinträge |
|---|---:|---:|---:|
| BB | 4 | 0 | 20 |
| BE | 4 | 0 | 20 |
| BW | 5 | 2 | 4 |
| BY | 2 | 2 | 0 |
| HB | 2 | 2 | 0 |
| HE | 4 | 4 | 0 |
| HH | 2 | 2 | 0 |
| MV | 4 | 0 | 20 |
| NI | 2 | 2 | 0 |
| NW | 4 | 0 | 20 |
| RP | 4 | 0 | 32 |
| SH | 4 | 0 | 20 |
| SL | 5 | 1 | 34 |
| SN | 2 | 2 | 0 |
| ST | 2 | 2 | 0 |
| TH | 4 | 0 | 12 |
| bundesweit | 2 | 2 | 0 |
| zusammen | 56 | 21 | 182 |

„Nur die Aufgabe“ heißt: Die Ansicht ändert sich allein durch den Eintrag von `28c24066`. Die 36 Leistungskursansichten nehmen die Aufgabe auf, 21 davon ohne weitere Änderung.

**Abschnittsbedarf.** In 32 Ansichten von Brandenburg, Berlin, Mecklenburg-Vorpommern, Nordrhein-Westfalen, Rheinland-Pfalz, Schleswig-Holstein, dem Saarland und Thüringen verlegt der Länderzeuger Lernorte. Bisher zog er `c71315c1` und seine Voraussetzung `8ad305d2` in den Abschnitt der frühesten Verwendung. Jetzt zieht er `6270e558` und dessen Voraussetzungen `9dba2826` und `bf559969` dorthin (in Thüringen nur `6270e558`). `c71315c1` und `8ad305d2` stehen wieder an ihrem eigenen Ort. Beispiel `de-bb-gk.view.json`: `6270e558`, `9dba2826`, `bf559969` von „Wellen“ nach „Atome“, `c71315c1`, `8ad305d2` von „Atome“ nach „Wellen“. In Rheinland-Pfalz und im Saarland ordnen sich dabei je zwei weitere Einträge innerhalb gleich benannter Abschnitte neu. Das deckt sich mit der Näherung des Bauauftrags: 30 Ansichten in diesen acht Ländern mit neuem Bedarf gegen die erklärte Reihenfolge und zwei saarländische (`de-sl-gk`, `de-sl-sekii-gk`), in denen der neue Bedarf verträglich ist. Hessen, die bundesweiten Ansichten, Bayern, Bremen, Hamburg, Niedersachsen, Sachsen und Sachsen-Anhalt bekommen keinen neuen Abschnittsbedarf.

**Baden-Württemberg.** In den zwei Grundkursansichten `de-bw-gk` und `de-bw-sekii-gk` verliert `c71315c1` seinen Erwerbsort „Wellenoptik“; die kurslose Ansicht `de-bw-seki` verliert nur eine doppelte, unmarkierte Referenz unter der Wurzel. Es wird dort von keinem Grundkursziel mehr gebraucht. Der Eintrag unter der Wurzel bleibt, wie ihn die Ansicht verfasst. In `de-bw-sekii-gk.view.json` wandert dadurch die Mathematikvorbereitung `2f3d24e7` von „Notwendige Grundlagen“ nach „Wellenoptik“.

Der [Referenzort-Nachfolger](reference-place-successor.actual.json) hält jede Änderung der 56 Ansichten mit den Bytes vorher und nachher fest (289 Abschnitte). `scripts/test_generate_laender_physics_stage_views.py` spielt ihn nach. Erlaubt ist darin genau eine neue Rolle: `28c24066` als reguläres Ziel in den 36 Leistungskursansichten (`admittedTargetGoalIds`). `app/scripts/testPhysicsGoalBookInputs.ts` spielt dieselbe Kette nach.

## Rollen und Kursregel

Gezählt aus den 72 Ansichten mit Oberstufe, einmal mit den Rollen der Ansichten und einmal mit der Kursregel des Backends ([Rollen](role-changes.actual.json), [mit Kursregel](role-changes-course-rule.actual.json); beide gleich):

- `28c24066`: neu reguläres Ziel in 36 Leistungskursansichten (alle 16 Länder und die bundesweite Familie).
- `c71315c1`: in 36 Grundkursansichten keine Vorbereitung mehr. Kein Grundkursziel verlangt es noch.

Sonst ändert kein Ziel seine Rolle. Kein reguläres Ziel geht verloren. Die Sekundarstufe I ändert sich nicht.

**Karten.** Keines der fünf geänderten oder neuen Ziele hat Karten. Die drei Verständnisziele `2c6af966`, `4245c54f` und `e296aba6` haben die Kartenprüfung „no_memory_needed“; die Aufgabe `28c24066` und der Cluster `b47a2a23` liegen außerhalb des Prüfumfangs von Atomarität und Karten. Keine Karte verliert im Grundkurs ihre gezählten Herkunftsziele.

## Kursgrenze in der vollen Hülle

[Beleg](course-boundary-hull.actual.json). Gezählt sind atomare Physikziele beider Kurse.

| | vorher | jetzt |
|---|---:|---:|
| ein direktes `requires` nennt ein Ziel nur des Leistungskurses | 30 | 27 |
| die volle `requires`-Hülle über alle Kataloge enthält ein Ziel nur des Leistungskurses | 56 | 47 |

Aus der Liste der vollen Hülle fallen genau die neun Ziele des Bauauftrags: `2c6af966`, `4245c54f`, `e296aba6`, `5c57dbc7`, `1a1c09f0`, `6031bed0`, `31ed4e95`, `d5bff282`, `727d0946`. In ihren Hüllen stand vorher nur `c71315c1` aus dem Leistungskurs, jetzt keines. Kein Ziel kommt hinzu. Der Bauauftrag nannte 33 → 30 und 61 → 52; er zählte auf einem älteren Stand. Die Unterschiede (−3 und −9) und die neun Ziele sind dieselben.

## Mathematik

`app/scripts/config/math-foreign-acquisition-demand-v2.json` ist mit `scripts/generate_mathematics_foreign_acquisition_policy.py` neu geschrieben. Die 1336 Einträge in 100 Mathematikansichten bleiben 1336. 18 Einträge führen über einen anderen Physikverbraucher, weil der Weg über `c71315c1` entfällt (16 für `2f3d24e7`, 2 für `8d30d241`). Kein Bedarfsort ändert sich. Die Pins der 56 geänderten Physikansichten ändern sich. Keine Mathematikansicht ändert ihre Bytes (`check:math-duration-composition-views` bestanden), also braucht das Mathematikpaket keinen neuen Inhaltsdigest.

**Zeitprüfung Physik gegen Mathematik** (`tmp/e1-handover/proposals/timing/timing_report.py`, alle 167 Kanten von Physik in die Mathematik, Leistungskursansichten aller Länder): auf beiden Ständen dieselben Urteile (1559 Mathematik früher, 265 gleiche Spanne, 49 Mathematik später, 287 kein Mathematikziel der Ansicht), gemessen auf `c08b0bdbdb` und erneut nach dem Merge auf `91009817cf` gegen `edda6476ba`. `6270e558` steht in acht Ländern an einem anderen Ort, mit demselben Urteil.

## Beschreibungen (D) und Verständnisbelege (P)

**D, Stapel `physik-kursgrenze-kk3a-20261209`** (`quality/goal-description-review/physik/rollout-v1/2026-12-09/`): zwei blinde Lesungen (A `gpt-6.2-astra`, B `gpt-6.2-sol`) der drei Ziele mit ihren neuen Voraussetzungen, Synthese durch Claude Opus 5.5.

- `4245c54f`: `keep_current`. B behält den Text, A schlägt eine Präzisierung vor; die Synthese behält den Text, weil die neue Voraussetzung ihn trägt.
- `e296aba6`: `keep_current`, beide Lesungen.
- `2c6af966`: beide Lesungen `revise`. Der Gegensatz „idealisierte gegen reale Spalte endlicher Breite“ ist mehrdeutig, denn auch der idealisierte Einzelspalt hat eine endliche Breite. Das Ziel ist in diesem Stapel zurückgestellt.

**D, Stapel `physik-kursgrenze-kk3a-text-20261209`:** der geschärfte Text von `2c6af966` (nach dem Vorschlag der Lesung B), erneut zwei blinde Lesungen. Ergebnis `keep_current`; A behält, B schlägt noch eine Umformulierung vor, die die Synthese mit Begründung verwirft.

Der Nachfolgeeintrag in `quality/deep-understanding-rollout/de-gymnasium-math-physics.config.json` nimmt beide Auflösungsindizes auf und löst die drei Ziele aus ihren früheren Stapeln (`4245c54f` und `2c6af966` aus der Übernahme von batch-038, `e296aba6` aus der von batch-039). Physik: 497 von 497 Zielen aufgelöst.

**P** (`quality/goal-evidence/2026-12-09/physik-kursgrenze-kk3a-20261209/`): Die Prüfläufe meldeten die Profile aller drei Ziele als veraltet, weil sich `requires` (und bei `2c6af966` der Text) geändert hat. Je Ziel gibt es eine Erstprüfung (`gpt-6.2-sol`) und eine unabhängige Zweitprüfung (`gpt-6.2-astra`). Die Zweitprüfung bindet ihre tatsächliche Eingabe über `revisionCheckSha256`, den Digest von `<Ziel>.revision-check.json`. Bei `2c6af966` las sie die geschärfte Fassung. Alle drei Zweitprüfungen lauten `accept_with_corrections`; die Korrekturen sind in die Profile eingearbeitet ([Nachfolgen](../../goal-evidence/2026-12-09/physik-kursgrenze-kk3a-20261209/profile-successions.actual.json), [Zweitprüfung](../../goal-evidence/2026-12-09/physik-kursgrenze-kk3a-20261209/independent-profile-review.actual.json)).

- `2c6af966`: eigenes Einzelspaltprofil mit Minima und schwächer werdenden Nebenmaxima im ersten Fall, Vergleich der Gitterhauptmaxima bei schmalen und endlich breiten Spalten im zweiten.
- `4245c54f`: Die Wirkung einer Wegmarkierung gehört zum nachgelagerten Ziel `6031bed0`; der zweite Fall gibt sie als Modellangabe vor.
- `e296aba6`: ein zusätzlicher Messwert derselben Ringfamilie bei anderer Spannung, damit der Zusammenhang von Impuls und Wellenlänge aus den Daten folgt.

Die übrigen Ziele der drei früheren P-Konfigurationen behalten ihre Belege unverändert (`retained-*`). Die native Prüfung (`native-positive-evidence-check.actual.json`) findet in den sechs Konfigurationen keinen Fehler; alle warten wie üblich auf die menschliche Durchsicht.

## Abgeleitete Belege

- **Semantikarten** (`quality/release-model/physik.semantic-kinds.json`): ein neuer Eintrag `practiceAssessment` für `28c24066`, neue Fingerabdrücke für `2c6af966`, `4245c54f`, `e296aba6` und den Cluster `b47a2a23`. 889 Entscheidungen, davon 255 Übungsaufgaben.
- **Atomarität und Karten** (`quality/semantic-atomicity/…`, `quality/memory-card-review/…`): neu gelesen von `gpt-6.2-astra` nur der geschärfte Text von `2c6af966`; `4245c54f` und `e296aba6` behalten ihre gültigen Einträge, die Aufgabe liegt außerhalb dieses Prüfumfangs.
- **Bildprüfung** (`quality/goal-visualization-qa/physik.qa.json`): neu erzeugt für den neuen Alternativtext von `2c6af966`.
- **Pfeile und K4** ([K4-Angebot](k4-current-offer.successor.actual.json), Zeiger in `scripts/config/physics-arrow-current-receipts.json`): neu gebaut mit `buildCurrentArrowWarningSuccessor`. Gegenüber dem Vorgänger aus #428 ändern sich nur die Hashes des Physikkatalogs und der 56 Ansichten.
- **Routenzahlen der Sekundarstufe I** ([Nachfolger](physics-sek1-route-metrics.successor.actual.json) des Belegs aus #428): Genau eine Zahl von `CQR-104` in `canonical-physics-sek1` ändert sich, `nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority` 13698 → 13715 (+17). Die bundesweiten stufenübergreifenden Leistungskursansichten führen die neue Aufgabe als Ziel, und die Zuständigkeit der Sekundarstufe I schließt sie dort aus, wie ihre Geschwisteraufgabe `e1abfda1`. Der Test der Zielbuch-Eingaben misst die Spur zusätzlich mit `GK` statt `LK` in den Tags der Aufgabe (nur im Speicher); die beiden Messungen unterscheiden sich genau in dieser Zahl. Die drei Kanten bewegen keine Zahl. Keine Zielrolle der Sekundarstufe I ändert sich; in `de-bw-seki` und `de-sl-seki` ändern sich nur Vorbereitungsreferenzen und ihre Reihenfolge.
- **Zielbuch- und Projektionstests:** `EXPECTED_COUNTS` (255 Übungsaufgaben, 889 Einträge), die Liste der Übungen Q3 im LK (`app/scripts/testTaskUnitPlacement.ts`), die Zahl der Aufgabenpaare (`app/scripts/testPhysicsAssessmentProjection.ts`), 112 statt 111 freigegebene Abschlussaufgaben der Oberstufe.
- **Quellenbegründungen** (`app/public/data/goal-source-rationales-physics-public.json`) und `docs/qa-ci/status/memory-card-review-canonical-physics-full.md`: neu erzeugt.

## V9

Das eingefrorene Register ist unverändert. Keines der fünf geänderten oder neuen Ziele (`28c24066`, `2c6af966`, `4245c54f`, `b47a2a23`, `e296aba6`) hat dort einen Eintrag. Aktiv bleiben 86 der 156 Physikeinträge, dieselbe Menge wie auf dem Ausgangsstand ([V9-Bindung](v9-current-binding.actual.json)).

## Dashboard

`p2-he-ph-2` (Hessen, Physik, Oberstufe), gemessen mit den Funktionen von `scripts/progress_dashboard.py` auf `91009817cf` und auf dem Merge-Commit `edda6476ba` dieses Pakets (auf `c08b0bdbdb` dieselben Zahlen wie auf `91009817cf`):

| Zähler | vorher | jetzt |
|---|---:|---:|
| `incourse` | 489/505 | 493/506 |
| `placed` | 116/116 | 117/117 |
| `family` | 505/505 | 506/506 |
| `sized` | 67/68 | 67/68 |
| `ordered` | 24/24 | 24/24 |

Die offenen Kursgrenzen fallen von 16 auf 13. Der Zähler zählt die neue Aufgabe mit (493/506), wie der Bauauftrag für diesen Fall erwartete.

**Vertiefte Prüfung** (`reportDeepUnderstandingRollout.ts --mode=check`, [Beleg](deep-understanding-current.actual.json)): Beide Berichte, auf `91009817cf` und auf diesem Stand im selben schlanken Baum erzeugt, sind byte-gleich. Physik hat 497 von 497 Zielen streng vollständig; die neue Aufgabe zählt dort nicht mit, weil der Bericht nur Verständnisziele zählt. Aktiv sind auf beiden Seiten 1192 Übernahmen aus V9. Der Exit-Code 1 und der eine blockierende Befund (Chemie) stehen auf beiden Seiten gleich; im schlanken Baum fehlen Zielbilder und Prüfdateien anderer Fächer.

**Bildrollout** (`curricula/DE/Gymnasium/quality/goal-visualization-review/physik-rollout-status.{json,md}`): mit `npm run quality:goal-visualization-rollout-status:physik` neu erzeugt. Auf dem Ausgangsstand unterscheidet sich die Erzeugung im schlanken Baum vom eingecheckten Stand nur im Zeitstempel; die neue Erzeugung zählt die neue Aufgabe mit (889 statt 888 Ziele).

**Reifestufen-Status** (`docs/qa-ci/status/curriculum-quality-status.{json,md,de.md}`): Im schlanken Baum fehlen Dateien, die der Erzeuger liest; seine Erzeugung weicht deshalb schon auf dem Ausgangsstand vom eingecheckten Stand ab. Übertragen ist nur der Unterschied zwischen den Erzeugungen auf `91009817cf` und auf diesem Stand (48 Werte. Physik: 889 statt 888 Ziele, 757 statt 756 atomare, 1698 statt 1697 verfasste Kanten, sichtbare Ziele und Cluster in jedem der 16 Länder um eins höher, in `canonical-physics-sek1` die Ausschlusszahl von `CQR-104` 13715 statt 13698 (siehe Routenzahlen), in `canonical-physics-sek2` 112 statt 111 Abschlussaufgaben in `CQR-201` bis `CQR-203`. Gymnasium (DE): 6705 statt 6704 Ziele, 11562 statt 11561 Kanten); die Markdown-Dateien sind daraus mit `generateCurriculumQualityStatus.ts --markdown-from-json` gerendert. Keine Reifestufe sinkt, kein Pin ändert sich.

## Gespeicherte Pläne

[Beleg](plan-replay.actual.json). Gemessen im Backend-Test `ClaudeV1CompletionRouteIntegrationTest` mit zwei Messmethoden, die nur für die Messung eingefügt und nicht eingecheckt sind (`diagnoseKkPlans` aus `tmp/kk-handover/plan/`, `measureKk3aOrderPlans` neu), einmal auf `91009817cf` und einmal auf diesem Stand.

**Wiedergabe der 152 erfassten hessischen Blöcke** (acht Bereiche, Material aus KK2). 146 Blöcke laufen auf beiden Ständen durch, sechs scheitern auf beiden Ständen gleich: Die Wiedergabe eines Abschnitts „notwendige Vorbereitung“ im Grundkurs (`physics-required-preparation-…-b2b74d0a…`) lehnt der Dienst schon beim Aufbau des Blocks mit 400 ab („focus is not a subject-local ancestor“). Das liegt an der Wiedergabe, nicht an diesem Paket. 144 Blöcke lesen sich in allen verglichenen Feldern gleich. Acht Grundkursblöcke (`physics-sekii-gk`, gelernt und verfasst, in vier Bereichen) lesen sich jetzt ohne `c71315c1`, nach Regel E: Das Ziel verlässt den Lernumfang des Grundkurses, liegt aber im weitesten Umfang von Land und Stufe. Kein Block wird leer, kein Plan veraltet, und das angebotene Ziel jeder Wiedergabe bleibt im Lernumfang (`targetLeftScope` kommt nicht vor). Der Q2-Test `hessianQ2CutKeepsHistoricalPlanSelections` besteht im selben Lauf. Seit #446 stehen die hessischen Planwiedergaben in eigenen Klassen (`HessianPhysicsPlanReplayIntegrationTest` auf `HessianPlanReplaySupport`). Dieses Paket ändert keine Erwartung eines Backend-Tests; es war nichts umzuziehen, und die neuen Klassen laufen auf dem Merge-Stand mit (Abschnitt „Prüfläufe“).

**Reihenfolge, je neuer Kante ein Zwei-Tage-Plan** (`2c6af966`, `4245c54f`, `e296aba6`, je im Grundkurs und im Leistungskurs): Auf `91009817cf` gespeichert, mit dem Verbraucher an Tag 1 und `6270e558` an Tag 2; auf beiden Ständen derselbe gespeicherte Datensatz (gleicher Digest).

| Weg | Ausgangsstand | dieser Stand |
|---|---|---|
| Lesen | nicht veraltet, Blöcke wie gespeichert, nächstes Ziel `a4d4efe1` (Einstieg E.1, ohne Voraussetzungen) | gleich |
| Import einer Sicherung | Plan wie gehalten, nicht veraltet | gleich |
| Prüfung beim Speichern: unverändert | angenommen | angenommen |
| Prüfung beim Speichern: neuer Konflikt (ein weiterer Verbraucher an Tag 1) | angenommen (es gibt die Kante noch nicht) | abgelehnt mit 400 `LearningPlanPrerequisiteScheduleConflictException`; der gespeicherte Plan bleibt unverändert |
| Fortsetzung (`resumeExplicitly`) | kein aktives Ziel | gleich |
| Aktivierung von Verbraucher und `6270e558` | 409, beide nicht angeboten | gleich |
| Übergabe nach einem bestandenen Ziel (AutoPilot an, Pläne gefolgt) | kein aktives Ziel | gleich |

Die gemessene Person hat nichts bestanden; deshalb ist keines der beiden Planziele erreichbar, und Fortsetzung, Aktivierung und Übergabe wählen auf beiden Ständen kein Planziel. Die neue Kante ändert keinen dieser Wege. Sie wirkt nur beim Speichern: Ein Plan, der einen Verbraucher vor `6270e558` neu einplant, wird abgelehnt; ein gespeicherter Plan mit dieser Reihenfolge liest sich weiter und lässt sich unverändert speichern (Entscheidung B vom 7. Dezember 2026).

## Prüfläufe

Alle Läufe im schlanken Arbeitsbaum mit Node 20, Python 3 und Corretto 25.0.2. Was dort schon auf dem Ausgangsstand scheitert, ist auf beiden Ständen gemessen; übertragen ist nur der Unterschied.

**Schrittliste auf dem Merge-Commit `24384b95bf`.** 95 Schritte: die Curriculum-Schritte der CI, die Katalog, Ansichten, Status, Pakete und Zielbücher lesen, dazu beide Physik-Ansichtserzeuger mit `--check` und `npm run lint`. 89 bestehen. Sechs scheitern, und alle sechs scheitern auf `main` (`3afb98816b`) im selben Baum mit derselben Ausgabe (verglichen ohne Zeitangaben):

| Schritt | Ursache im schlanken Baum | auf `main` |
|---|---|---|
| 011 `quality:deep-understanding-rollout:check` | ein blockierender Befund der Chemie; Zielbilder und Prüfdateien anderer Fächer fehlen | gleich, Ausgabe gleich |
| 048 `test:deep-understanding-rollout` | dieselbe Ursache | gleich, Ausgabe gleich |
| 087 `check:docs-links` | 771 Verweise auf ältere Belege anderer Fächer, die der Baum nicht enthält | gleich, dieselben 771 Verweise |
| 088 `check:terminology` | 22 zugelassene Altbefunde gelten als veraltet, weil ihre Dateien im Baum fehlen (in Git vorhanden) | gleich, dieselben 22 |
| 092 `quality:curriculum-status:check` | die Erzeugung weicht in denselben drei Statusdateien ab (siehe unten) | gleich, dieselben drei Dateien |
| 094 Konformität des Freigabemodells | `test_program_drawing_package_v13.py` vermisst eine Mathematik-Bilddatei | gleich, dieselbe Datei |

Keiner der Befunde nennt eine Datei oder ein Ziel dieses Pakets. Die bestandenen Schritte schließen ein: `validate:graph`, `check:transitive-minimality`, `validate:composition-views` (0 Fehler, 2576 Hinweise), `validate:learning-units`, `test:learning-unit-contracts`, beide Erzeuger mit `--check` (auch die Dauer-Ansichten), `check:curriculum-maturity-floors` auf dem eingecheckten Status, die Prüfung der Bestehensgrenzen gegen `main`, `check:memory-deck-origins`, `quality:memory-card-review:check:all`, `test:goal-book-pipeline`, die Paketverträge und `validate_schemas.py`.

**W1 Ziel für Ziel** (Schritt 001, `test:physics-goal-book-inputs`): auf diesem Stand behalten 668/1152/848 Zeilen von Physik, Mathematik und Ledger den Beweis, 403 haben ihn verlassen, 24 sind ungebunden; auf `main` 670/1152/852, 397 und 22. Die Mathematikzeilen bleiben gleich; zwei Physik- und vier Ledgerzeilen verlassen den Beweis, und die neue Aufgabe ist in beiden ungebunden. Der eingefrorene Index ist unverändert.

**CI-Schritt „Verify committed curriculum quality status“** (`.github/workflows/ci.yml`), ganz nachgefahren auf `24384b95bf` und auf `3afb98816b`: `npm run quality:curriculum-status` mit seinem Vorlauf, der alle Kartenberichte unter `docs/qa-ci/status/` neu erzeugt; dann `check:curriculum-maturity-floors -- --base-ref origin/main`; dann `git diff --exit-code -- ../docs/qa-ci/status` und die Suche nach neuen Dateien. Auf beiden Ständen gleich: Kein Kartenbericht ändert sich, keine Datei kommt hinzu, und nur die drei Statusdateien weichen ab, weil der schlanke Baum Dateien anderer Fächer nicht enthält. Die Bodenprüfung scheitert darauf auf beiden Ständen gleich (`c436b994`: im schlanken Baum M4 statt Pin M7); auf dem eingecheckten Status besteht sie (Schritt 093). Die Übertragung ist auf dem Merge-Stand wiederholt: Die Erzeugungen im schlanken Baum auf `3afb98816b` und `24384b95bf` sind dieselben wie auf `91009817cf` und `edda6476ba` und unterscheiden sich in denselben 48 Werten; auf den eingecheckten Status von `main` übertragen, ergeben sie genau den eingecheckten Status dieses Zweigs.

**Pfeile, K4 und Ansichten nach dem Merge.** K4-Beleg und Zeiger in `scripts/config/physics-arrow-current-receipts.json` sind auf `24384b95bf` mit ihren Funktionen neu gebaut und byte-gleich; beide Physik-Ansichtserzeuger schreiben auf diesem Stand keine Änderung.

**Backend** (`./gradlew test`, je Klasse ein Lauf unter der gemeinsamen Sperre): Auf `24384b95bf` die drei Klassen, die der Merge berührt und die Physik lesen: `HessianPhysicsPlanReplayIntegrationTest` (274 Tests), `ClaudeV1CompletionRouteIntegrationTest` (185) und `HessianMathUpperStagePlanReplayIntegrationTest` (640), alle bestanden, keiner übersprungen. #446 hat sie geschaffen oder verkleinert; nur sie und `HessianMathLowerStagePlanReplayIntegrationTest` nutzen die neuen Testhilfen `ClaudeV1CompletionRouteTestSupport` und `HessianPlanReplaySupport`. Die Klasse der Mathematik-Sekundarstufe I ist nicht gelaufen; dieses Paket ändert keine Ansicht der Sekundarstufe I und keinen Mathematikkatalog. Die übrigen 25 Klassen der früheren Liste (Kursregel, Aufgabenplatzierung, Ansichten, Pläne, Anrechnung, Paketkonformität) berührt der Merge nicht: Produktionscode, ihr Testcode und die Daten sind auf `19e482db98` und `24384b95bf` gleich. Auf `19e482db98` bestanden sie, zusammen mit der damaligen Routenklasse und der eingefügten Planmessung (2209 Tests, 3 übersprungen; einzige Fehlschläge die sechs Wiedergabefälle der Messung, die auf `91009817cf` gleich scheitern). Dieses Paket ändert keine Erwartung eines Backend-Tests.

**Zeitprüfung, Dashboard und vertiefte Prüfung:** siehe die Abschnitte oben. `main` bringt seit `91009817cf` nur Tests und Agentendokumente (#446, #447); Katalog, Ansichten und Backend-Code sind gleich, die Messungen gelten unverändert.

## Abweichungen vom Bauauftrag

1. **Text von `2c6af966`.** Der Bauauftrag erwartete für alle drei Ziele `keep_current`. Beide blinden Lesungen verlangten für `2c6af966` eine Revision; der Text ist geschärft und in einem zweiten Stapel geprüft (Abschnitt „Beschreibungen“). Der Alternativtext des Zielbilds folgt.
2. **P-Profile.** Der Prüflauf meldete die Profile aller drei Ziele als veraltet. Alle drei Zweitprüfungen verlangten Korrekturen, die eingearbeitet sind.
3. **Zählweise der Hülle.** 30 → 27 und 56 → 47 statt 33 → 30 und 61 → 52; Unterschied und Zielmenge sind gleich (Abschnitt „Kursgrenze in der vollen Hülle“).
4. **Keine Kante auf `8ad305d2`.** E1, Option 1: Es fand sich kein Beleg.
5. **Nur `LK` in den Tags der Aufgabe.** E4 verlangt ein reguläres Ziel nur im Leistungskurs; die Aufgabe trägt deshalb nur `LK`, und beide Erzeuger lassen sie ausdrücklich zu.
6. **Baden-Württemberg.** Zwei Grundkursansichten verlieren den Erwerbsort von `c71315c1` (`de-bw-seki` nur eine doppelte Wurzelreferenz), und `2f3d24e7` wandert in `de-bw-sekii-gk` (Abschnitt „Ansichten“). Der Bauauftrag nannte das nicht.
7. **Bildrollout und Routenzahlen.** `physik-rollout-status` und der Nachfolger der Routenzahlen der Sekundarstufe I stehen nicht in der Tabelle des Bauauftrags; die Prüfläufe verlangten sie.
8. **Zwei Merges.** #428 bewegte sich während des Baus; sein neuer Kopf ist mit einem Merge-Commit eingemischt, die Messungen sind gegen ihn wiederholt. Danach kam #428 auf `main`; `main` (`3afb98816b`, mit #444, #446 und #447) ist ebenfalls mit einem Merge-Commit eingemischt. Auf dem Merge-Stand sind K4-Beleg, Zeiger, Status, Kartenberichte und Physikansichten neu erzeugt und unverändert, und der CI-Schritt „Verify committed curriculum quality status“ ist nachgefahren (Abschnitt „Prüfläufe“).

## Offene Punkte

- Der Eintrag in `docs/dev/stage-plan-management-summary.md` wartet auf die Nummer des PR; ein Entwurf liegt in der Übergabe `tmp/kk3-handover/uebergabe-a.md`.
- Ein aktives Ziel, das den Lernumfang verlässt (Hinweis des Bauauftrags auf `LearnerService.java`, um Zeile 11108), ist nicht gemessen. In diesem Paket betrifft das nur `c71315c1` als aktives Ziel eines Grundkurslernenden; es verlässt dessen Lernumfang.
- Fokusfälle außerhalb Hessens sind nicht gemessen.
- Abschnittskennungen (Bauauftrag 8.3): Keine Kennung entfällt, keine kommt hinzu; es gibt keinen Fall zu messen.
- Die volle CI des PR ist die letzte Prüfung.
