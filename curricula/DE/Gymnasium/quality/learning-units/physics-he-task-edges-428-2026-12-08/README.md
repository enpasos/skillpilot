# Physik · Aufgabenkanten ohne Prüfung (#428)

Stand vom 8. Dezember 2026. Ausgangsstand ist `d6ad494b36` (Zweig `fix/physik-he-aufgaben-dioden`, PR #435).

Neun Physikaufgaben setzten 21 Ziele direkt voraus, die keine ihrer Teilaufgaben prüft. Eine direkte `requires`-Kante einer Aufgabe ist eine Anrechnung: Wer die Aufgabe besteht, dem wird das Ziel angerechnet. Zwei unabhängige Lesungen fanden diese 21 Kanten (Issue #428).

Dieses Paket entfernt 18 der 21 Kanten aus `requires` und, wo vorhanden, auch aus `examData.coveredGoalIds`. Drei Kanten bleiben als ausgewiesene Ausnahme, bis ihre Ziele eine eigene Aufgabe haben (Abschnitt [Bleibt bis zur eigenen Aufgabe](#bleibt-bis-zur-eigenen-aufgabe)). Fällt durch das Entfernen ein Ziel aus der Voraussetzungshülle, das eine Teilaufgabe braucht, kommt eine direkte Ersatzkante auf genau dieses Ziel hinzu. Sonst kommt keine Kante hinzu. Aufgabentext, Musterlösung, Bewertung und Punkte bleiben unverändert.

Nach der zweiten unabhängigen Prüfung nennt `b585ff81` in seinen eigenen Tags nur noch den Leistungskurs (Abschnitt [Nachbesserung nach der zweiten Prüfung](#nachbesserung-nach-der-zweiten-prüfung)).

Alle abgeleiteten Dateien sind mit ihren Erzeugern neu erzeugt.

## Katalogänderung

| Aufgabe | entfernt (kein Teil prüft es) | bleibt (Ausnahme) | Ersatzkante | Hülle vorher → jetzt |
|---|---|---|---|---:|
| `22bdd29e` Photonenmodell und Fotoeffekt | `f75c494c` Wie funktionieren Solarzellen und Lichtsensoren? | – | – | 104 → 103 |
| `36d5b915` Interferenz, Beugung und optische Instrumente | `4c919da9` Stehende elektromagnetische Wellen, `d1e26b52` Interferometer verstehen, `0693f68f` Dispersion elektromagnetischer Wellen | – | – | 141 → 130 |
| `4daef009` Radioaktivitaet, Zerfall und Strahlenschutz | `3b50255a` Zerfallsreihen analysieren, `7e719cc2` Kernenergieoptionen mit physikalischen Kriterien bewerten | – | – | 64 → 59 |
| `72649cf5` Energie, Impuls und Stöße | `d30fd37b` Elastische Stöße im Schwerpunktsystem analysieren | – | `7eeff2de` Kinetische Energie | 92 → 90 |
| `ab2b9c0f` Interferenz, stehende Wellen und Musikinstrumente | `215f5558` Phasensprünge bei Reflexion, `1c430e0a` Wellenpakete | – | `cb0ced6d` Harmonische Wellen über ihre Kenngrößen beschreiben | 122 → 81 |
| `b585ff81` Quantenobjekte, Unbestimmtheit und Messproblem | `ef6d5067` Grenzen des Potentialtopf-Modells, `aef1e312` Koinzidenznachweis einzelner Photonen, `48e3d6c2` Antimaterie und Paarvernichtung | `b9fcbad4` Lokalität und Verschränkung einordnen | – | 154 → 147 |
| `be6d4895` Grundlagenaufgaben zu Newton, Energie und Impuls lösen | – | `d30fd37b` Elastische Stöße im Schwerpunktsystem analysieren | – | 98 → 98 |
| `eecb0af8` Wellenphaenomene, Ultraschall und Wellengleichung | `e160acb4` Wellengleichung formulieren | `68020906` Longitudinal- und Transversalwellen unterscheiden | – | 91 → 81 |
| `f532c772` Relativitaet und Raumzeit | `6ebb6182` Minkowski-Diagramme nutzen, `57ec031c` Lorentztransformationen anwenden, `79da5c34` Geschwindigkeitsabhängige „relativistische Masse“ herleiten und einordnen, `14d99a65` Allgemeine Relativitätstheorie (qualitativ), `a08e33db` Einstein-Synchronisation erläutern | – | `a6469c01` Termwerte durch Einsetzen berechnen (Mathematik) | 61 → 42 |

Die Hülle zählt alle atomaren Ziele, die die Aufgabe direkt oder über andere Ziele verlangt, über alle Gymnasialkataloge. `be6d4895` ist gegenüber dem Ausgangsstand unverändert. Acht Aufgaben ändern sich.

Bei `b585ff81` verlässt außerdem `8c97c234` (Delayed Choice) die Liste `coveredGoalIds` (siehe [Entscheidungen nach der Prüfung](#entscheidungen-nach-der-prüfung)).

Der Physikkatalog selbst hat jetzt 1439 statt 1454 Kanten (18 entfernt, 3 Ersatzkanten). Von ihnen führen 168 statt 167 in einen anderen Katalog; neu ist die Ersatzkante auf das Mathematikziel `a6469c01`. Der Reifestatus und `check:transitive-minimality` zählen die Kanten mit den Knoten anderer Kataloge: 1697 statt 1712, davon 171 statt 170 Verweise in andere Kataloge.

### Ersatzkanten

| Aufgabe | Ersatzkante | Teilaufgabe, die sie braucht | Urteil der Prüfung |
|---|---|---|---|
| `72649cf5` | `7eeff2de` Kinetische Energie | Nr. 2 (7 BE, Schritt s2): kinetische Energie beider Wagen vor und nach dem Stoß und der Energieverlust | nötig, richtiges Ziel, prüft es teilweise |
| `ab2b9c0f` | `cb0ced6d` Harmonische Wellen über ihre Kenngrößen beschreiben | Nr. 1 bis 3: $v = \lambda f$ in drei Richtungen (Wellengeschwindigkeit, Wellenlänge, Frequenz) | nötig, richtiges Ziel, prüft es teilweise |
| `f532c772` | `a6469c01` Termwerte durch Einsetzen berechnen | Nr. 1 (Schritt s1) und Nr. 2 (Schritt s2): konkrete Größenwerte in $\frac12 (v/c)^2 \Delta t_0$ und $s/c$ einsetzen; über dieses Ziel bleiben die Zehnerpotenzziele `26f668a0` und `e331a425` in der Hülle | nötig, richtiges Ziel, prüft es voll |

Jede Ersatzkante ist transitiv minimal (`check:transitive-minimality`, 0 Befunde).

## Bleibt bis zur eigenen Aufgabe

Drei der 21 Kanten bleiben in `requires` und in `examData.coveredGoalIds`, wo sie vorher standen. Das hat der Koordinator (Claude) am 8. Dezember 2026 entschieden (Variante A). Es ist keine Entscheidung des Product Owners.

| Aufgabe | Ziel | regulär in |
|---|---|---|
| `be6d4895` Grundlagenaufgaben zu Newton, Energie und Impuls lösen | `d30fd37b` Elastische Stöße im Schwerpunktsystem analysieren | 64 Ansichten |
| `eecb0af8` Wellenphaenomene, Ultraschall und Wellengleichung | `68020906` Longitudinal- und Transversalwellen unterscheiden | 72 Ansichten |
| `b585ff81` Quantenobjekte, Unbestimmtheit und Messproblem | `b9fcbad4` Lokalität und Verschränkung einordnen | 72 Ansichten |

**Warum sie bleiben.** `CQR-102` und `GVR-012` verlangen im Bereich `canonical-physics-sek2` für jedes reguläre Ziel einen direkten atomaren Weg von einer Endaufgabe. `GVR-012` ist für Physik Sek II Pflicht. Ohne diese drei Kanten führt kein Weg mehr zu den drei Zielen. Keine andere Aufgabe prüft sie. Eine Stichwortsuche in Text und Lösung aller Aufgaben fand „Schwerpunktsystem“ in keiner Aufgabe und „Verschränkung“, „Lokalität“ oder „Bell“ in keiner Physikaufgabe. „longitudinal“ und „transversal“ stehen nur in `04832ee1` (Gravitationswellen und Licht) und `f0c35076` (Magnetresonanz), die die Unterscheidung der Wellenarten nicht prüfen. Mit allen 21 Entfernungen fiel `validate:graph` mit sechs Fehlern, genau diesen drei Zielen unter beiden Regeln. Mit den drei Kanten besteht es.

**Was die Lesungen sagen.** Beide Lesungen von #428 beurteilen alle drei Kanten als „nicht geprüft“. Die Kanten bleiben also eine Anrechnung ohne Prüfung. Das ist der Fehler, den #428 behebt; hier bleibt er bewusst und ausgewiesen bestehen.

**Wie es weitergeht.** Das Folgepaket K428b baut für jedes der drei Ziele eine kurze eigene Aufgabe, wie bei E.2, und nimmt danach die drei Kanten heraus. K428b ist nicht Teil dieses Pakets.

`72649cf5 → d30fd37b` bleibt entfernt. `be6d4895` rechnet in Nr. 3A wenigstens einen elastischen Stoß; `72649cf5` behandelt nur einen vollständig inelastischen Stoß und das Abbremsen.

## Unabhängige Prüfung

Codex (gpt-6.2-astra, nur lesend) prüfte am 8. Dezember 2026 von 15:11 bis 15:19 UTC das Paket mit allen 21 Entfernungen: [Prüfpaket](review-packets/task-edges-428.json), [Auftrag](review-packets/task-edges-428.prompt.txt), [Antwort](review-packets/task-edges-428.answer.json).

- Jedes Ziel, das eine Hülle verlässt, ist beurteilt. Über alle Aufgaben sind es 78 Fälle. 73 hat die Prüfung einzeln als nicht nötig beurteilt. Die übrigen fünf bei `f532c772` sind dieselben Ziele, die sie bei `ab2b9c0f` als nicht nötig beurteilt hat.
- Gegenüber dem Prüfpaket verliert die Hülle von `f532c772` fünf Mathematikziele mehr (47 → 42): `6596405a` Potenzgesetze mit ganzzahligen Exponenten anwenden, `2c4830e6` Terme im Bereich rationaler Zahlen äquivalent umformen, `5bba4ec2` Variablen in Sachsituationen einführen und deuten, `f08d06dc` Terme mit Variablen lesen und deuten, `fd860da9` Sachsituationen in Terme mit Variablen übersetzen. Im Prüfpaket hielt sie die Ersatzkante auf das Potenzgesetzziel `6596405a` in der Hülle; diese Kante ist nach der Prüfung nicht gesetzt (siehe unten). Die Zahlenrechnung von Nr. 1 und 2 braucht die fünf Ziele nicht: Sie setzt Größenwerte in Zehnerpotenzschreibweise ein, und die Zehnerpotenzziele bleiben über `a6469c01` in der Hülle.
- Die Ersatzkanten von `72649cf5`, `ab2b9c0f` und `f532c772` sind nötig und richtig (Tabelle oben).
- Variante A nimmt nur drei Entfernungen zurück. Sie bringt Ziele in die Hülle zurück und nimmt keines heraus. Die Prüfung deckt damit auch diesen Stand.

Der [Nachfolgebeleg der Aufgabenkanten](task-edge-successor.actual.json) hält je Aufgabe fest: die entfernten Kanten mit beiden Lesungen, die Ersatzkanten mit Begründung und Prüfurteil, die Digests von `examData` vorher und nachher, die Hüllengrößen und die Ziele, die die Hülle verlassen. Er nennt auch die drei zurückbehaltenen Kanten.

### Entscheidungen nach der Prüfung

- **`f532c772 → 6596405a` (Potenzgesetze) ist nicht gesetzt.** Die Prüfung fand diese zunächst gesetzte Ersatzkante entbehrlich. Nr. 1 und 2 rechnen mit Zahlen in Zehnerpotenzschreibweise, nicht mit algebraischen Potenzgesetzen. Die Zehnerpotenzziele bleiben über `a6469c01` in der Hülle.
- **`be6d4895 → d168ae5d` (Elastische Stöße) ist nicht gesetzt.** Die Prüfung hielt sie für nötig, solange `d30fd37b` entfernt war. Mit der zurückbehaltenen Kante auf `d30fd37b`, das `d168ae5d` direkt verlangt, wäre sie transitiv redundant. `be6d4895` ist damit gegenüber dem Ausgangsstand unverändert.
- **`8c97c234` (Delayed Choice) verlässt `coveredGoalIds` von `b585ff81`.** Keine Teilaufgabe prüft Delayed Choice; das bestätigen diese Prüfung und die unabhängige Prüfung des Pakets KK2. Mit der zurückbehaltenen Kante auf `b9fcbad4` liegt `8c97c234` wieder in der Hülle; R3 erzwingt die Streichung also nicht mehr. Sie bleibt, weil eine Deckungsangabe ohne Prüfung das Ziel ohne eigene Pflicht ließe. Die Streichung berichtigt nur die ausdrückliche Deckungsangabe. Die Anrechnung über die Hülle ändert sie nicht: Wer `b585ff81` besteht, dem wird `8c97c234` über `b9fcbad4` weiter angerechnet, bis K428b die Kante auf `b9fcbad4` herausnimmt.

Keine andere Aufgabe mit einer zurückbehaltenen Kante hat eine Ersatzkante.

## Nachbesserung nach der zweiten Prüfung

Eine zweite unabhängige Prüfung (Codex gpt-6.2-sol, nur lesend, 8. Dezember 2026) las das ganze Paket vor dem PR. Sie verlangte eine inhaltliche Berichtigung, feste Erwartungen in Backend-Tests und Berichtigungen dieses README. Über die Berichtigung hat der Koordinator (Claude) entschieden; es ist keine Entscheidung des Product Owners.

**`b585ff81` gehört nur zum Leistungskurs.** Nr. 1 (10 BE) berechnet diskrete Energien im unendlichen Potenzialtopf (`d05a146f`); Nr. 2 und 3 verlangen die Wahrscheinlichkeitsdeutung über $|\psi|^2$ und die Orts-Impuls-Unbestimmtheit. Das hessische Kerncurriculum weist diese Inhalte dem Leistungskurs zu: Q4.1, S. 44, Spiegelstriche 11 bis 13, `courseLevel: "LK"` in `curricula/DE/Gymnasium/input/HE/upper-secondary/source-extraction/DE_HE_PHYSIK_SEKII_KC2024.source-extraction.json` (Zeilen 6148 bis 6261). Mit Variante A hätte der Grundkurs die Aufgabe angeboten, weil sie kein Ziel nur des Leistungskurses mehr verlangte. Ihre eigenen Tags nennen jetzt nur `LK`, `Practice` und `Assessment`. Die Tags von `d05a146f`, die alle Länder teilen, bleiben, und keine entfernte Kante kommt zurück. Das Angebot der Aufgabe ist damit in jeder Ansicht gleich dem Ausgangsstand: Dort blendete die Kursregel sie in allen 32 Grundkursansichten aus, jetzt lässt sie der Kursfilter weg.

Was sich gegenüber Variante A ändert:

| | Variante A | jetzt |
|---|---:|---:|
| Rollen ohne Kursregel, Änderungen gegen den Ausgangsstand | 0 | 32 (`b585ff81` Z → ∅ in den 32 GK-Ansichten) |
| Rollen mit Kursregel, Änderungen gegen den Ausgangsstand | 158 | 96 |
| im GK neu angebotene Aufgaben | 4 | 3 (`ab2b9c0f`, `eecb0af8`, `f532c772`) |
| `d05a146f` wird über `b585ff81` Vorbereitung im GK | 30 Ansichten | keine |
| Aufgabe × GK-Ansicht nicht angeboten (Ausgangsstand 224) | 96 | 128 (96 durch die Kursregel, 32 durch die Tags) |
| davon Hessen (Ausgangsstand 28) | 12 | 16 |
| Planungsbereich im GK (Hessen, Niedersachsen) | +5 Ziele | +3 Ziele |
| Championzahl der hessischen GK-Themen im Backend (Ausgangsstand 209) | 213 | 212 |

- **Ansichten:** Der Erzeuger der Länderansichten schreibt vier Ansichten neu: `de-rp-gk` und `de-rp-sekii-gk` (`d05a146f` steht wieder in den Übungen der Qualifikationsphase), `de-sn-gk` und `de-sn-sekii-gk` (die Übungen der Jahrgangsstufe 12 folgen auf „Grundlagen der Atomphysik“). Die hessischen Ansichten behalten ihre Bytes. In den beiden RLP-GK-Ansichten entsteht das Paar `b585ff81` vor `d05a146f` (Abschnitt [Ansichten](#ansichten)).
- **Abgeleitet:** der Semantikarten-Fingerabdruck von `b585ff81`, vier Ansichts-Hashes der Mathematikbindung, die Referenzorte, die Hashes im K4-Beleg und bei den Pfeilverbrauchern, die V9-Bindung (der aktuelle Digest von `b585ff81`; die Zählung bleibt 93 → 86), die Reifestatuszahl in `canonical-physics-sek1` mit ihrem [Nachfolgebeleg](physics-sek1-route-metrics.successor.actual.json), die Rollen, die Kursregelhülle, die Reihenfolgeprüfung und die RLP-Lernorte. Die bewerteten Nutzlasten (`examData`) und die Pfeilverträge sind unverändert; die W1-Zahlen auch.
- **Dashboard** `p2-he-ph-2`: unverändert.
- **Backend-Tests:** `CourseTaskScopeTestData` führt `b585ff81` wieder unter den Aufgaben, die der Grundkurs nicht anbietet (elf). `hessianQ4CutKeepsHistoricalPlanSelections` erwartet hinter einem fertigen Block wieder fest die E.1-Eröffnung `a4d4efe1`, statt das Ziel aus der Lernfront zu lesen, wie es die Fortsetzung selbst tut. Der Diodentest nimmt bei einer neuen Q4-Auswahl im GK nur noch `f532c772` dazu. Die beiden Plantests der Kursregel (ein Plan ohne verbleibendes Ziel, eine Sicherung) nutzen wieder zwei Aufgaben, die der Grundkurs nicht anbietet: `a94f9b05` und `22bdd29e` aus den „Übungen Q3“.

## Vorbestehend, nicht in diesem Paket

Diese Befunde bestanden schon auf dem Ausgangsstand. Sie bleiben offen:

- `ab2b9c0f` Nr. 4 (Schritt s4) braucht den Schritt von der Obertonstruktur zur Klangfarbe, `f06c581a`. Das Ziel lag schon vorher nicht in der Hülle.
- `f532c772` Nr. 2 (Schritt s2) wählt $t = s/c$ selbst. Das Geschwindigkeitsziel `37bf2eb6` lag schon vorher nicht in der Hülle.
- `be6d4895` nennt in `coveredGoalIds` die Cluster-ID `5a1b3cb2` (drittes Newtonsches Axiom). Sie liegt nicht in der Hülle; ihre beiden atomaren Ziele liegen darin und stehen einzeln in der Liste. R3 gilt für atomare Ziele.
- Die gleichphasigen Quellen: `ab2b9c0f` Nr. 2 setzt gleichphasige Quellen voraus, Material 2 nennt ihre Phasenlage aber nicht. Das ist ein Punkt des Aufgabentexts, und Texte ändert dieses Paket nicht.
- Die Lernorte in Rheinland-Pfalz (gefunden in der zweiten Prüfung): `6270e558` Interferenz am Doppelspalt, `91683676` Spektren mit Beugungsgitter deuten, `d5bff282` Zeitentwicklung von Quantenzuständen einordnen und `727d0946` Realitätsbegriff in der Quantenphysik diskutieren stehen schon auf dem Ausgangsstand in allen vier RLP-Ansichten mit der Oberstufe unter „Einführungsphase › Ergänzende Themen und Grundlagen“. Der Lehrplan (`curricula/DE/Gymnasium/input/RP/Physik_Sekundarstufe_II_MSS.pdf`, S. 21, 32–34, 48, 61–63) führt Optik und Quantenphysik in der Qualifikationsphase. Wer Inhalte eines Pflichtbausteins der Qualifikationsphase früher behandelt, muss sie dort noch einmal aufgreifen (S. 20). Die Berichtigung gehört zu den Lernorten, nicht zu den Aufgabenkanten: ein Folgepaket. Sie ist auch der Grund, warum `b585ff81` und `36d5b915` jetzt in den Übungen der Einführungsphase stehen (Abschnitt [Rheinland-Pfalz](#rheinland-pfalz-die-beiden-aufgaben-in-den-e-übungen)).

Die R3-Prüfung der atomaren Deckungsziele zeigt vorher und nachher dieselben fünf Befunde im Physikkatalog (`0f5346d6`, `4a58df57`, `6ea3fb3c`, `78f5003e`, `dd99528a`), keinen bei den neun Aufgaben. Den Cluster `5a1b3cb2` liest sie nicht als atomares Ziel.

## Ansichten

Die hessischen Ansichten behalten ihre Bytes. 22 Ansichten anderer Länder ändern sich (`scripts/generate_laender_physics_stage_views.py`). Kein Ziel kommt in eine Ansicht hinzu oder fällt heraus. Es ändern sich nur Orte und Reihenfolgen. Ein neues Paar, in dem ein Ziel vor einem Ziel seiner Voraussetzungshülle steht, gibt es nur in `de-rp-gk` und `de-rp-sekii-gk`: `b585ff81` steht dort in den Übungen der Einführungsphase, seine Vorbereitung `d05a146f` in den Übungen der Qualifikationsphase. `b585ff81` ist in diesen Ansichten kein Ziel des Grundkurses (eigene Tags, Abschnitt [Nachbesserung](#nachbesserung-nach-der-zweiten-prüfung)); ein Lernender des Grundkurses bekommt die Aufgabe nicht. Solche Paare gab es schon vorher. In vier Ansichten sind es jetzt weniger, weil die Hüllen kleiner sind: `de-rp-gk` 365 → 357 (9 weg, das eine neu), `de-rp-sekii-gk` 363 → 355 (ebenso), `de-sl-lk` 323 → 313, `de-sl-sekii-lk` 582 → 375. [Reihenfolgeprüfung](view-order-check.actual.json)

| Ansichten | Was sich ändert |
|---|---|
| GK und Oberstufe GK von Bremen, Mecklenburg-Vorpommern, Niedersachsen, Nordrhein-Westfalen, Schleswig-Holstein und Sachsen (12) | Die Vorbereitungsabschnitte der LK-Ziele `57ec031c` und `79da5c34` (Relativität) rücken an die spätere Stelle ihres Bedarfs. In Niedersachsen rückt dazu die Vorbereitung `3b50255a` (Zerfallsreihen). In den beiden sächsischen Ansichten folgen die Übungen der Jahrgangsstufe 12 jetzt auf „Grundlagen der Atomphysik“ statt auf „Grundlagen der Quantenphysik“, weil `b585ff81` dort kein Ziel des Grundkurses mehr ist. |
| GK, LK, Oberstufe GK und LK von Rheinland-Pfalz (4) | `36d5b915` und `b585ff81` rücken von den Übungen der Qualifikationsphase in die Übungen der Einführungsphase. In den LK-Ansichten rückt `d05a146f` mit. In den GK-Ansichten bleibt `d05a146f` wie auf dem Ausgangsstand in den Übungen der Qualifikationsphase; dort rücken mit `36d5b915` die Vorbereitungen `709e688c` und `f6a3a602` und sechs Mathematikvorbereitungen in die Übungen der Einführungsphase (siehe unten). |
| GK, LK, Oberstufe GK und LK des Saarlands (4) | Die Vorbereitungen von `eecb0af8` und `ab2b9c0f` (Wellenpakete, Phasensprünge, Wellengleichung) und die Mathematikvorbereitungen zu Sinus, Kosinus und quadratischen Funktionen rücken an die spätere Stelle ihres Bedarfs: im GK aus den Übungen der Einführungsphase in die Hauptphase, im LK aus den „Notwendigen Grundlagen“ in „Kraft und Bewegung“. |
| Sek I von Rheinland-Pfalz und dem Saarland (2) | nur Verweise und Reihenfolgen, kein Ort |

Die genauen Verweise je Ansicht stehen im [Beleg der Referenzorte](reference-place-successor.actual.json), dem Nachfolger des Belegs des Diodenpakets.

### Rheinland-Pfalz: die beiden Aufgaben in den E-Übungen

In allen vier RLP-Ansichten mit der Oberstufe (`de-rp-gk`, `de-rp-lk`, `de-rp-sekii-gk`, `de-rp-sekii-lk`) stehen `b585ff81` und `36d5b915` jetzt unter „Einführungsphase › Übungen und Prüfungsaufgaben“. Vorher standen sie unter „Qualifikationsphase (Mainzer Studienstufe) › Übungen und Prüfungsaufgaben“. Der Erzeuger setzt eine Aufgabe hinter das letzte der Ziele, die sie verlangt. Nach dem Entfernen liegen alle verbliebenen Ziele in der Einführungsphase.

Die RLP-Ansichten führen diese Quantenziele und Optikziele schon auf dem Ausgangsstand unter „Einführungsphase › Ergänzende Themen und Grundlagen“. Das Paket verschiebt sie nicht; dass sie dort stehen, ist ein vorbestehender Befund der Lernorte (Abschnitt [Vorbestehend](#vorbestehend-nicht-in-diesem-paket)). Die Lernorte in `de-rp-gk` und `de-rp-lk` (in `de-rp-sekii-gk` und `de-rp-sekii-lk` dieselben Abschnitte):

| Aufgabe | Ziel | Rolle | Lernort GK | Lernort LK |
|---|---|---|---|---|
| `b585ff81` | `d05a146f` Diskrete Energien im unendlichen Potenzialtopf berechnen | verlangt, gedeckt | Q › Übungen und Prüfungsaufgaben › Notwendige Grundlagen (wie auf dem Ausgangsstand) | E › Übungen und Prüfungsaufgaben (vorher in den Q-Übungen) |
| | `d5bff282` Zeitentwicklung von Quantenzuständen einordnen | verlangt, gedeckt | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen | ebenso |
| | `727d0946` Realitätsbegriff in der Quantenphysik diskutieren | verlangt, gedeckt | ebenda | ebenso |
| | `b9fcbad4` Lokalität und Verschränkung einordnen | verlangt, gedeckt | ebenda | ebenso |
| | `9e881b3b` Orts-Impuls-Unbestimmtheit | gedeckt | E › Ergänzende Themen und Grundlagen › Grundlagen: Das Messproblem in der Quantenphysik | ebenso |
| | `b05da028` Das Messproblem in der Quantenphysik | gedeckt | ebenda | ebenso |
| `36d5b915` | `91683676` Spektren mit Beugungsgitter deuten | verlangt, gedeckt | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen | ebenso |
| | `709e688c` Auflösungsvermögen optischer Instrumente | verlangt, gedeckt | E › Übungen und Prüfungsaufgaben › Vorbereitung: Auflösungsvermögen optischer Instrumente (vorher in den Q-Übungen) | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen |
| | `6270e558` Interferenz am Doppelspalt | gedeckt | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen | ebenso |
| | `f6a3a602` Beugung am Einzelspalt berechnen | gedeckt | E › Übungen und Prüfungsaufgaben › Vorbereitung: Beugung am Einzelspalt berechnen (vorher in den Q-Übungen) | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen |

**Nur Stoff, der vorher gelernt ist.** `36d5b915`: In jeder der vier Ansichten steht jedes der 130 Ziele seiner Voraussetzungshülle vor der Aufgabe; keines steht dahinter, keines fehlt in der Ansicht. `b585ff81`: In den beiden LK-Ansichten gilt dasselbe für alle 147 Ziele, auch für `d05a146f`, das mit der Aufgabe in die E-Übungen rückt. In den beiden GK-Ansichten ist `b585ff81` kein Ziel des Grundkurses (eigene Tags); die Ansicht nennt die Aufgabe weiter in den E-Übungen, aber ein Lernender des Grundkurses bekommt sie nicht. Dort steht nur `d05a146f` hinter ihr, in den Übungen der Qualifikationsphase (das neue Paar oben). In `de-rp-gk` und `de-rp-sekii-gk` rücken außerdem sechs Mathematikvorbereitungen aus „Qualifikationsphase › Notwendige Grundlagen“ in die „Notwendigen Grundlagen“ der E-Übungen: `19f170e4`, `571793bd`, `94b48b93`, `c63bbffd` (Vektoren), `97b3232d` und `c8818eae` (Sinus- und Kosinuswerte am Einheitskreis). In `de-rp-sekii-gk` rückt dazu `06194412` Verschiebungen zeichnen und verketten innerhalb der Einführungsphase aus „Weitere Grundlagen“ in die „Notwendigen Grundlagen“. Der Erzeuger der Mathematikbindung hat jeden neuen Bedarfsort ohne Befund angenommen.

Die Orte aller Ziele beider Hüllen in den vier Ansichten, vorher und jetzt, stehen in den [Lernorten](rlp-learning-places.actual.json).

Ob die Einführungsphase von Rheinland-Pfalz diese beiden Aufgaben tragen soll, sieht die Prüfrunde an. Dieses Paket entscheidet darüber nicht.

## Rollen und Kursregel

Gezählt ist je Ansicht, ob ein Ziel reguläres Ziel (Z), Vorbereitung (V) oder nicht Teil der Lernbasis (∅) ist, so wie das Backend die Ansicht projiziert. Die neun Aufgaben sind in 64 Ansichten aus 14 Ländern und der bundesweiten Familie reguläre Ziele, `72649cf5` nur in Grundkursen. Baden-Württemberg und Bayern führen keine von ihnen.

- **Ohne Kursregel:** 32 Rollen ändern sich, alle bei `b585ff81`: In den 32 Grundkursansichten mit diesen Aufgaben ist es kein Ziel mehr (Z → ∅), weil seine eigenen Tags nur den Leistungskurs nennen. Sonst ändert sich keine Rolle in den 90 Ansichten. [Zählung](role-changes.actual.json)
- **Mit der Kursregel aus #398** (eine Aufgabe gehört nur zum Kurs, wenn alles, was sie direkt verlangt, zum Kurs gehört): 96 Rollen in 32 Grundkursansichten ändern sich. [Zählung](role-changes-course-rule.actual.json)
  - `ab2b9c0f`, `eecb0af8` und `f532c772` werden in allen 32 Grundkursansichten angeboten (∅ → Z). Sie verlangen kein Ziel nur des Leistungskurses mehr.
  - `b585ff81` bleibt im Grundkurs ∅ wie auf dem Ausgangsstand. Vorher blendete es die Kursregel aus, jetzt lassen es schon seine eigenen Tags weg. Die Rolle von `d05a146f` ändert sich nicht.
  - `22bdd29e`, `36d5b915` und `4daef009` bleiben im Grundkurs ausgeblendet. Sie verlangen weiter je ein Ziel nur des Leistungskurses: `5476480f` Fotoeffekt-Daten auswerten, `709e688c` Auflösungsvermögen optischer Instrumente, `e6a50c74` Strahlendosis und Schutz.

Je Land (GK-Ansichten mit diesen Aufgaben; die drei rechten Spalten zählen Aufgabe × GK-Ansicht, jeweils vorher → nachher):

| Land | Ansichten | davon GK | Aufgabe × Ansicht als Ziel ohne Kursregel | im GK durch die Kursregel ausgeblendet | im GK nicht angeboten |
|---|---:|---:|---:|---:|---:|
| Hessen | 10 | 4 | 68 → 64 | 28 → 12 | 28 → 16 |
| BB, BE, HB, HH, MV, NI, NW, RP, SH, SL, SN, ST, TH und die bundesweite Familie, je | 5 | 2 | 34 → 32 | 14 → 6 | 14 → 8 |
| Baden-Württemberg, Bayern, je | 5 | 2 | 0 | 0 | 0 |
| zusammen | 90 | 36 | 544 → 512 | 224 → 96 | 224 → 128 |

„Nicht angeboten“ zählt die Aufgaben, die die Kursregel ausblendet, und `b585ff81`, das seine Tags weglassen (32 der 128).

**Mit vollständiger Hülle.** Das Backend liest die Kursregel an den direkten Voraussetzungen. Gezählt ist hier zusätzlich die ganze eigene Voraussetzungshülle jeder Aufgabe. [Zählung](course-rule-closure.actual.json)

- `ab2b9c0f`, `eecb0af8` und `f532c772`: Die ganze Hülle ist frei von Zielen nur des Leistungskurses, in allen 36 Grundkursansichten.
- `b585ff81`: Seine eigenen Tags nennen nur den Leistungskurs; in den 36 Grundkursansichten ist es keine Aufgabe des Kurses („other-course task“ in der Zählung). In den LK-Ansichten ist seine Hülle frei von Zielen des anderen Kurses. Dass `b9fcbad4` (GK und LK) das Ziel `8c97c234` nur des LK verlangt, ist eine Kursgrenze, die schon vorher bestand.
- `22bdd29e`, `36d5b915`, `4daef009`: weiter ausgeblendet, siehe oben.

## Abgeleitete Belege

- **Semantikarten-Ledger** `physik.semantic-kinds.json`: Die Fingerabdrücke der acht geänderten Aufgaben sind erneuert, der von `b585ff81` nach der Nachbesserung noch einmal (der Fingerabdruck liest die Tags). Die Pfeilentscheide aller acht behalten ihre Einstufung „nicht erforderlich“ und zeigen auf den [Nachfolgebeleg](directed-quantity-arrow-decisions.successor.actual.json).
- **Pfeilprüfung:** Beim [K4-Beleg](k4-current-offer.successor.actual.json) und bei den [Pfeilverbrauchern](arrow-consumers.successor.actual.json) ändern sich nur Hashes. Die Zeiger stehen in `scripts/config/physics-arrow-current-receipts.json`. Der Vertragsfingerabdruck der Pfeilprüfung liest keine Tags; die Nachbesserung ändert dort nur Hashes der vier neu erzeugten Ansichten.
- **Mathematikbindung** `app/scripts/config/math-foreign-acquisition-demand-v2.json`: mit dem Erzeuger erneuert. 22 Ansichts-Hashes ändern sich. In Rheinland-Pfalz und im Saarland wechseln einige erste Verbraucher von Mathematikzielen und deren Phase (Rheinland-Pfalz Q → E mit `36d5b915`, Saarland E → Hauptphase mit `50328a4f` statt `eecb0af8`). Der Erzeuger hat jeden Bedarfsort angenommen. Die Nachbesserung erneuert davon vier Hashes (`de-rp-gk`, `de-rp-sekii-gk`, `de-sn-gk`, `de-sn-sekii-gk`), weil der Erzeuger der Länderansichten diese vier Ansichten neu geschrieben hat; sonst ändert sich an der Bindung nichts.
- **[Referenzorte](reference-place-successor.actual.json):** Nachfolger des Belegs des Diodenpakets für 22 Ansichten. Beide Tests spielen die Kette zurück (`scripts/test_generate_laender_physics_stage_views.py`, `app/scripts/testPhysicsGoalBookInputs.ts`).
- **W1-Lesart:** Die acht geänderten Bewertungsnutzlasten stehen im eingefrorenen Index. `scripts/config/w1-scored-payload-successors.json` hat dafür acht neue Einträge, die auf den Nachfolgebeleg der Aufgabenkanten zeigen. Im selben schlanken Baum gemessen, Ausgangsstand gegen diesen Stand: Physikzeilen mit Beleg 678 → 670, Ledgerzeilen 860 → 852, Mathematik unverändert 1182; 351 → 367 Zeilen verlassen den Beleg, 22 bleiben ungebunden; bewertete Nutzlasten 238 → 230 unverändert und 1 → 9 mit Nachfolgebeleg; Vorbereitungspins 166 → 165 von 224 (`72649cf5` verlässt den Beleg).
- **Physiktest der Zielbuch-Eingaben:** Die eingefrorene Vorbereitungshülle von `72649cf5` (W1) verliert genau `d30fd37b` und `d168ae5d`; der Test liest das aus dem Nachfolgebeleg. Die Zahl der Physikkanten in andere Kataloge steigt von 167 auf 168 (die Ersatzkante auf `a6469c01`).
- **Visualisierungs-QA-Ledger** und **Begründungsberichte der Quellen:** unverändert, beide Prüfungen bestehen.
- **Reifestatus** `docs/qa-ci/status/`: im schlanken Baum zweimal erzeugt (Ausgangsstand mit den Basisbytes, dann dieser Stand) und nur der Unterschied übertragen. Physik zählt mit den Knoten anderer Kataloge 1697 statt 1712 Kanten (alle Fächer 11557 statt 11572), 171 statt 170 Verweise in andere Kataloge, und sieben Ziele verlassen die V9-Bindungsliste. Die Nachbesserung ändert eine Zahl: Im Bereich `canonical-physics-sek1` zählt `CQR-104` 13698 statt 13714 Zielvorkommen der bundesweiten Familie, die die Stufenzuständigkeit eines Landes ausschließt (`nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority`). Reifestufen, Regeln und Bereiche sind unverändert; Physik bleibt M7.
- **[Routenzahlen der Sekundarstufe I](physics-sek1-route-metrics.successor.actual.json):** Nachfolger des W1-Belegs der Vektorleiter (`math-planar-vector-ladder-20261128-v1/goal-book-w1-cqr104.actual.json`), dessen 51 Zahlen der Physiktest der Zielbuch-Eingaben mit dem Status vergleicht. Genau eine Zahl ändert sich, um 16: Die bundesweiten Grundkursansichten führen `b585ff81` nicht mehr als Ziel, also schließt die Zuständigkeit der Sekundarstufe I es dort nicht mehr aus. Der Test misst die Spur einmal auf dem jetzigen Katalog und einmal mit `GK` zurück in den Tags von `b585ff81` (nur im Speicher). Die beiden Messungen unterscheiden sich genau in dieser Zahl, um genau diese Werte; die Tags allein bewegen sie also. Keine Ansicht der Sekundarstufe I ändert sich.

## V9 und vertiefte Prüfung

**V9.** Das eingefrorene Register ist unverändert. V9 bindet den ganzen Zielkörper. Aktiv sind vorher 93 und nachher 86 der 156 Physikeinträge, insgesamt 1228 und 1221. Sieben Aufgaben verlieren ihre aktive Übernahme: `22bdd29e`, `36d5b915`, `4daef009`, `72649cf5`, `ab2b9c0f`, `b585ff81`, `f532c772`. `be6d4895` ist unverändert und war schon vorher nicht aktiv. `eecb0af8` steht nicht im Register. Für jede der acht geänderten Aufgaben ist die Prüfung auf dem aktuellen Stand die unabhängige Prüfung oben. [V9-Bindung](v9-current-binding.actual.json)

**Vertiefte Prüfung** (`reportDeepUnderstandingRollout.ts --mode=check`): Beide Berichte, Ausgangsstand und dieser Stand im selben schlanken Baum, haben für jedes Fach dieselben Zahlen und je einen blockierenden Befund. Sie unterscheiden sich nur in den aktiven Übernahmen aus V9. Der Exit-Code 1 kommt auf beiden Seiten von den nicht vorhandenen Zielbildern im schlanken Baum. [Vertiefte Prüfung](deep-understanding-current.actual.json)

## Gespeicherte Lernpläne

Gemessen mit dem Backend (Regel E, #426), in zwölf Bereichen: Hessen (G9) und Niedersachsen, je Oberstufe und stufenübergreifend, je GK, LK und GK+LK. Je Bereich gibt es einen Lernfokus mit allen Zielen dieses Pakets, einen Block je Aufgabe und einen Block je Abschnitt der Lernansicht, der eines dieser Ziele hält. Alle Blöcke sind auf dem Ausgangsstand gespeichert und dann auf dem Ausgangsstand und auf diesem Stand gelesen. Gemessen ist je Block: lesbar oder veraltet, was ausgelesen wird, der Fortschrittszähler, das nächste angebotene Ziel, der Rückweg über die Sicherung und eine Bearbeitung. [Messung](stored-plans.actual.json)

- 334 Blöcke, davon 257 auf dem Ausgangsstand gespeichert. Die übrigen 77 ließen sich dort nicht anlegen: 32 Aufgabenblöcke in einem Kurs, der die Aufgabe auf dem Ausgangsstand nicht anbot (je sieben in den vier GK-Bereichen, `72649cf5` in den vier LK-Bereichen); 40 Abschnitte, die eine Plan-Auswahl nicht annimmt (in Niedersachsen die Vorbereitungsabschnitte einzelner Ziele, in Hessen ein Abschnitt der Relativität im GK); 4 leere Abschnitte; ein GK-Abschnitt mit einem Terminkonflikt der Voraussetzungen.
- **Kein Block liest sich anders.** Auf beiden Seiten ist keiner veraltet, keiner liest ein Ziel aus, jeder Rückweg über die Sicherung gibt dieselben Blöcke, jede Bearbeitung gelingt; Fortschrittszähler und nächstes Ziel sind in allen 257 Blöcken gleich.
- Im Grundkurs (Hessen und Niedersachsen, je Oberstufe und stufenübergreifend) wächst der Planungsbereich um drei Ziele: `ab2b9c0f`, `eecb0af8` und `f532c772` (Hessen Oberstufe 435 → 438, stufenübergreifend 525 → 528; Niedersachsen 407 → 410 und 491 → 494). Ein gespeicherter Plan liest diese drei Aufgaben nicht mehr aus. `b585ff81` bleibt im Grundkurs außerhalb des Planungsbereichs wie auf dem Ausgangsstand. LK und GK+LK bleiben gleich.
- Kein Ziel verlässt einen Lernbereich. Ein Plan wird durch dieses Paket weder veraltet noch kürzer.

Gemessen nach der Nachbesserung; Variante A hatte im Grundkurs fünf Ziele mehr gezählt (mit `b585ff81` und `d05a146f`). Die beiden Backend-Tests mit Q4-Plänen, die vor der Kursregel gespeichert wurden, erwarten deshalb wieder, was sie auf dem Ausgangsstand erwarteten: Hinter einem fertigen Block „Quantenobjekte“ geht der Plan mit der E.1-Eröffnung weiter. Eine neue Q4-Auswahl im Grundkurs nimmt nur `f532c772` mit.

## Läufe

Alle Läufe im schlanken Arbeitsbaum, am 8. Dezember 2026 und nach dem Einmischen von `main` am 9. Dezember 2026. „Ausgangsstand im selben Baum“ heißt: die Bytes von `d6ad494b36` aller geänderten Dateien schreibgeschützt über den Arbeitsbaum gelegt und den Ordner dieses Belegs ausgeblendet.

### Nach dem Einmischen von #442

Am 9. Dezember 2026 auf dem Merge `7a2dc4341d` mit `main` auf `ec6930942c` (Fall 9 der Mathematik, #442, und Formeln in der ChatGPT-Spur, #443). Vorher lief dieselbe Kombination auf einem lokalen Hilfszweig (`e6d447cd43`: dieser Zweig mit dem Kopf `eb14a3486f` von #442). Der Merge übernimmt dessen Auflösung; gegenüber dem Hilfszweig kommen nur die 25 Dateien von #443 dazu, keine davon unter `curricula/` oder `docs/qa-ci/status/`. Dieses Paket landet nach Fall 9 und erzeugt deshalb neu, was beide ändern:

- **K4-Pfeilbeleg** ([K4-Beleg](k4-current-offer.successor.actual.json)): auf dem Merge-Stand neu erzeugt. Es ändert sich nur der Hash des Mathematikkatalogs (`cb1ad7dc…`, der Katalog nach Fall 9, bytegleich mit #442). Der Beleg der Pfeilverbraucher bleibt unverändert. Beide Zeiger in `scripts/config/physics-arrow-current-receipts.json` zeigen weiter auf diesen Ordner.
- **Reifestatus** `docs/qa-ci/status/`: die Dateien von #442 und der Unterschied zweier Erzeugungen im selben schlanken Baum, einmal mit den Bytes von `eb14a3486f` für die 43 geänderten Dateien und ohne diesen Ordner, einmal auf dem Hilfszweig. Der Unterschied ist derselbe wie beim Merge mit `main` (Abschnitt [Nach dem Einmischen von main](#nach-dem-einmischen-von-main)). Gegenprobe: Der Merge-Stand unterscheidet sich im JSON vom Stand vor dem Merge genau so wie #442 von `07d9d1e4f2`, bis auf den Zeitstempel. Die aus der JSON-Datei gerenderten Markdown-Dateien sind bytegleich. Was `--check` im schlanken Baum als veraltet meldet, ist auf #442 und auf dem Merge-Stand gleich.
- **Kartenbericht** `docs/qa-ci/status/memory-card-review-canonical-physics-full.md` (Commit `7344931f3b`): Die hessische Grundkursansicht zeigt 567 statt 568 sichtbare Ziele, weil `b585ff81` seit der Nachbesserung nur noch den Leistungskurs nennt. Die Curriculum CI von #444 (Run [48247633040](https://github.com/enpasos/skillpilot/actions/runs/48247633040)) fand den veralteten Bericht. Lokal war er durchgerutscht: `quality:curriculum-status:check` prüft nur die drei Statusdateien. Die CI erzeugt dagegen mit `npm run quality:curriculum-status` vorher alle Kartenberichte neu und vergleicht den ganzen Ordner. `quality:memory-card-review:report:all` auf dem Hilfszweig ändert nur diesen Bericht.
- **Planprüfung** (`LearningPlanCompatibilityCacheIntegrationTest`, von `main` seit dem ersten Merge): Der Test `theReadingWithoutTheCourseRuleOfTasksIsAnotherCheck` nahm die Wellenaufgaben `eecb0af8` und `ab2b9c0f` als Aufgaben, die der Grundkurs nach der Kursregel nicht anbietet. Seit diesem Paket bietet er sie an: `eecb0af8` verlangt die LK-Wellengleichung `e160acb4` nicht mehr, `ab2b9c0f` statt seiner beiden LK-Ziele die Ersatzkante auf `cb0ced6d`. Die backend-ci von #444 fand den Test (1 von 3385). Er nimmt jetzt die Q2-Klausuraufgabe `50328a4f`. Sie ist in „Übungen Q2“ die einzige Aufgabe mit GK- und LK-Tag, die die Kursregel aus dem Grundkurs nimmt. `d350cfa7` und `acf192a8` nennen nur den Leistungskurs; sie nimmt schon der Kursfilter heraus, auch ohne die Kursregel. Mit `CourseTaskScopeIntegrationTest` zusammen: 36 Tests bestanden, 1 Messmethode übersprungen (nur mit `SKILLPILOT_I212_MEASURE=1`); Protokoll sha256 `606a40df2f7f7e15b247a283f14bfa239d83d8541d00d4fa6837d3401b037159`.
- **Katalogsicht**: unverändert 934 Einheiten, 257 mit Aufgabe; von 1059 Aufgaben schließen 199 ab, 810 rücken, 18 prüfen nichts.
- **W1**: Physik 670 und Ledger 852 Zeilen mit Beleg wie vorher; die Mathematik hat durch Fall 9 1152 statt 1155, deshalb verlassen 397 statt 394 Zeilen den Beleg.
- **Auf dem Merge-Stand `7a2dc4341d` selbst**: `quality:memory-card-review:report:all` lässt `docs/qa-ci/status/` unverändert. Pfeilbelege und K4-Beleg sind bytegleich mit dem Hilfszweig.

| Lauf auf dem Hilfszweig | Ergebnis |
|---|---|
| `validate:graph`, `check:transitive-minimality`, `test:transitive-minimality` | bestanden |
| `generate_laender_physics_stage_views.py --check` und die beiden hessischen Prüfungen | bestanden |
| `check:math-duration-composition-views`, `check:he-math-duration-projection` | bestanden |
| `validate:composition-views` | bestanden: 387 Ansichten, 0 Fehler, 2576 Warnungen |
| `validate:learning-units`, `test:learning-unit-contracts`, `testTaskUnitPlacement` | bestanden, 0 Befunde der Stufe 1 |
| `test:physics-goal-book-inputs` | bestanden (W1 siehe oben) |
| `test:physics-source-method-routes` (Pfeilprüfungen) | bestanden |
| `quality:memory-card-review:check:all`, `test:memory-card-origins` | bestanden |
| die sechs Prüfungen der Quellbegründungen, `check:generated-doc-notices`, `check:generated-status-registry` | bestanden |
| `test:curriculum-maturity-floors`, `check:curriculum-maturity-floors` | bestanden |
| `validate_schemas.py`, `generate_curriculum_package_learning_unit_contracts.py --check`, `validate_curriculum_package_contracts.py` | bestanden |
| `run_curriculum_release_model_conformance.sh` (wie in der CI mit `committed-bindings`) | Ableitung v1.3, Bereitschaftsbindungen und Quellprüfung bestanden; die Zeichnungsprüfung und die Redistributionsprüfung brauchen Mathematik-Zielbilder, die der schlanke Baum nicht hat |
| `test:deep-understanding-rollout` | scheitert wie auf dem Ausgangsstand (dieselbe Assertion zu fehlenden Mathematik-Zielbildern) |
| `quality:curriculum-status:check` | Untergrenzen bestanden; veraltet nur im schlanken Baum (siehe oben) |
| Gradle, dieselben 17 Klassen wie beim Merge mit `main` | 610 Tests, 0 fehlgeschlagen, 2 übersprungen (aus denselben Gründen); drei Tests mehr kommen aus #442 in `CourseTaskScopeIntegrationTest`. Protokoll sha256 `0c62b94cbeda27bc13507922701ba76eca5802d29e42f1bf550f183a40fba923` |

### Nach dem Einmischen von main

Am 9. Dezember 2026 auf dem Merge `5e5febdfda` mit `main` auf `07d9d1e4f2` (Paket MA, #438, und die Kartenübung in ChatGPT, #440). Dieses Paket landet nach MA und erzeugt deshalb neu, was beide ändern:

- **K4-Pfeilbeleg** ([K4-Beleg](k4-current-offer.successor.actual.json)): auf dem Merge-Stand neu erzeugt. Gegenüber dem Stand vor dem Merge ändert sich nur der Hash des Mathematikkatalogs (`0777dbcb…`, der Katalog nach MA). Der Beleg der Pfeilverbraucher bleibt unverändert. Beide Zeiger in `scripts/config/physics-arrow-current-receipts.json` zeigen auf diesen Ordner.
- **Reifestatus** `docs/qa-ci/status/`: die Dateien von `main` und der Unterschied zweier Erzeugungen im selben schlanken Baum, einmal mit den Bytes von `main` für die 37 geänderten Dateien und ohne diesen Ordner, einmal auf dem Merge-Stand. Der Unterschied ist genau der dieses Pakets: Sieben Physikaufgaben verlassen die V9-Bindungsliste; alle Fächer zählen 11561 statt 11576 Kanten und 188 statt 187 Verweise in andere Kataloge, die Physik 1697 statt 1712 und 171 statt 170; `CQR-104` in `canonical-physics-sek1` zählt 13698 statt 13714. Die aus der JSON-Datei neu gerenderten Markdown-Dateien sind bytegleich. Was `--check` im schlanken Baum als veraltet meldet, ist auf `main` und auf dem Merge-Stand zeilengleich (124 Zeilen JSON, 12 Zeilen Markdown); es kommt also nur vom schlanken Baum.
- **Katalogsicht** (`validate:learning-units`, Konfigurationen `catalog:<subject>`): 934 Einheiten, 257 davon mit Aufgabe; von 1059 Aufgaben schließen 199 die Einheit darüber ab, 810 rücken (`main`: 256, 200 und 809). Der Unterschied ist die eine Physikaufgabe dieses Pakets. `AGENTS.md` und `CLAUDE.md` nennen die neuen Zahlen.
- **W1** (`test:physics-goal-book-inputs`): Physik 670 und Ledger 852 Zeilen mit Beleg wie vor dem Merge; Mathematik 1155 statt 1182 durch MA, deshalb verlassen 394 statt 367 Zeilen den Beleg.

| Lauf | Ergebnis |
|---|---|
| 89 Schritte (dieselben wie nach der Nachbesserung) | 85 bestanden. Nr. 44 `test:deep-understanding-rollout`, Nr. 83 `check:docs-links` und Nr. 84 `check:terminology` scheitern wie auf dem Ausgangsstand, mit denselben Befunden (dieselbe Assertion zu fehlenden Mathematik-Zielbildern, dieselben 771 Verweise, dieselben Terminologiebefunde in Dateien außerhalb dieses Pakets). Nr. 88 meldet den Status im schlanken Baum als veraltet (siehe oben); die Untergrenzen bestehen gegen `origin/main`. |
| darunter `generate_laender_physics_stage_views.py --check` und die beiden hessischen Prüfungen | bestanden: 80 Ansichten; 4 und 6 hessische Ansichten |
| darunter `validate:graph`, `check:transitive-minimality` | bestanden: 549 Landschaften; Physik 1697 Kanten, 0 Befunde |
| darunter `validate:composition-views`, `validate:learning-units` | bestanden: 387 Ansichten, 0 Fehler, 2576 Warnungen; 0 Befunde der Stufe 1 |
| darunter `test:physics-goal-book-inputs`, `test:learning-unit-contracts`, `testTaskUnitPlacement`, `test:physics-assessment-projection` | bestanden; 64 Ansichten, 4516 Übungsaufgabenpaare, 512 Abiturpaare |
| darunter `quality:curriculum-status:check` (Untergrenzen), `check:curriculum-maturity-floors` | Untergrenzen bestanden: 21 Lehrpläne, 12 Bereiche; Physik bleibt M7 |
| Gradle, 17 Klassen in einem Lauf: die 16 Klassen von Variante A ohne `ClaudeV1CompletionRouteIntegrationTest`, dazu `LearnerServiceTest` und `ProvisionedCurriculumPackageConformanceTest` (beide von `main` geändert) | 607 Tests, 0 fehlgeschlagen, 2 übersprungen (`ProvisionedCurriculumPackageConformanceTest` braucht den Paketspeicher der repositoryweiten Konformität; eine Messmethode von `TaskUnitPlacementCatalogTest` ist abgeschaltet); Protokoll sha256 `7eaa68ce6c2eb51b8a6122e5dec8e30741ddd7e43af79fe52248bbb32d53bbf1` |
| Gradle `ClaudeV1CompletionRouteIntegrationTest`, allein | 1225 Tests bestanden, 0 übersprungen (vor dem Merge 1236 mit den zwölf Fällen der Planmessung; dazu kommt der Test aus MA); Protokoll sha256 `ea47d4adfac283fb508d3489ca42e2dc0309c9f82570f0cd091f794ab499a97e` |

`ClaudeV1CompletionRouteIntegrationTest` lief zuerst mit im Lauf der 17 Klassen, parallel zu den Curriculum-Schritten. Dabei scheiterten 967 seiner Tests mit `unavailable`: Ein Schritt hatte eine Ansichtsdatei unter `curricula/` angefasst, und `CompletionProfileCatalog` schaltet die Abschlussberechnung ab, sobald sich eine gepinnte Curriculum-Datei ändert. Deshalb lief die Klasse danach allein, ohne parallele Schritte.

### Nach der Nachbesserung

Auf `e3747292e7` bis `b76f784dfb`, nach dem Einmischen von `main` (`0594d0ed78`, mit #435).

| Lauf | Ergebnis |
|---|---|
| `generate_laender_physics_stage_views.py --check` | bestanden: 80 Ansichten |
| `generate_hessen_physics_stage_views.py --check` und `--check --duration-views` | bestanden: 4 und 6 Ansichten, die hessischen Bytes bleiben |
| `validate:graph` | bestanden, 549 Landschaften |
| `check:transitive-minimality` | bestanden, 0 Befunde |
| `validate:composition-views` | bestanden: 387 Ansichten, 0 Fehler, 2576 Warnungen wie bei Variante A |
| `validate:learning-units` | bestanden, 0 Befunde der Stufe 1. Physikansichten gegenüber Variante A: Stufe 2 bleibt 11099, Stufe 3 24290 → 24461, Aufgaben in den Bäumen 8821 → 8789 (`b585ff81` fehlt in 32 Grundkursansichten; Ausgangsstand 8693). Die Katalogsicht ist gleich wie bei Variante A. |
| `quality:curriculum-status:check` | Untergrenzen bestanden (21 Lehrpläne, 12 Bereiche); `--check` meldet im schlanken Baum veraltet wie zuvor, übertragen ist nur der Unterschied |
| 89 Schritte (die 84 und fünf weitere: beide Erzeuger, `testTaskUnitPlacement`, die Statusprüfung, die Untergrenzen) | Im ersten Lauf auf `daf1cc3674` 81 bestanden. Vier scheiterten an der Nachbesserung selbst und bestehen mit den Testanpassungen von `eb3e3a78d3` und `b76f784dfb` in der Wiederholung: Nr. 1 `test:physics-goal-book-inputs` (die Routenzahl der Sekundarstufe I), Nr. 49 `test:learning-unit-contracts` und Nr. 87 `testTaskUnitPlacement` (dort war `b585ff81` noch im Grundkurs erwartet), Nr. 60 `test:physics-assessment-projection` (Übungsaufgabenpaare). Nr. 44 `test:deep-understanding-rollout`, Nr. 83 `check:docs-links` (771 fehlende Verweise) und Nr. 84 `check:terminology` scheitern wie auf dem Ausgangsstand, mit denselben Befunden außerhalb dieses Pakets; Nr. 88 ist die Statusprüfung (veraltet im schlanken Baum). Nr. 36 und 65 bestehen jetzt im ersten Lauf. |
| `test:physics-goal-book-inputs` | bestanden. W1 gleich wie bei Variante A: 670/1182/852 Zeilen mit Beleg, 367 verlassen, 22 ungebunden, 230 bewertete Nutzlasten unverändert, 9 mit Nachfolgebeleg, 165 von 224 Vorbereitungspins |
| `test:learning-unit-contracts` mit `testTaskUnitPlacement` | bestanden |
| `test:physics-assessment-projection` | bestanden: 64 Ansichten, 4516 Übungsaufgabenpaare, 512 Abiturpaare |
| `reportDeepUnderstandingRollout.ts --mode=check` | Bericht bytegleich mit Variante A (Exit 1 im schlanken Baum wie zuvor) |
| Dashboard `p2-he-ph-2`, Ausgangsstand und `e3747292e7` | unverändert: placed 116/116, incourse 489/505, sized 67/68, ordered 24/24, family 505/505 |
| Gradle `CourseTaskScopeIntegrationTest` | 23 Tests bestanden; Protokoll sha256 `d0d194739588fa6a1e9b54d383f870fa5bb900a7bfdb351d99f38d767f7e7e83` |
| Gradle `LearnerControllerIntegrationTest` | 39 Tests bestanden (Championzahl 212); Protokoll sha256 `39a595ae8448385b7f20317c19105fca53f1c93e56a93945d693fff689a9dbc8` |
| Gradle `ClaudeV1CompletionRouteIntegrationTest` mit `measure428Plans` | 1236 Tests bestanden, darunter die zwölf Bereiche der Planmessung ([Messung](stored-plans.actual.json)); Protokoll sha256 `953e5e184dac37deb865936689f92f013c1b9571f1c3d8996eac4e4fd9e00e41` |
| Gradle `ClaudeV1TaskUnitPlacementIntegrationTest` | 50 Tests bestanden; Protokoll sha256 `757b7b4df99eda029839c2a0d7c255102936ddbfd3b5178d6e28b5aaf4f3b3d7` |
| Gradle `ContentMaterialResolverTest` | 10 Tests bestanden; Protokoll sha256 `7f926c54687fb52a2359b54a4c6a47bc48bbe7eaec8ff0f5440b1cdf2e7a867d` |
| Gradle `GoalMappingRepositoryFixtureTest` | 87 Tests bestanden; Protokoll sha256 `c3054fad5115f2f6fb385f848cacfedac5862276447aba678faad403352d8e47` |

Die sechs Gradle-Klassen liefen einzeln auf dem Stand von `daf1cc3674` (Backend und Katalog sind bis `b76f784dfb` gleich): 1445 Tests, 0 fehlgeschlagen, 0 übersprungen. Die übrigen zehn der 16 Klassen von Variante A liefen auf diesem Stand nicht mehr; sie laufen nach dem Einmischen von `main` (Abschnitt [Nach dem Einmischen von main](#nach-dem-einmischen-von-main)).

### Variante A

Auf `47a87a9e2f` bis `5ca99b3e25`, vor der Nachbesserung.

| Lauf | Ergebnis |
|---|---|
| `generate_laender_physics_stage_views.py --check` | bestanden: 80 Ansichten, Rollen erhalten, Ansichten bytegleich mit dem Erzeuger |
| `generate_hessen_physics_stage_views.py --check` und `--check --duration-views` | bestanden, keine Änderung |
| `validate:graph` | bestanden, 549 Landschaften, mit `CQR-102` und `GVR-012` |
| `check:transitive-minimality` | bestanden, Physik 1697 Kanten, 0 Befunde |
| `validate:composition-views` | bestanden, 387 Ansichten, 0 Fehler |
| `validate:learning-units` | bestanden, 0 Befunde der Stufe 1; Physikansichten Stufe 2 11156 → 11099, Stufe 3 24532 → 24290, Aufgaben in den Bäumen 8693 → 8821 (die vier Aufgaben in 32 Grundkursansichten); Katalogsicht: eine Physikaufgabe rückt in eine Einheit, statt die Einheit darüber abzuschließen (alle Fächer 197 → 196 schließen ab, 802 → 803 rücken) |
| `quality:curriculum-status:check` | Untergrenzen bestanden (21 Lehrpläne, 12 Bereiche). `--check` meldet die drei Statusdateien als veraltet, weil der schlanke Baum nicht alle Eingaben hat; schon der Ausgangsstand erzeugt dort einen anderen Status als den eingecheckten. Übertragen ist nur der Unterschied Ausgangsstand → dieser Stand. |
| 84 Curriculum-Schritte (die Schritte von Fall 6 und die beiden Dokumentationsprüfungen) | 79 bestanden. Nr. 36 `test:stage-plan-materialization` scheiterte an der Grenze der Dateiwächter des Rechners und besteht in der Wiederholung mit `CHOKIDAR_USEPOLLING=true`. Nr. 65 `test:goal-book-pipeline` fand `pdfinfo` nicht und besteht in der Wiederholung mit poppler und den Druckschriften. Nr. 44 `test:deep-understanding-rollout` (Mathematik ohne Zielbilder im schlanken Baum), Nr. 83 `check:docs-links` (771 Verweise auf Dateien außerhalb des schlanken Baums) und Nr. 84 `check:terminology` (22 Befunde in Dateien anderer Fächer) scheitern auf dem Ausgangsstand im selben Baum gleich, mit denselben Befunden. |
| `testPhysicsGoalBookInputs` | bestanden, Ausgangsstand und dieser Stand (W1-Zahlen oben) |
| `testTaskUnitPlacement`, `test_generate_laender_physics_stage_views.py` | bestanden |
| `reportDeepUnderstandingRollout.ts --mode=check` | beide Seiten gleich, siehe oben |
| Dashboard `p2-he-ph-2` (Hessen Physik Oberstufe), Ausgangsstand und `2e1ac91bd4` | unverändert: placed 116/116, incourse 489/505, sized 67/68, ordered 24/24, family 505/505 |
| Gradle, Ausgangsstand: `measure428Plans` (zwölf Bereiche) | bestanden; Protokoll sha256 `63d68657eebfed060eff06be023391065a0374ec14bd83599a33b79483ffd98d` |
| Gradle, dieser Stand: 16 Klassen (`ClaudeV1CompletionRouteIntegrationTest` mit `measure428Plans`, `CourseTaskScopeIntegrationTest`, `LearnerControllerIntegrationTest`, `ClaudeV1TaskUnitPlacementIntegrationTest`, `CourseTaskScopeFixtureTest`, `CompositionViewServiceTest`, `ContentMaterialResolverTest`, `GoalMappingRepositoryFixtureTest`, `LandscapeServiceTest`, `CatalogUnitsByRuleTest`, `DeclaredCourseUnitsTest`, `TaskUnitPlacementCatalogTest`, `TaskUnitPlacementFixtureTest`, `LearnerLearningPlanServiceIntegrationTest`, `RegularTargetCreditIntegrationTest`, `RegularTargetOwnDemandTest`) | 1692 Tests, 1687 bestanden, 1 übersprungen, 5 fehlgeschlagen; Protokoll sha256 `4cf33bda9050dd7ed8ae6ec9a02ea8f4036203c4685e79aa79761efde0959e1a`. Die fünf zeigten die gewollte Wirkung der Kursregel und sind angepasst: `LearnerControllerIntegrationTest` zählt 213 statt 209 Grundkursthemen (die vier Aufgaben); zwei Fälle von `hessianDiodeTaskMoveKeepsHistoricalPlanSelections` (eine neue Q4-Auswahl im GK nimmt `b585ff81`, `f532c772` und `d05a146f` mit); zwei Fälle von `hessianQ4CutKeepsHistoricalPlanSelections` (ein vor der Kursregel gespeicherter Block „Quantenobjekte“ enthält `b585ff81`, das wieder gilt; der Plan geht hinter dem fertigen Block mit dem ersten Ziel weiter, das das Personal Curriculum dann anbietet, nicht mehr mit der E.1-Eröffnung) |
| Gradle, Wiederholung der drei angepassten Testmethoden | bestanden: 121 Tests (alle 120 Fälle der beiden Planmethoden und der Championtest), 0 fehlgeschlagen; Protokoll sha256 `b3875b75e4392369babff50c08938d5e6c2be6fc6a888787f34cef947672fb66` |

## Pflichten danach

- **K428b:** je eine kurze eigene Aufgabe für `d30fd37b`, `68020906` und `b9fcbad4`, danach die drei Kanten heraus.
- Die vier vorbestehenden Befunde (Abschnitt oben).
- Die Kursgrenze `b9fcbad4 → 8c97c234` (ein Ziel beider Kurse verlangt ein Ziel nur des LK).
- Die Prüfrunde zu den beiden Aufgaben in den E-Übungen von Rheinland-Pfalz.
- Die Lernorte der Optik- und Quantenziele in Rheinland-Pfalz (Abschnitt [Vorbestehend](#vorbestehend-nicht-in-diesem-paket)): ein Folgepaket der Lernorte.
- Das Paar `b585ff81` vor `d05a146f` in `de-rp-gk` und `de-rp-sekii-gk`: Die Ansicht nennt eine Aufgabe, die der Grundkurs nicht anbietet, vor einer Vorbereitung, die der Erzeuger nach dem Bedarf des Grundkurses setzt. Lernende sehen es nicht; es verschwindet mit der Berichtigung der Lernorte oder einer Regel des Erzeugers für Aufgaben nur des anderen Kurses.
