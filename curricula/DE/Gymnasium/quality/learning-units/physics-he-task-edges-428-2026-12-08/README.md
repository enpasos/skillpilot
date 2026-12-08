# Physik · Aufgabenkanten ohne Prüfung (#428)

Stand vom 8. Dezember 2026. Ausgangsstand ist `d6ad494b36` (Zweig `fix/physik-he-aufgaben-dioden`, PR #435).

Neun Physikaufgaben setzten 21 Ziele direkt voraus, die keine ihrer Teilaufgaben prüft. Eine direkte `requires`-Kante einer Aufgabe ist eine Anrechnung: Wer die Aufgabe besteht, dem wird das Ziel angerechnet. Zwei unabhängige Lesungen fanden diese 21 Kanten (Issue #428).

Dieses Paket entfernt 18 der 21 Kanten aus `requires` und, wo vorhanden, auch aus `examData.coveredGoalIds`. Drei Kanten bleiben als ausgewiesene Ausnahme, bis ihre Ziele eine eigene Aufgabe haben (Abschnitt [Bleibt bis zur eigenen Aufgabe](#bleibt-bis-zur-eigenen-aufgabe)). Fällt durch das Entfernen ein Ziel aus der Voraussetzungshülle, das eine Teilaufgabe braucht, kommt eine direkte Ersatzkante auf genau dieses Ziel hinzu. Sonst kommt keine Kante hinzu. Aufgabentext, Musterlösung, Bewertung und Punkte bleiben unverändert.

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

Die Physik hat jetzt 1697 statt 1712 eigene Kanten (18 entfernt, 3 Ersatzkanten). Von ihnen führen 171 statt 170 in einen anderen Katalog; neu ist die Ersatzkante auf das Mathematikziel `a6469c01`.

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
- Die Ersatzkanten von `72649cf5`, `ab2b9c0f` und `f532c772` sind nötig und richtig (Tabelle oben).
- Variante A nimmt nur drei Entfernungen zurück. Sie bringt Ziele in die Hülle zurück und nimmt keines heraus. Die Prüfung deckt damit auch diesen Stand.

Der [Nachfolgebeleg der Aufgabenkanten](task-edge-successor.actual.json) hält je Aufgabe fest: die entfernten Kanten mit beiden Lesungen, die Ersatzkanten mit Begründung und Prüfurteil, die Digests von `examData` vorher und nachher, die Hüllengrößen und die Ziele, die die Hülle verlassen. Er nennt auch die drei zurückbehaltenen Kanten.

### Entscheidungen nach der Prüfung

- **`f532c772 → 6596405a` (Potenzgesetze) ist nicht gesetzt.** Die Prüfung fand diese zunächst gesetzte Ersatzkante entbehrlich. Nr. 1 und 2 rechnen mit Zahlen in Zehnerpotenzschreibweise, nicht mit algebraischen Potenzgesetzen. Die Zehnerpotenzziele bleiben über `a6469c01` in der Hülle.
- **`be6d4895 → d168ae5d` (Elastische Stöße) ist nicht gesetzt.** Die Prüfung hielt sie für nötig, solange `d30fd37b` entfernt war. Mit der zurückbehaltenen Kante auf `d30fd37b`, das `d168ae5d` direkt verlangt, wäre sie transitiv redundant. `be6d4895` ist damit gegenüber dem Ausgangsstand unverändert.
- **`8c97c234` (Delayed Choice) verlässt `coveredGoalIds` von `b585ff81`.** Keine Teilaufgabe prüft Delayed Choice; das bestätigen diese Prüfung und die unabhängige Prüfung des Pakets KK2. Mit der zurückbehaltenen Kante auf `b9fcbad4` liegt `8c97c234` wieder in der Hülle; R3 erzwingt die Streichung also nicht mehr. Sie bleibt, weil eine Deckungsangabe ohne Prüfung das Ziel ohne eigene Pflicht ließe.

Keine andere Aufgabe mit einer zurückbehaltenen Kante hat eine Ersatzkante.

## Vorbestehend, nicht in diesem Paket

Diese Befunde bestanden schon auf dem Ausgangsstand. Sie bleiben offen:

- `ab2b9c0f` Nr. 4 (Schritt s4) braucht den Schritt von der Obertonstruktur zur Klangfarbe, `f06c581a`. Das Ziel lag schon vorher nicht in der Hülle.
- `f532c772` Nr. 2 (Schritt s2) wählt $t = s/c$ selbst. Das Geschwindigkeitsziel `37bf2eb6` lag schon vorher nicht in der Hülle.
- `be6d4895` nennt in `coveredGoalIds` die Cluster-ID `5a1b3cb2` (drittes Newtonsches Axiom). Sie liegt nicht in der Hülle; ihre beiden atomaren Ziele liegen darin und stehen einzeln in der Liste. R3 gilt für atomare Ziele.
- Die gleichphasigen Quellen: `ab2b9c0f` Nr. 2 setzt gleichphasige Quellen voraus, Material 2 nennt ihre Phasenlage aber nicht. Das ist ein Punkt des Aufgabentexts, und Texte ändert dieses Paket nicht.

Die R3-Prüfung der atomaren Deckungsziele zeigt vorher und nachher dieselben fünf Befunde im Physikkatalog (`0f5346d6`, `4a58df57`, `6ea3fb3c`, `78f5003e`, `dd99528a`), keinen bei den neun Aufgaben. Den Cluster `5a1b3cb2` liest sie nicht als atomares Ziel.

## Ansichten

Die hessischen Ansichten behalten ihre Bytes. 22 Ansichten anderer Länder ändern sich (`scripts/generate_laender_physics_stage_views.py`). Kein Ziel kommt in eine Ansicht hinzu oder fällt heraus. Es ändern sich nur Orte und Reihenfolgen. In keiner der 22 Ansichten entsteht ein neues Paar, in dem ein Ziel vor einem Ziel seiner Voraussetzungshülle steht. Solche Paare gab es schon vorher. In vier Ansichten sind es jetzt weniger, weil die Hüllen kleiner sind: `de-rp-gk` 365 → 356, `de-rp-sekii-gk` 363 → 354, `de-sl-lk` 323 → 313, `de-sl-sekii-lk` 582 → 375. [Reihenfolgeprüfung](view-order-check.actual.json)

| Ansichten | Was sich ändert |
|---|---|
| GK und Oberstufe GK von Bremen, Mecklenburg-Vorpommern, Niedersachsen, Nordrhein-Westfalen, Schleswig-Holstein und Sachsen (12) | Die Vorbereitungsabschnitte der LK-Ziele `57ec031c` und `79da5c34` (Relativität) rücken an die spätere Stelle ihres Bedarfs. In Niedersachsen rückt dazu die Vorbereitung `3b50255a` (Zerfallsreihen). |
| GK, LK, Oberstufe GK und LK von Rheinland-Pfalz (4) | `36d5b915` und `b585ff81` rücken von den Übungen der Qualifikationsphase in die Übungen der Einführungsphase, mit ihnen `d05a146f`, `709e688c`, `f6a3a602` und in den GK-Ansichten sechs Mathematikvorbereitungen (siehe unten). |
| GK, LK, Oberstufe GK und LK des Saarlands (4) | Die Vorbereitungen von `eecb0af8` und `ab2b9c0f` (Wellenpakete, Phasensprünge, Wellengleichung) und die Mathematikvorbereitungen zu Sinus, Kosinus und quadratischen Funktionen rücken an die spätere Stelle ihres Bedarfs: im GK aus den Übungen der Einführungsphase in die Hauptphase, im LK aus den „Notwendigen Grundlagen“ in „Kraft und Bewegung“. |
| Sek I von Rheinland-Pfalz und dem Saarland (2) | nur Verweise und Reihenfolgen, kein Ort |

Die genauen Verweise je Ansicht stehen im [Beleg der Referenzorte](reference-place-successor.actual.json), dem Nachfolger des Belegs des Diodenpakets.

### Rheinland-Pfalz: die beiden Aufgaben in den E-Übungen

In allen vier RLP-Ansichten mit der Oberstufe (`de-rp-gk`, `de-rp-lk`, `de-rp-sekii-gk`, `de-rp-sekii-lk`) stehen `b585ff81` und `36d5b915` jetzt unter „Einführungsphase › Übungen und Prüfungsaufgaben“. Vorher standen sie unter „Qualifikationsphase (Mainzer Studienstufe) › Übungen und Prüfungsaufgaben“. Der Erzeuger setzt eine Aufgabe hinter das letzte der Ziele, die sie verlangt. Nach dem Entfernen liegen alle verbliebenen Ziele in der Einführungsphase.

Die RLP-Ansichten führen diese Quantenziele und Optikziele schon auf dem Ausgangsstand unter „Einführungsphase › Ergänzende Themen und Grundlagen“. Das Paket verschiebt sie nicht. Die Lernorte in `de-rp-gk` (in `de-rp-sekii-gk` dieselben; in den LK-Ansichten dieselben Abschnitte):

| Aufgabe | Ziel | Rolle | Lernort |
|---|---|---|---|
| `b585ff81` | `d05a146f` Diskrete Energien im unendlichen Potenzialtopf berechnen | verlangt, gedeckt | E › Übungen und Prüfungsaufgaben › Notwendige Grundlagen (Vorbereitung, vorher in den Q-Übungen) |
| | `d5bff282` Zeitentwicklung von Quantenzuständen einordnen | verlangt, gedeckt | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen |
| | `727d0946` Realitätsbegriff in der Quantenphysik diskutieren | verlangt, gedeckt | ebenda |
| | `b9fcbad4` Lokalität und Verschränkung einordnen | verlangt, gedeckt | ebenda |
| | `9e881b3b` Orts-Impuls-Unbestimmtheit | gedeckt | E › Ergänzende Themen und Grundlagen › Grundlagen: Das Messproblem in der Quantenphysik |
| | `b05da028` Das Messproblem in der Quantenphysik | gedeckt | ebenda |
| `36d5b915` | `91683676` Spektren mit Beugungsgitter deuten | verlangt, gedeckt | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen |
| | `709e688c` Auflösungsvermögen optischer Instrumente | verlangt, gedeckt | E › Übungen und Prüfungsaufgaben › Vorbereitung: Auflösungsvermögen optischer Instrumente (vorher in den Q-Übungen) |
| | `6270e558` Interferenz am Doppelspalt | gedeckt | E › Ergänzende Themen und Grundlagen › Weitere Grundlagen |
| | `f6a3a602` Beugung am Einzelspalt berechnen | gedeckt | E › Übungen und Prüfungsaufgaben › Vorbereitung: Beugung am Einzelspalt berechnen (vorher in den Q-Übungen) |

**Nur Stoff, der vorher gelernt ist.** In jeder der vier Ansichten steht jedes Ziel der ganzen Voraussetzungshülle vor der Aufgabe: bei `b585ff81` alle 147, bei `36d5b915` alle 130. Keines steht dahinter, keines fehlt in der Ansicht. Das gilt auch für die vier Ziele, die mit den Aufgaben in die E-Übungen rücken. In `de-rp-gk` und `de-rp-sekii-gk` rücken außerdem sechs Mathematikvorbereitungen aus „Qualifikationsphase › Notwendige Grundlagen“ in die „Notwendigen Grundlagen“ der E-Übungen: `19f170e4`, `571793bd`, `94b48b93`, `c63bbffd` (Vektoren), `97b3232d` und `c8818eae` (Sinus- und Kosinuswerte am Einheitskreis). Der Erzeuger der Mathematikbindung hat ihren neuen Bedarfsort ohne Befund angenommen.

Die Orte aller Ziele beider Hüllen in den vier Ansichten, vorher und jetzt, stehen in den [Lernorten](rlp-learning-places.actual.json).

Ob die Einführungsphase von Rheinland-Pfalz diese beiden Aufgaben tragen soll, sieht die Prüfrunde an. Dieses Paket entscheidet darüber nicht.

## Rollen und Kursregel

Gezählt ist je Ansicht, ob ein Ziel reguläres Ziel (Z), Vorbereitung (V) oder nicht Teil der Lernbasis (∅) ist, so wie das Backend die Ansicht projiziert. Die neun Aufgaben sind in 64 Ansichten aus 14 Ländern und der bundesweiten Familie reguläre Ziele, `72649cf5` nur in Grundkursen. Baden-Württemberg und Bayern führen keine von ihnen.

- **Ohne Kursregel:** keine Rolle ändert sich, in keiner der 90 Ansichten. [Zählung](role-changes.actual.json)
- **Mit der Kursregel aus #398** (eine Aufgabe gehört nur zum Kurs, wenn alles, was sie direkt verlangt, zum Kurs gehört): 158 Rollen in 32 Grundkursansichten ändern sich. [Zählung](role-changes-course-rule.actual.json)
  - `ab2b9c0f`, `b585ff81`, `eecb0af8` und `f532c772` werden in allen 32 Grundkursansichten angeboten (∅ → Z). Sie verlangen kein Ziel nur des Leistungskurses mehr.
  - `d05a146f` wird mit `b585ff81` Vorbereitung in 30 dieser Ansichten (∅ → V).
  - `22bdd29e`, `36d5b915` und `4daef009` bleiben im Grundkurs ausgeblendet. Sie verlangen weiter je ein Ziel nur des Leistungskurses: `5476480f` Fotoeffekt-Daten auswerten, `709e688c` Auflösungsvermögen optischer Instrumente, `e6a50c74` Strahlendosis und Schutz.

Je Land (GK-Ansichten mit diesen Aufgaben; „ausgeblendet“ zählt Aufgabe × Ansicht):

| Land | Ansichten | davon GK | Aufgabe × Ansicht als Ziel | im GK ausgeblendet vorher | nachher |
|---|---:|---:|---:|---:|---:|
| Hessen | 10 | 4 | 68 | 28 | 12 |
| BB, BE, HB, HH, MV, NI, NW, RP, SH, SL, SN, ST, TH und die bundesweite Familie, je | 5 | 2 | 34 | 14 | 6 |
| Baden-Württemberg, Bayern, je | 5 | 2 | 0 | 0 | 0 |
| zusammen | 90 | 36 | 544 | 224 | 96 |

**Mit vollständiger Hülle.** Das Backend liest die Kursregel an den direkten Voraussetzungen. Gezählt ist hier zusätzlich die ganze eigene Voraussetzungshülle jeder Aufgabe. [Zählung](course-rule-closure.actual.json)

- `ab2b9c0f`, `eecb0af8` und `f532c772`: Die ganze Hülle ist frei von Zielen nur des Leistungskurses, in allen 36 Grundkursansichten.
- `b585ff81`: Die Hülle hält weiter zwei Ziele nur des Leistungskurses, `8c97c234` Delayed-Choice-Experimente (über `b9fcbad4`) und `c71315c1` Interferenzphaenomene an Einzelspalt, Doppelspalt und Gitter experimentell untersuchen (über `2c6af966`, `4245c54f` und `e296aba6`). Beide sind schon auf dem Ausgangsstand Vorbereitung in allen 32 Grundkursansichten, weil reguläre Ziele des Grundkurses sie verlangen. Die Lernbasis gewinnt dadurch nur `d05a146f`. Dass `b9fcbad4` (GK und LK) ein Ziel nur des LK verlangt, ist eine Kursgrenze, die schon vorher bestand.
- `22bdd29e`, `36d5b915`, `4daef009`: weiter ausgeblendet, siehe oben.

## Abgeleitete Belege

- **Semantikarten-Ledger** `physik.semantic-kinds.json`: Die Fingerabdrücke der acht geänderten Aufgaben sind erneuert. Die Pfeilentscheide aller acht behalten ihre Einstufung „nicht erforderlich“ und zeigen auf den [Nachfolgebeleg](directed-quantity-arrow-decisions.successor.actual.json).
- **Pfeilprüfung:** Beim [K4-Beleg](k4-current-offer.successor.actual.json) und bei den [Pfeilverbrauchern](arrow-consumers.successor.actual.json) ändern sich nur Hashes. Die Zeiger stehen in `scripts/config/physics-arrow-current-receipts.json`.
- **Mathematikbindung** `app/scripts/config/math-foreign-acquisition-demand-v2.json`: mit dem Erzeuger erneuert. 22 Ansichts-Hashes ändern sich. In Rheinland-Pfalz und im Saarland wechseln einige erste Verbraucher von Mathematikzielen und deren Phase (Rheinland-Pfalz Q → E mit `36d5b915`, Saarland E → Hauptphase mit `50328a4f` statt `eecb0af8`). Der Erzeuger hat jeden Bedarfsort angenommen.
- **[Referenzorte](reference-place-successor.actual.json):** Nachfolger des Belegs des Diodenpakets für 22 Ansichten. Beide Tests spielen die Kette zurück (`scripts/test_generate_laender_physics_stage_views.py`, `app/scripts/testPhysicsGoalBookInputs.ts`).
- **W1-Lesart:** Die acht geänderten Bewertungsnutzlasten stehen im eingefrorenen Index. `scripts/config/w1-scored-payload-successors.json` hat dafür acht neue Einträge, die auf den Nachfolgebeleg der Aufgabenkanten zeigen. Im selben schlanken Baum gemessen, Ausgangsstand gegen diesen Stand: Physikzeilen mit Beleg 678 → 670, Ledgerzeilen 860 → 852, Mathematik unverändert 1182; 351 → 367 Zeilen verlassen den Beleg, 22 bleiben ungebunden; bewertete Nutzlasten 238 → 230 unverändert und 1 → 9 mit Nachfolgebeleg; Vorbereitungspins 166 → 165 von 224 (`72649cf5` verlässt den Beleg).
- **Physiktest der Zielbuch-Eingaben:** Die eingefrorene Vorbereitungshülle von `72649cf5` (W1) verliert genau `d30fd37b` und `d168ae5d`; der Test liest das aus dem Nachfolgebeleg. Die Zahl der Physikkanten in andere Kataloge steigt von 167 auf 168 (die Ersatzkante auf `a6469c01`).
- **Visualisierungs-QA-Ledger** und **Begründungsberichte der Quellen:** unverändert, beide Prüfungen bestehen.
- **Reifestatus** `docs/qa-ci/status/`: im schlanken Baum zweimal erzeugt (Ausgangsstand mit den Basisbytes, dann dieser Stand) und nur der Unterschied übertragen. Physik zählt 1697 statt 1712 eigene Kanten (alle Fächer 11557 statt 11572), 171 statt 170 Verweise in andere Kataloge, und sieben Ziele verlassen die V9-Bindungsliste. Reifestufen, Regeln und Bereiche sind unverändert; Physik bleibt M7.

## V9 und vertiefte Prüfung

**V9.** Das eingefrorene Register ist unverändert. V9 bindet den ganzen Zielkörper. Aktiv sind vorher 93 und nachher 86 der 156 Physikeinträge, insgesamt 1228 und 1221. Sieben Aufgaben verlieren ihre aktive Übernahme: `22bdd29e`, `36d5b915`, `4daef009`, `72649cf5`, `ab2b9c0f`, `b585ff81`, `f532c772`. `be6d4895` ist unverändert und war schon vorher nicht aktiv. `eecb0af8` steht nicht im Register. Für jede der acht geänderten Aufgaben ist die Prüfung auf dem aktuellen Stand die unabhängige Prüfung oben. [V9-Bindung](v9-current-binding.actual.json)

**Vertiefte Prüfung** (`reportDeepUnderstandingRollout.ts --mode=check`): Beide Berichte, Ausgangsstand und dieser Stand im selben schlanken Baum, haben für jedes Fach dieselben Zahlen und je einen blockierenden Befund. Sie unterscheiden sich nur in den aktiven Übernahmen aus V9. Der Exit-Code 1 kommt auf beiden Seiten von den nicht vorhandenen Zielbildern im schlanken Baum. [Vertiefte Prüfung](deep-understanding-current.actual.json)

## Gespeicherte Lernpläne

Gemessen mit dem Backend (Regel E, #426), in zwölf Bereichen: Hessen (G9) und Niedersachsen, je Oberstufe und stufenübergreifend, je GK, LK und GK+LK. Je Bereich gibt es einen Lernfokus mit allen Zielen dieses Pakets, einen Block je Aufgabe und einen Block je Abschnitt der Lernansicht, der eines dieser Ziele hält. Alle Blöcke sind auf dem Ausgangsstand gespeichert und dann auf dem Ausgangsstand und auf diesem Stand gelesen. Gemessen ist je Block: lesbar oder veraltet, was ausgelesen wird, der Fortschrittszähler, das nächste angebotene Ziel, der Rückweg über die Sicherung und eine Bearbeitung. [Messung](stored-plans.actual.json)

- 334 Blöcke, davon 257 auf dem Ausgangsstand gespeichert. Die übrigen 77 ließen sich dort nicht anlegen: 32 Aufgabenblöcke in einem Kurs, der die Aufgabe auf dem Ausgangsstand nicht anbot (je sieben in den vier GK-Bereichen, `72649cf5` in den vier LK-Bereichen); 40 Abschnitte, die eine Plan-Auswahl nicht annimmt (in Niedersachsen die Vorbereitungsabschnitte einzelner Ziele, in Hessen ein Abschnitt der Relativität im GK); 4 leere Abschnitte; ein GK-Abschnitt mit einem Terminkonflikt der Voraussetzungen.
- **Kein Block liest sich anders.** Auf beiden Seiten ist keiner veraltet, keiner liest ein Ziel aus, jeder Rückweg über die Sicherung gibt dieselben Blöcke, jede Bearbeitung gelingt; Fortschrittszähler und nächstes Ziel sind in allen 257 Blöcken gleich.
- Im Grundkurs (Hessen und Niedersachsen, je Oberstufe und stufenübergreifend) wächst der Planungsbereich um fünf Ziele: `ab2b9c0f`, `b585ff81`, `eecb0af8`, `f532c772` und die Vorbereitung `d05a146f`. Ein gespeicherter Plan liest diese vier Aufgaben nicht mehr aus. LK und GK+LK bleiben gleich.
- Kein Ziel verlässt einen Lernbereich. Ein Plan wird durch dieses Paket weder veraltet noch kürzer.

Zwei Backend-Tests mit Plänen, die vor der Kursregel gespeichert wurden, zeigen dieselbe Wirkung von der anderen Seite: Ihre Q4-Blöcke im Grundkurs enthalten `b585ff81` und `d05a146f`, die bisher ausgelesen wurden und jetzt wieder gelten. Die Tests sind angepasst (Abschnitt Läufe).

## Läufe

Alle Läufe am 8. Dezember 2026 im schlanken Arbeitsbaum. „Ausgangsstand im selben Baum“ heißt: die Bytes von `d6ad494b36` aller geänderten Dateien schreibgeschützt über den Arbeitsbaum gelegt und den Ordner dieses Belegs ausgeblendet.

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
