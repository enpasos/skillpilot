## Rollout-Politik für das kanonische Gymnasium {#sec:sga-gymnasium-rollout}

Dieses Kapitel legt die dauerhafte Zielarchitektur und Rollout-Politik fest, nach der die deutschen Gymnasiallehrpläne aller 16 Bundesländer ohne bundeslandspezifische Zielduplizierung in je einen kanonischen Skill-Graphen pro Fach zusammengeführt werden (Umsetzungspläne und Migrationsstände liegen unter [Implementierungsplan Kanonisches Gymnasium](repo:docs/dev/canonical-gymnasium-implementation-plan.md) und [Migrationsstatus](repo:docs/dev/canonical-gymnasium-migration-status.md)).

### Neun Kernentscheidungen und Scope-Vokabular {#sec:sga-gr-decisions}

1. **Kanonische Fachebene zuerst:** Eine durchgängige `SkillLandscape` je Fach unter `curricula/DE/Gymnasium/canonical/` von Sekundarstufe I bis zur Abiturreife.
2. **Kontinuität in der Übergangsphase:** Abgelöste Landesbäume bleiben als bundeslandgebundene Quellen- und Auditeingaben unter `curricula/DE/Gymnasium/input/<STATE>/` erhalten (abgesichert durch die Stilllegungsvalidatoren in [Graph- und View-Validierung](repo:docs/qa-ci/graph-validation-rules.md)), während Mappings bestehenden Lernfortschritt überführen.
3. **Schlanke Mapping-Schicht:** Explizite `legacyGoalId -> canonicalGoalId`-Mappings (`matchType: "exact" | "partial"`) statt eines zweiten Inhaltsuniversums.
4. **ISO-3166-2-Ländercodes:** Metadaten und Filter nutzen durchgängig `DE-HE`, `DE-BY`, …, `DE-TH` (`ALL` ist ein reiner Query-Sentinel und wird nie serialisiert).
5. **Stabile Coach-/MCP-Schnittstellen:** Backend und Laufzeit kapseln die Übersetzung zwischen Alt- und Kanon-Schicht, sodass KI-Coaches stets genau einen Lernstand, eine Frontier und ein Mastery-Modell sehen.
6. **Kontrollierte fachübergreifende `requires`:** Kanonische Fachlandschaften dürfen fachübergreifende Kanten direkt auf stabile kanonische IDs setzen (z. B. Physikziele mit Mathematik-Voraussetzungen), ohne fremde Teilbäume zu kopieren; die Graphvalidatoren lösen diese Verweise über die geladenen Landschaften auf, und `CQR-001` bezieht benötigte fachfremde Ziele samt vererbender Vorfahren in die Prüfung auf atomare Normalform und transitive Minimalität ein.
7. **Gemeinsame Wurzel `Gymnasium (DE)`, Landesplan-Autorität & Scope-Vokabular:** Ein bundesweiter Einstiegsknoten bündelt Fachlandschaften entlang `jurisdiction` (`DE-*`), `schoolForm` (`Gymnasium`), `stage` (`SekI`, `SekII`), `durationModel` (`G8`, `G9`) und `courseProfile` (`GK`, `LK`, `GK+LK` ohne doppelte IDs). Je Land und Dauermodell bildet ein gemeinsamer Landesplan (`SekI` und `SekII` mit `SekII after SekI`, darunter Jahrgänge bzw. `E` und `Q1`–`Q4`) die Platzierungsautorität, aus der Einzelstufensichten und `.view.json`-Kompatibilitätssichten abgeleitet werden (@ref{sec:sga-view-projection}).
8. **Ein kanonischer Kurs, aus dem jedes Land auswählt:** Der Katalog eines Fachs enthält alle [Bausteine](repo:docs/concept/skill-graph/learning-units.md#sec-canonical-course) einmal. Ein Land wählt daraus aus und ordnet sie zeitlich. Ohne Land gilt eine eigene Zeitfolge für G9 mit dem Raster `Jahrgang 5` bis `Jahrgang 10`. Die Zuordnung eines Landes kommt aus seiner amtlichen Quelle für `G8` oder `G9`, nie aus der Zeitfolge des kanonischen Kurses oder der Sicht eines anderen Landes. *Geführt in* und *steht in* bleiben getrennt.
9. **Bundeslandgebundene Quell-Assets:** Nicht-kanonische Quellenextrakte, Abitur-Blueprints (`curricula/DE/Gymnasium/input/HE/abi/`) und Auditbelege bleiben strikt ländergetrennt unter `input/<STATE>/`.

### Teilbaum-Zustandsmodell und Einführungsreihenfolge {#sec:sga-gr-states}

Migrationseinheit ist stets ein **didaktisch abgeschlossener Teilbaum** (kein Big-Bang-Umbau) entlang vier geordneter Zustände:

| Zustand | Bedeutung & Lernstandsvertrag |
| --- | --- |
| `1. legacy_frozen` | Bestehende Landes-JSONs dienen schreibgeschützt als Quelle; Laufzeit-/Mappingkorrekturen ohne Umbau des Altbaums erlaubt. |
| `2. subtree_adopted` | Abgeschlossener `contains`-Teilbaum unter `canonical/` mit expliziten `exact`/`partial`-Mappings und gebundenen Voraussetzungen angelegt. |
| `3. cutover_ready` | Lernstandskontinuität, Frontier-Stimmigkeit und Mappingabdeckung belegt, sodass der kanonische Pfad Standard werden kann. |
| `4. legacy_view_retained` | Kanonischer Teilbaum ist primärer Lernpfad; Kompatibilitätssichten bleiben vorübergehend bis zur regulären Stilllegung verfügbar. |
{cols="26%,74%"}

Für Mathematik und Physik entsteht der kanonische Kurs in dieser Folge:

1. Der ganze Kurs wird in Bausteine geschnitten und als Karte gelesen, bevor Aufgaben im Einzelnen entstehen. So fällt früh auf, wo der Weg nicht zusammenhängt.
2. Die Sicht ohne Land folgt diesem Schnitt. Sie ist der erste Kurs, den Lernende in der neuen Form sehen.
3. Die Bausteine werden entlang durchgängiger Lernwege ausgebaut. Ein Lernweg führt eine Idee von der Sek I bis zum Abitur und holt die nötige Mathematik rechtzeitig herein.
4. Am Ende eines Lernwegs wählen alle Länder gemeinsam aus. Hessen dient als erste Probe, Länder mit anderem Kurszuschnitt folgen früh.

Ein Kurs gilt als geschnitten, wenn er [M8](repo:docs/concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8) erreicht. Das Lernen in jedem Baustein prüft [M9](repo:docs/concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9). Für die Anerkennung einzelner Ziele gelten R1–R5.
