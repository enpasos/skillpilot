# Schwingungen und Filter

## 58b44197 · [Frequenzwahl im Wechselstromkreis](../../../assessments/physik/ac-frequency-selection-20261218-v1/author-assessment.json)

`3de36f22` · Freie Erweiterung im LK. Bestanden ab 17 von 20 Punkten.

**Was die Aufgabe prüft** · In der Schulsimulation kalibrieren Lernende den Tonwähler am ohmschen Widerstand (A1, `5f97952e`). Sie leiten die Amplitudenverhältnisse und Phasen an Spule und Kondensator her und stellen sie als Zeiger dar (A2, `ef0f2391`). Sie stimmen den Bandpass ab, zeichnen seine Kennlinie (A3, `e413a352`) und vergleichen zwei Resonanzkurven (B, `c0205f47`). Die bisherige Aufgabe `d350cfa7` erfasst davon nur das letzte Ziel. Die [Vorübung](../../../materials/physics/ac-frequency-selection.json) nutzt einen anderen Filter aus Widerstand und Kondensator.

**Rückwärtsfrage und Deutung** · In A3 gibt der gewünschte Gipfel die Kapazität vor. Die freie Schwingung derselben Bauteile verbindet die Aufgabe mit dem vorigen Baustein. In B bezieht sich eine vorgelegte Rechnung auf Stromstärken in einem anderen Kreis. Sie gibt weder die Bedingung für das Maximum noch die Ausgangsspannungen aus A3 vor.

**Unabhängige Rechnung** · In der ersten Blindprüfung fiel auf, dass in einer idealen Spule ein Gleichstromanteil erhalten bleiben kann. A2 nennt nun ausdrücklich die Wechselanteile. Am 18. Dezember 2026 erhielten zwei weitere KI-Prüfer jeweils nur Titel und Aufgabe der Endfassung, einer auf Deutsch, einer auf Englisch. Beide erklärten die gleichgerichteten Zeiger bei 2 V und 50 mA. Aus den Ableitungen folgten 90° Nacheilen des Stroms an der Spule und 90° Voreilen am Kondensator. Beide stimmten den Kreis durch Aufhebung der Blindspannungen auf 500 Hz ab und erhielten 2,0264 µF und 2 ms. Die Kurve steigt von null über 0,577 V auf 2 V und fällt über 0,633 V gegen null. Der Nachbarton bleibt unter 0,75 V. In Q halbiert sich die Gipfelhöhe, die Breite wächst von etwa 60 auf 120 Hz. Beide begründeten den doppelten Widerstand und erreichten 20 Punkte.

**Bewertung** · Ein weiterer KI-Prüfer bewertete zwölf Fälle. Die Ergebnisse stimmen in beiden Sprachen überein. Alle übrigen Leistungen sind jeweils vollständig.

| Abgabe | A1 | A2 | A3 | B | Gesamt |
|---|---:|---:|---:|---:|---:|
| Musterlösung | 5 | 5 | 5 | 5 | 20 |
| Nur gleichzeitige Nulldurchgänge ohne Richtung als Merkmal | 1 | 5 | 5 | 5 | 16 |
| Kondensatorformeln ohne Ableitung | 5 | 1 | 5 | 5 | 16 |
| Freie Periode fehlt | 5 | 5 | 1 | 5 | 16 |
| Quotient bleibt ungedeutet | 5 | 5 | 5 | 1 | 16 |
| Komplexe Ableitung und gemeinsamer Stromzeiger | 5 | 5 | 5 | 5 | 20 |
| Widerstand über die Bandbreite begründet | 5 | 5 | 5 | 5 | 20 |
| Richtige Rechnung, nur am Zeiger 50 A statt 50 mA | 4,5 | 5 | 5 | 5 | 19,5 |
| 39,99 statt 29,99 Ω übertragen, mit 0,485 V weitergearbeitet | 5 | 5 | 4,5 | 5 | 19,5 |
| Maximum ohne Begründung aus den Spannungen | 5 | 5 | 1 | 5 | 16 |
| B leer | 5 | 5 | 5 | 0 | 15 |
| Größerer Widerstand in Q ohne Begründung | 5 | 5 | 5 | 1 | 16 |

**Kleiner Fehler** · Ein einzelnes Versehen kostet 0,5 Punkte, auch wenn es die Kurve und den Vergleich verändert. Je ein solcher Fehler in allen vier Teilen lässt 18 Punkte.

**Fehlende Leistung** · Eine fehlende Kernleistung lässt höchstens 16 Punkte. Die [Prüfsummen](assessments.actual.json) verbinden Quelle und Katalogeintrag. Der [Prüfnachweis](review-bindings.actual.json) bindet beide Aufgabenblätter, Lösung, Bewertung, Vorübung und Bericht. Die Abnahme des Bausteins und die Erprobung mit einer erwachsenen Person bleiben offen.
