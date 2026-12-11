# Lernzielvisualisierung: Erklären, warum Verschränkung allein keine Nachricht überträgt

## SkillPilot-Ziel

- SkillPilot-ID: `dd725435-fcd1-5649-b1b2-ab93f23e032f`
- Titel: Erklären, warum Verschränkung allein keine Nachricht überträgt
- Beschreibung: Die lernende Person beurteilt an zwei räumlich getrennten Messstationen, ob sich mit verschränkten Paaren allein ein frei gewähltes Bit senden lässt. Sie unterscheidet die wählbare Messeinstellung vom zufälligen Einzelergebnis. Sie erklärt, warum die Wahl an der sendenden Station die Paarkorrelation verändern kann, die lokalen Ergebniswahrscheinlichkeiten bei fester Einstellung der Empfangsstation aber gleich bleiben. Sie begründet, welche Angaben über einen klassischen Kanal nötig sind, um die zugehörigen Ergebnisse zu vergleichen.

## Generator

- Provider: Codex · eigene Wahrscheinlichkeitsgrafik (Pillow)
- Status: pilot
- Quellbild: `dd725435-fcd1-5649-b1b2-ab93f23e032f.mv-20261210.png`
- Public Asset: `/assets/goal-visualizations/physik/dd725435-fcd1-5649-b1b2-ab93f23e032f/dd725435-fcd1-5649-b1b2-ab93f23e032f.mv-20261210.png`

## Prompt

```text
Zeige zwei Wahrscheinlichkeitstafeln eines idealen Beispiels mit unabhängig präparierten, maximal polarisationsverschränkten Photonenpaaren im Zustand Φ+. A misst mit einem linearen Analysator bei 30° beziehungsweise 60°, B stets bei 0°. Beide Stationen messen vollständig in zwei Ausgängen. In den Zeilen stehen A+ und A−, in den Spalten B+ und B−. Ein Punkt stellt genau ein Achtel Paarwahrscheinlichkeit dar. Die vier Zellen enthalten auf der linken Seite 3, 1, 1, 3 Punkte und auf der rechten 1, 3, 3, 1 Punkte in Zeilenreihenfolge. Die separaten Spaltensummen für B betragen jeweils 1/2. Farben unterstützen das Lesen, alle Werte bleiben über Position und Anzahl unterscheidbar. Die Punkte sind Modellgewichte und kein endlicher Messdatensatz. Die Zeichnung veranschaulicht zwei Messanordnungen. Der Lernende begründet selbst, welche Mitteilung zum Vergleich der Paare erforderlich ist.

Die eigene programmgenerierte Grafik hält die acht Zellengewichte und vier Randwahrscheinlichkeiten zählbar und reproduzierbar. Die Werte folgen aus cos² des Winkelabstands für die Wahrscheinlichkeit gleicher Zeichen. Die Darstellung enthält keine gerichteten physikalischen Größen. Die Winkel und Verteilungen unterscheiden sich vom Abschlussbeispiel.
```

## Review-Notiz

Dieses Asset muss vor breitem Rollout gegen die Visualisierungs-Checkliste geprüft werden: mathematische Korrektheit, Alters- und Kontextpassung, Textlesbarkeit, Barrierefreiheit und Lizenz-/Copyright-Risiko.
