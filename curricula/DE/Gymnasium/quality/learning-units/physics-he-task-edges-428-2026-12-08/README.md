# Physik · Aufgabenkanten ohne Prüfung (#428), Stand: angehalten

Stand vom 8. Dezember 2026, Ausgangsstand `d6ad494b36` (Zweig `fix/physik-he-aufgaben-dioden`, PR #435).

**Das Paket ist nicht fertig.** Die Arbeit ist angehalten, weil `validate:graph` mit `CQR-102` und `GVR-012` fällt. Der Grund: Drei Ziele haben nach dem Entfernen der Kanten keinen direkten atomaren Weg mehr zu einer Aufgabe. Einzelheiten stehen im Abschnitt [Angehalten](#angehalten). Kein Pin, keine Untergrenze und keine Regel ist gesenkt oder umgangen.

## Katalogänderung

Neun hessische Physikaufgaben setzten 21 Ziele direkt voraus, die keine ihrer Teilaufgaben prüft. Eine direkte `requires`-Kante einer Aufgabe ist eine Anrechnung: Wer die Aufgabe besteht, dem wird das Ziel angerechnet. Zwei unabhängige Lesungen fanden diese 21 Kanten (Issue #428). Sie sind jetzt aus `requires` entfernt und, wo vorhanden, auch aus `examData.coveredGoalIds`. Aufgabentext, Musterlösung, Bewertung und Punkte bleiben unverändert.

Wenn durch das Entfernen ein Ziel aus der Voraussetzungshülle fällt, das eine Teilaufgabe braucht, kommt eine direkte Ersatzkante auf genau dieses Ziel hinzu. Das betrifft vier Kanten:

| Aufgabe | Ersatzkante | Teilaufgabe, die sie braucht |
|---|---|---|
| `72649cf5` Energie, Impuls und Stöße | `7eeff2de` Kinetische Energie | Nr. 2 (7 BE): kinetische Energie vor und nach dem Stoß, Energieverlust |
| `be6d4895` Grundlagenaufgaben zu Newton, Energie und Impuls | `d168ae5d` Elastische Stöße | Nr. 3, Fall A (8 BE): Geschwindigkeitstausch und Energievergleich |
| `ab2b9c0f` Interferenz, stehende Wellen und Musikinstrumente | `cb0ced6d` Harmonische Wellen | Nr. 1 bis 3: $v = \lambda f$ in drei Richtungen |
| `f532c772` Relativität und Raumzeit | `a6469c01` Termwerte durch Einsetzen (Mathematik) | Nr. 1 und 2: Einsetzen in $\frac12 (v/c)^2 \Delta t_0$ und $s/c$ |

Bei `b585ff81` verlässt `8c97c234` (Delayed Choice) die Liste `coveredGoalIds`. Nach dem Entfernen von `b9fcbad4` führt kein Voraussetzungsweg mehr dorthin (R3), und keine Teilaufgabe prüft Delayed Choice.

In der Physik gibt es jetzt 1695 statt 1712 eigene Kanten (21 entfernt, 4 hinzugefügt).

**Unabhängige Prüfung** (Codex, gpt-6.2-astra, nur lesend):

- [Prüfpaket](review-packets/task-edges-428.json), [Auftrag](review-packets/task-edges-428.prompt.txt) und [Antwort](review-packets/task-edges-428.answer.json).
- Keiner der 76 Hüllenverluste braucht eine Rückkante.
- Vier Ersatzkanten sind nötig und richtig gesetzt. Davon prüfen drei ihr Ziel teilweise, eine voll.
- Die zunächst gesetzte Kante `f532c772 → 6596405a` (Potenzgesetze) war entbehrlich und ist nicht übernommen. Die Zehnerpotenzziele `26f668a0` und `e331a425` bleiben über `a6469c01` in der Hülle. Mit ihr verlassen auch `2c4830e6`, `5bba4ec2`, `f08d06dc` und `fd860da9` die Hülle. Dieselben vier Ziele hat die Prüfung bei `ab2b9c0f` als nicht nötig beurteilt.
- Die Streichung von `8c97c234` ist bestätigt.

Der [Nachfolgebeleg der Aufgabenkanten](task-edge-successor.actual.json) hält je Aufgabe fest:

- die entfernten Kanten mit beiden Lesungen;
- die Ersatzkanten mit Begründung und Prüfurteil;
- die Digests von `examData` vorher und nachher;
- die Hüllengrößen.

**Befunde, die schon auf dem Ausgangsstand bestanden.** Sie sind nicht Teil dieses Pakets und bleiben offen:

- `ab2b9c0f` Nr. 4 braucht `f06c581a` (Obertöne und Klangfarbe).
- `f532c772` Nr. 2 braucht `37bf2eb6` (Geschwindigkeit als abgeleitete Größe).
- `be6d4895` nennt in `coveredGoalIds` die Cluster-ID `5a1b3cb2` (drittes Newtonsches Axiom). Sie liegt außerhalb der Hülle, ihre beiden atomaren Ziele liegen darin.

## Abgeleitete Belege

- **Semantikarten-Ledger** `physik.semantic-kinds.json`: Die Fingerabdrücke der neun Aufgaben sind erneuert. Die Pfeilentscheide behalten ihre Einstufung („nicht erforderlich“) und zeigen auf den [Nachfolgebeleg](directed-quantity-arrow-decisions.successor.actual.json). Der Lehr- und Materialvertrag ändert sich nur in `examData.coveredGoalIds`.
- **W1-Lesart:** Alle neun Bewertungsnutzlasten stehen im eingefrorenen Index und ändern sich. `scripts/config/w1-scored-payload-successors.json` hat dafür neun Einträge, die auf den Nachfolgebeleg der Aufgabenkanten zeigen.
- **Ansichten:** Beide Erzeuger sind gelaufen, je mit `--write` und `--check`, für Hessen auch `--duration-views`. Die hessischen Ansichten bleiben unverändert, 22 Ansichten anderer Länder ändern sich. Kein Ziel kommt in eine Ansicht hinzu oder fällt heraus:
  - In den Grundkursansichten von HB, MV, NI, NW, SH und SN rücken Vorbereitungsabschnitte von LK-Zielen der Relativitätstheorie an die spätere Stelle ihres Bedarfs.
  - Im Saarland ändern sich Orte von Vorbereitungen.
  - In Rheinland-Pfalz (GK, LK, Oberstufe GK und LK) rücken `36d5b915` und `b585ff81` von den Übungen der Qualifikationsphase in die Übungen der Einführungsphase. Dort liegen ihre verbliebenen Voraussetzungen.

## Messungen

- **R3:** Dieselben fünf Befunde wie auf dem Ausgangsstand (`0f5346d6`, `dd99528a`, `4a58df57`, `6ea3fb3c`, `78f5003e`). Die neun Aufgaben sind frei von R3-Befunden.
- **Transitive Minimalität** (`check:transitive-minimality`): bestanden, 0 Befunde, Physik 1695 Kanten.
- **V9:** Das Register ist unverändert. Aktiv sind vorher 93 und nachher 86 der 156 Physikeinträge.
  - Sieben Aufgaben verlieren ihre aktive Übernahme: `22bdd29e`, `36d5b915`, `4daef009`, `72649cf5`, `ab2b9c0f`, `b585ff81`, `f532c772`.
  - `be6d4895` war schon vorher inaktiv; `eecb0af8` steht nicht im Register.
- **Hüllengrößen** (vorher → nachher):

  | Aufgabe | vorher | nachher |
  |---|---:|---:|
  | `22bdd29e` | 104 | 103 |
  | `36d5b915` | 141 | 130 |
  | `4daef009` | 64 | 59 |
  | `72649cf5` | 92 | 90 |
  | `ab2b9c0f` | 122 | 81 |
  | `b585ff81` | 154 | 143 |
  | `be6d4895` | 98 | 97 |
  | `eecb0af8` | 91 | 80 |
  | `f532c772` | 61 | 42 |

## Angehalten

`npm run validate:graph` endet mit sechs Fehlern, alle im Bereich `canonical-physics-sek2` (Physik Sekundarstufe II). Für `GVR-012` ist dieser Bereich ein Pflichtbereich.

| Ziel | Regel | Kante, die den Weg trug | heute verlangt von |
|---|---|---|---|
| `d30fd37b` Elastische Stöße im Schwerpunktsystem analysieren | `CQR-102`, `GVR-012` | `72649cf5`, `be6d4895` | `7f83e25c` (E-Phase-Klausuraufgaben). Diese Aufgabe ist kein Endpunkt der Übungscluster der Sekundarstufe II. |
| `68020906` Longitudinal- und Transversalwellen unterscheiden | `CQR-102`, `GVR-012` | `eecb0af8` | niemandem |
| `b9fcbad4` Lokalität und Verschränkung einordnen | `CQR-102`, `GVR-012` | `b585ff81` | niemandem |

Alle drei Ziele sind reguläre Ziele in 64 bzw. 72 Ansichten. Eine Stichwortsuche in allen Aufgabentexten fand keine andere Aufgabe, die eines dieser Ziele prüft.

Ein Nachbau der Erreichbarkeitsregel in Python reproduziert genau diese drei Befunde. Bliebe je eine Kante stehen (`be6d4895` oder `72649cf5` → `d30fd37b`, `eecb0af8` → `68020906`, `b585ff81` → `b9fcbad4`), wären alle 20 Ziele wieder erreicht. Diese drei Kanten gehören aber zu denen, die beide Lesungen als nicht geprüft beurteilt haben. Die Entscheidung liegt beim Koordinator.

Nicht mehr gelaufen sind:

- K4- und Pfeilverbraucherbelege;
- `math-foreign-acquisition-demand-v2.json` und der Referenzortnachfolger;
- die Rollen nach der Änderung und die Kursregelzählung;
- das Dashboard und der Reifestatus;
- die gezählten Werte in Tests und Texten;
- die Kette der Curriculum-Schritte;
- die Backend-Tests und die Messung gespeicherter Pläne;
- `validate:composition-views`, `validate:learning-units` und `quality:curriculum-status:check`.

Die Übergabe nennt die Werkzeuge, die dafür vorbereitet sind.
