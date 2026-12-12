## Klausurbeispiel-Produktionspipeline {#sec:pp-exam-example}

Dieses Kapitel definiert die allgemeine, wiederholbare Blaupause zur Erstellung qualitätsgesicherter Klausur- und Abitur-Beispielpakete aus amtlichen Prüfungsvorgaben, bevor diese stabilisierten Pakete als `examData` in den Skill-Graph übernommen werden (@ref{sec:pp-skill-graph}).

### Welchen Maßstab setzt das Abitur? {#sec:pp-exam-standard}

Die Landesvorgaben bestimmen Stoff und Prüfungsformat. Für dieselbe Fähigkeit streben wir länderübergreifend das höchste in vergleichbaren Prüfungen belegte Niveau an, jeweils getrennt für grundlegendes und erhöhtes Anforderungsniveau. Eine Simulation folgt in der gesamten Spannweite ihrer Aufgaben dem jeweiligen Landesabitur. Für beide Vergleiche nutzen wir die vorhandene Quellenliste, die Checkliste und das abschließende Fachreview.

1. **Referenz auswählen.** Land, Bildungsgang, Fach, Jahr, Anforderungsniveau, Aufgabe und Material mit Fundstelle belegen. Hilfsmittel, Vorleistungen aus anderen Teilaufgaben und Bewertung berücksichtigen. Prüfen, ob Lehrplan und Prüfungsformat noch vergleichbar sind. Ein Poolbeitrag allein belegt keinen Einsatz in einem bestimmten Land. Muster, ältere Formate und eigene Aufgaben als solche kennzeichnen.
2. **Abschluss einer Sek-II-Einheit prüfen.** Die anspruchsvollste vergleichbare Teilaufgabe als Ganzes betrachten. Ihre Hilfen und Anforderungen gehören zusammen. Gleiche Poolaufgaben in mehreren Ländern zählen als ein fachlicher Beleg. Die entscheidende Handlung in einem neuen Fall verlangen und nach demselben Maßstab bewerten. Wer das Modell selbst wählen soll, muss dazu auch in der eigenen Aufgabe Gelegenheit haben. Nach der Abgabe nur die selbstständig gezeigte Leistung als Beitrag zum Abitur benennen.
3. **Ganze Prüfung vergleichen.** Eine unabhängige Person löst die eigene Prüfung ohne Musterlösung unter den vorgesehenen Bedingungen. Sie vergleicht den Weg mit echten Prüfungen, darunter einer beim Entwurf ungenutzten Gegenprobe. Für jede zulässige Auswahl prüfen wir Aufbau, fachliche Breite, Operatoren, Materialauswertung, Hilfen, Verhältnis von Routine und Transfer, Lese- und Bearbeitungszeit einschließlich Wahl sowie Punkte, Folgefehler und Bewertung. Zu starke Führung und unnötige Erschwernisse erfordern beide eine Überarbeitung.
4. **Freigabe begründen.** Fundstelle, erwartete Eigenleistung und Befund an der geprüften Fassung festhalten. Bei fehlender Vergleichsgrundlage oder wesentlicher Abweichung bleibt die Freigabe als Simulation des jeweiligen Landesabiturs offen. Eigene Übungen bleiben entsprechend gekennzeichnet nutzbar. Die Gesamtwertung folgt den Prüfungsregeln des Landes. Für die Anrechnung einzelner Ziele gelten die gesonderten Nachweise der Einheitenprüfung.

### Verzeichnisstruktur und Blueprint-Schema {#sec:pp-exam-layout}

Fachübergreifende Steuerdateien liegen unter `curricula/<...>/abi/<Subject>/` (`exam-example-authoring-guide.md`, `input/references.md`, `*_exam_blueprint*.json`); jedes Beispielpaket erhält einen eigenen Ordner wie `Klausurbeispiel2026_1/`:

```text
curricula/<...>/abi/<Subject>/Klausurbeispiel2026_1/
  checkliste.md
  <Subject>_<Region>_<Year>_Klausurbeispiel_<n>.md
  <Subject>_<Region>_<Year>_Klausurbeispiel_<n>_Musterloesung.md
  Schritt5_Abschluss_QS.md
  findings.md
  Schritt7_Finding_Bearbeitung.md
  Schritt8_ReQS.md
```

Temporäre Ähnlichkeits- oder Originalitätsberichte gehören ausschließlich unter `tmp/`. Der Planungs-Blueprint hält Abdeckung, Auswahlregeln und Komplementarität zu früheren Beispielen vorab fest:

```json
{
  "examSpecId": "subject-region-year-example",
  "locale": "de-DE",
  "subject": "Physik",
  "frameworkRefs": ["Official exam hint", "Curriculum"],
  "selectionModes": {},
  "contentFocus": {},
  "proposalMatrix": [],
  "globalCoverageChecks": []
}
```

### Zehnstufiger Workflow (Schritt 0 bis Schritt 9) {#sec:pp-exam-steps}

1. **Schritt 0 (Quellen registrieren)** erfasst geltende Erlasse und Kerncurricula, reale Prüfungen mit Material und möglichst Erwartungshorizont sowie ergänzende Stilbeispiele getrennt in der Quellenliste.
2. **Schritt 1 (QA-Checkliste anlegen):** Prüfbare Kriterien für Formalia, Auswahlmodus, Themenabdeckung, Anforderungsniveau, Originalität, Hilfsmittel und Konsistenz zwischen Aufgabe, Lösung und Bewertung definieren (`checkliste.md`).
3. **Schritt 2 (Blueprint entwerfen):** `GK`/`LK`-Varianten, Auswahlregeln, Teilaufgaben-Matrix und Komplementarität/Originalität gegenüber bestehenden Beispielen planen.
4. **Schritt 3 (Aufgabenblatt verfassen):** Eigenständige, nicht kopierte Aufgaben mit realistischem Kontext, sauberer Operatorensprache, konsistenten Einheiten/Daten und rein lernendenseitiger Formulierung erstellen.
5. **Schritt 4 (Musterlösung & Bewertung erstellen):** Vollständigen Lösungsweg je Teilaufgabe, transparente `BE`-Zuordnung, Begründungen, fachlich zulässige Alternativwege sowie Rundungs-/Toleranzregeln dokumentieren. Soll ein Einzelziel daraus anerkannt werden, prüfen, ob dessen wesentliche Leistung zum Bestehen nötig ist oder durch andere Punkte vollständig ausgeglichen werden kann.
6. **Schritt 5 (Abschluss-QS)** hält die Ergebnisse der Checkliste einschließlich des Abiturvergleichs (@ref{sec:pp-exam-standard}), Restrisiken und Status (`draft-ready`, `release candidate`) in `Schritt5_Abschluss_QS.md` fest. Nach der Integration auch das tatsächlich angebotene Heft mit allen Wahlmöglichkeiten gegen die geprüfte Fassung abgleichen.
7. **Schritt 6 (Findings erfassen):** Review-Rückmeldungen strukturiert in `findings.md` aufnehmen (ID, Quelle, Beschreibung, Priorität, betroffene Dateien, Akzeptanzkriterium, Status).
8. **Schritt 7 (Findings abarbeiten):** Umgesetzte Änderungen, Ort, Begründung, Ähnlichkeits-/Originalitätsprüfungen und Folgerisiken in `Schritt7_Finding_Bearbeitung.md` protokollieren.
9. **Schritt 8 (Re-QS nach Findings):** Status-Delta (`behoben`, `teilweise behoben`, `offen`), betroffene Checklistenpunkte und aktualisierten Releasestatus in `Schritt8_ReQS.md` bestätigen.
10. **Schritt 9 (Graph-Integration):** Erst nach inhaltlicher Stabilisierung neue Prüfungsknoten mit `examData.taskContent`, `examData.solutionContent` und `examData.scoring` in das Landschafts-JSON eintragen ([Knotentypen](repo:docs/concept/skill-graph/node-types.md)). Notwendige Vorbereitung in `requires` und fachlich geprüfte Deckungsansprüche in `examData.coveredGoalIds` getrennt pflegen; der Graphpfad beweist keine Aufgabenabdeckung. Fachspezifische Guides (`exam-example-authoring-guide.md`) instanziieren diesen Prozess mit konkreten Quellen, Pfaden und aktivem Schritt, ohne den allgemeinen Workflow zu duplizieren.

### Bestehende Produktionslane für Einheitenprüfungen {#sec:pp-unit-assessments}

[applyLearningUnitAssessments.mjs](repo:app/scripts/applyLearningUnitAssessments.mjs) bindet die ausgewählten Mathematik- und Physikaufgaben an ihre Markdown-Quellabschnitte, Aufgaben-/Lösungs- und Rubrikrevisionen sowie die unabhängigen Deckungsreview-Referenzen. Es erzeugt beziehungsweise prüft kanonische Prüfungsknoten, `programUnits`, eigene `goalPlacements` und die betroffenen semantischen Ledger-Fingerprints. Bestehende geprüfte Aufgaben können über ihre exakten Revisionen eingebunden werden; eine zweite abweichende Aufgabenkopie ist kein Ersatz.

Das fachliche Review erprobt das Raster einer selbst verfassten mehrteiligen Prüfung an zwei Lösungen. Eine zeigt die Kernkompetenz trotz eines Nebenfehlers, die andere lässt eine beanspruchte Kernleistung offen. Das Review dokumentiert Teilpunkte und Bestehensgrenze für beide Fälle. Die erste Lösung muss die Bestehensgrenze erreichen, die zweite muss darunter bleiben. Bei abweichenden Ergebnissen werden Aufgabe, Raster oder Deckungsanspruch überarbeitet.

```bash
# Prüft ohne Schreibzugriff, dass der Katalog den Aufgabenquellen entspricht.
npm --prefix app run check:learning-unit-assessments
# Nach bewusster Quellen-/Reviewänderung: Projektion aktualisieren, dann prüfen.
cd app
node --import tsx scripts/applyLearningUnitAssessments.mjs --write
npm run check:learning-unit-assessments
npm run validate:learning-units
```

Diese technische Synchronisation ist kein neues unabhängiges Inhaltsreview, keine Bewertung einer Lernendenabgabe und keine Erprobung. Die bekannte Physikeinheit `physics-constant-acceleration` bindet zwei Prüfungen; die Deckungsunion entsteht aus deren jeweils geprüften Beiträgen. Pakete transportieren solche Einheiten ab Vertrag 1.2; erforderliche bytegenaue Prüfungsstimuli und explizite Teilordnung gehören zum 1.3-Kandidaten. Fehlende Aufgaben oder Deckungsreviews werden repariert, ohne Voraussetzungskanten als Bewertungsbeweis zu verwenden.

Bei einer erklärten Lerneinheit gelten zusätzlich ihre bestehenden [Vertragsbedingungen R1–R5](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough). Das unabhängige Review bindet Aufgabe, Lösung, Bewertungsraster und beanspruchte Zieldeckung an die geprüfte Fassung. Eine spätere Erweiterung verleiht früheren Ergebnissen keine zusätzliche Anerkennung. Der [Einheitenvorschlag vom 19. November](repo:docs/concept/skill-graph/unit-assessment-discussion-2026-11-19.de.md) ist noch keine neue Freigaberegel. Formale CI, fachliches Review, Gegenbewertungen von Abgaben und Erprobung mit Lernenden sind getrennte Nachweise.
