## Lerngeschwindigkeit (Learning Velocity) {#sec:learning-velocity}

:::note{title="Abgrenzung zu Cockpit-Historie und Lernplanstatus"}
Das Cockpit zeigt, wie viele Abschlüsse aufgezeichnet wurden. Die hier beschriebene Lerngeschwindigkeit fragt dagegen, wie viele Ziele jemand zum ersten Mal erreicht hat. Ob die Person im Plan liegt, ergibt sich aus dem @ref{sec:unified-plan-status}. Weitere Überlegungen zur Zeitplanung stehen im [Zeitachsenkonzept](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md).
:::

### Zweck und konzeptuelle Definition {#sec:velocity-definition}

Schließt jemand dasselbe Lernziel am Montag zum ersten Mal und am Freitag erneut ab, kann das Cockpit zwei Abschlüsse anzeigen. Zur Lerngeschwindigkeit dieser Woche trägt das Ziel genau einmal bei. Der Abschluss einer Orientierung dokumentiert den Einstieg, ohne fachliche Beherrschung zu bescheinigen.

Für die Menge $A$ der atomaren Ziele zählt die Lerngeschwindigkeit je Kalenderwoche $w$ die ersten belegten Einzelabschlüsse. $t_1(g)$ bezeichnet den Zeitpunkt des ersten ausdrücklichen Abschlusses von $g$, sofern er verlässlich bekannt ist.

$$
\mathrm{velocity}(w) = \bigl|\{\, g \in A \mid t_1(g) \in w \,\}\bigr|.
$$

- **Ausschließlich atomare Ziele:** Nur Blattknoten zählen (keine Cluster), um strukturelle Mehrfachzählung auszuschließen.
- **Binäres Zielergebnis:** Ein Lernziel ist entweder gemeistert oder nicht gemeistert; Teilpunkte auf Zielebene gibt es nicht. Die aktuelle Speicherschwelle `mastery >= 0.9` dient der technischen Kompatibilität und ist weder Notenskala noch Teilbeherrschung.
- **Kalenderbasis:** Die heutige Cockpit-Auswertung („aufgezeichnete Abschlüsse“, siehe [Daily Learning Progress](repo:docs/concept/runtime-workflows/daily-learning-progress.md)) gruppiert Ereignisse nach `Europe/Berlin`-Kalenderwochen, zählt dasselbe Ziel höchstens einmal pro Tag und lässt ältere undatierte Bestandsdaten sichtbar, ohne sie künstlich in das Diagramm nachzutragen.
- **Einheiten im Vorschlag vom 19. November.** Eine bestandene Abschlussprüfung zählt an ihrem tatsächlichen Datum als abgeschlossenes Prüfungsziel. Eine fachliche Freigabe für spätere Voraussetzungen erzeugt keine weiteren datierten Ereignisse für ausgelassene Lernaktivitäten.

### Interpretation, Entwurfsprinzipien und Grenzen {#sec:velocity-caveats}

- Die Wochenwerte machen den Lernrhythmus sichtbar. Eine Woche ohne Abschluss lässt offen, ob jemand pausiert, an einem umfangreichen Ziel gearbeitet oder außerhalb von SkillPilot gelernt hat.
- **Fairness, Stabilität, Motivation:** Die Beschränkung auf atomare Ziele in festen Wochenintervallen (etwa als 8–12-Wochen-Balkendiagramm neben letzten Erfolgen) hält die Anzeige unmittelbar verständlich.
- **Keine Import-Spitzen:** Importe und allgemeine Änderungszeitstempel dürfen keine künstlichen Ausschläge erzeugen; das transaktionale Abschluss-Ledger schließt sie bewusst aus.
- **Keine direkte Vergleichbarkeit über Personen und Ferien hinweg:** Zeitbudgets und Zielaufwände unterscheiden sich, Fach- oder Phasenwechsel können die Wochenzahl vorübergehend senken, und reine Kalenderwochen bilden weder Ferien noch Unterrichtsausfall oder Puffer ab.
- **Optionale Erweiterungen:** Gleitender Durchschnitt, getrennte Auswertung nach Fach oder Phase sowie rein freiwillige (Opt-in) Hinweise nach längeren Pausen.
