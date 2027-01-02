## Ebenen der Personalisierung {#sec:levels-of-personalization}

„Ich möchte heute in Physik mit Bewegung anfangen.“ Was dazugehört, hängt vom persönlichen Lehrplan ab. Welcher Ausschnitt heute im Mittelpunkt steht, bestimmt der Fokus. Was die Person schon kann, zeigen ihre Ergebnisse. Diese vier Ebenen verbinden die Wahl des Curriculums mit der Arbeit an einem einzelnen Lernziel.

[Lerneinheiten](repo:docs/concept/skill-graph/learning-units.md) gliedern den Stoff. Wer eine Einheit als Fokus wählt, kann dort beginnen, ohne damit schon einen Teil der Einheit nachgewiesen zu haben.

### Vor Ebene 1: Katalognavigation {#sec:personalization-catalog}

Im Katalog führen Bereiche wie **Schule**, **Hochschule** oder **Sprachen und Weiterbildung** zu passenden Curricula. SkillPilot speichert diese Suche nicht im Lernstand.

### Ebene 1: Basis-Curriculum {#sec:personalization-level1}

Gewählt wird genau ein veröffentlichtes Wurzel-Curriculum, das den vollständigen Zielraum bereitstellt, ohne kanonische Lernziele zu kopieren oder umzubenennen (z. B. `Gymnasium (DE)`, ein Studiengangskatalog oder eine CEFR-Sprach-Skill-Landschaft).

Eine Person lernt zur selben Zeit mit einem Basis-Curriculum und wählt darin ein oder mehrere Fächer. Das Backend behält für jedes Basis-Curriculum den persönlichen Lehrplan und den Fokus. Wer vom Gymnasium zur Linearen Algebra wechselt und später zurückkehrt, findet Bundesland, Fächer, Kursprofile und Fokus wieder. Was gerade läuft, endet mit dem Wechsel, zum Beispiel das aktive Ziel oder eine begonnene Prüfung. Bestandene Ziele bleiben erhalten.

Nur in `curricula/curriculum_manifest.json` deklarierte Wurzel-Curricula sind in der Oberfläche wählbar und für Champion-Registrierungen zulässig:

```json
{
  "curricula": [
    { "id": "a0e13c56-c25f-4742-9272-3a1a603ee52e", "title": "Gymnasium (DE)" }
  ]
}
```

Jede Manifest-ID muss unter `curricula/` existieren, darf keine Teil- oder Modullandschaft sein und wird in CI gegen die berechnete Wurzelmenge geprüft.

### Ebene 2: Persönlicher Lehrplan (Personal Curriculum) {#sec:personalization-level2}

Der persönliche Lehrplan legt den längerfristigen Lernumfang innerhalb des Basis-Curriculums fest. Für deutsche Schulcurricula baut die Auswahl in dieser Reihenfolge aufeinander auf.

1. **Bundesland** oder eine ausdrücklich verfügbare kanonische Sicht
2. **Dauermodell** wie G8 oder G9, soweit für das Land relevant
3. **Stufe** mit Sekundarstufe I, Sekundarstufe II oder ausdrücklich beiden
4. **Fächer**
5. **Kursprofil** je gewähltem Fach, sofern einschlägig

**Jetzt lernen** fragt zuerst nach den Fächern und ihrem Niveau und danach nach dem Bundesland, weil das für Lernende leichter ist. Gespeichert wird in der Reihenfolge oben.

Mathematik im Leistungskurs (`LK`) und Physik im Grundkurs (`GK`) sind gleichzeitig möglich. Das gespeicherte Kursprofil gilt jeweils für ein Fach. Aus `LK` folgt keine Stufe. Fehlt die Stufenangabe, bleibt sie offen.

Die Auswahl liefert die atomaren Ausgangsziele $S$. Die persönliche Lernbasis $L$ umfasst diese Ziele und ihre direkt oder mittelbar benötigten Voraussetzungen. Für eine Aufgabe gilt zuerst die [Kursregel](repo:docs/concept/skill-graph/context-and-views.en.md#sec-four-levels). Eine ausgeschlossene Aufgabe kommt auch über eine Voraussetzungskette nicht zurück. Braucht ein Physikziel etwa das Ablesen von Funktionswerten, kann dieses Mathematikziel zur Lernbasis gehören. Weitere Ziele seiner Einheit und deren Prüfung kommen nur bei eigenem Bedarf hinzu.

Nur in der Weboberfläche von SkillPilot lässt sich diese Auswahl ändern. Vor dem Start steht die Auswahl unter **Jetzt lernen**, später im Cockpit. Das Backend prüft und speichert sie. Eine Änderung führt zur erneuten Prüfung von Fokus und aktivem Ziel (`activeGoal`). Ziel-IDs und gespeicherte Erfolge bleiben erhalten. Der Coach liest die bestätigte Auswahl. Bei unvollständiger Einrichtung verweist er vor dem Fachunterricht auf die Weboberfläche. Danach muss die Person allein im Chat lernen können (@ref{sec:learning-workflow}).

### Ebene 3: Lernfokus und aktives Lernziel {#sec:personalization-level3}

Der Fokus kann sich im Gespräch ändern. Die persönliche Lernbasis $L$ bleibt dabei dieselbe.

- **Fokus (3a)** umfasst eine oder mehrere Wurzeln, etwa einen Jahrgang oder die Einheit zur Bewegung. Eine Gliederung wie der Jahrgang hat kein eigenes fachliches Lernergebnis.
- **Aktives Ziel (3b)** ist höchstens ein atomares Ziel, etwa die mittlere Geschwindigkeit einer Fahrt zu bestimmen. Nach der Wahl eines Fachs kann dieses Ziel zunächst offenbleiben.

Ist der Fokus abgeschlossen, kann der Coach eine Erweiterung anbieten. Im strikten Modus kann auch ein **offener** Fokus einen Wechsel erfordern, etwa wenn eine Voraussetzung außerhalb liegt. Das Backend bietet dann passende Bereiche an. Eine leere Frontier allein belegt keinen Abschluss.

Das Backend nennt zuerst den nächsten sichtbaren Vorfahren, der offene `target`-Ziele hinzunimmt. Unabhängige weitere Wurzeln bleiben in `goalIds` erhalten. Der Coach wechselt auf die bestätigte Auswahl der Person. Wie sie ein Ziel erarbeitet oder eine angebotene Prüfung direkt versucht, beschreibt @ref{sec:workflow-step4}.

### Ebene 4: Mastery und orthogonale Zeitachse {#sec:personalization-level4}

Der dauerhaft gespeicherte Lernstand gehört zur stabilen UUID des atomaren Ziels und bleibt über Fachansichten, Personal Curriculum und Fokuswechsel hinweg erhalten. Ein Einzelziel hat einen binären Ergebnisvertrag. Zusammengefasste Fortschrittswerte brauchen einen benannten Umfang und eine Zählweise. Im heutigen Lernplan lässt sich einstellen, dass nur explizit erreichte Ziele angerechnet werden. Eine im jeweiligen Umfang entfallene Arbeit erzeugt keinen gespeicherten Erfolg für das Atom. [Lernplanstatus](repo:docs/concept/didactic/unified-learning-plan-status.md)

**Geltender Vertrag vom 4./11. November.** Für die effektive Beherrschung $M_{\mathrm{eff}}=M\cup I$ ergänzt die abgeleitete Anerkennung $I$ den gespeicherten Lernstand $M$. Die Anerkennung entsteht in der zuständigen Einheit und bleibt beim Fokuswechsel wirksam. Schritt 4 beschreibt den Stand der Umsetzung und den Vorschlag vom 19. November. Siehe @ref{sec:workflow-step4}.

Ein datierter Kurs- oder Klausurplan bestimmt, **wann** die Person an Zielen aus ihrem persönlichen Lehrplan arbeitet. Diese Zeitplanung ergänzt die vier Ebenen. [Zeitachsenkonzept](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)
