## Konformität des Curriculum-Release-Modells {#sec:qal-release-model}

Der Compiler übersetzt den Mathematikkatalog in ein entpacktes Release-Modell. Daraus erstellt der Paketbau ein eigenständiges JSON-Archiv (@ref{sec:qal-package-readiness}). Für die englischen Bewertungsschritte der E-Phase braucht der aktuelle Bestand das [Paketformat 1.5](repo:contracts/curriculum-package/v1.5/README.md). Die früheren Formate bis 1.3 lehnen solche Eingaben ab. Die historischen Nachweise `DPK-004` bis `DPK-008d` bleiben an die damaligen Artefakte gebunden.

### Überblick und vertrauenswürdige Eingaben {#sec:qal-release-inputs}

[run_curriculum_release_model_conformance.sh](repo:scripts/run_curriculum_release_model_conformance.sh) wählt das [Build-Profil 1.5](repo:contracts/curriculum-package/v1.5/profiles/de-gymnasium-mathematik-release-model-v1.5.profile.json). Am 12. Dezember 2026 verlangt es eine Landschaft mit **1.319 Zielen**, 16 Programmeinheiten, 334 Platzierungen, sechs Kompetenzachsen-Einträgen, **100 Sichten** sowie zwölf Deckdateien mit 140 Kartenzeilen. Zu den 945 Ressourcenlinks gehören 869 eingebettete Dateien mit 1.552.008.591 Byte und 76 externe Ressourcen. Für Lerneinheiten nennt das Profil zwei Einheiten, neun eigene Platzierungen und drei Deckungsprüfungen.

Vier Eingaben bestimmen, was der Compiler erzeugt.

1. Das Build-Profil bindet Quellpfade, Ausgabe, Paketidentität, Ressourcen, Pfadänderungen und exakte Anzahlen.
2. Das Ontologie-Profil bindet das FWU-Core-Repository, Commit, Datei, IRI und Prüfsumme.
3. Das [Register der Zielarten](repo:curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json) ordnet jedem Ziel eine Art zu. Es enthält 812 `curricularAtomic`, 241 `curricularArea`, 240 `practiceAssessment`, sieben `programStructure`, sechs `memory`, elf `runtimeSupport` und zwei `orientation`.
4. Das Feldregister, das Normalisierungsprofil und die geschlossenen Schemata legen die Felder fest. `field-coverage.json` unterscheidet belegte Felder von Feldern, die nur das Schema vorsieht.

### Erzeugtes Modell, Prüfsummen und Nachweise {#sec:qal-release-structure}

Der Compiler baut das Modell in einem temporären Verzeichnis unter `tmp/` und übernimmt es als Ganzes. Es enthält Katalog, Sichten, Karten, Ressourcenindex, Laufzeitkatalog, transitive Abhängigkeiten, Migrationsaliase, Quell- und Zuordnungsnachweise sowie Qualitäts- und Bauberichte. Zu `learningUnitsV1` und `assessmentMaterialsV1` kommt `localizedResourceLinksAndRubricsV1` hinzu. Jeder englische Bewertungsschritt bleibt an seine ID, Reihenfolge und Punktzahl gebunden. Die lokale Teilordnung `childOrder.after`, die Prüfungen der Lerneinheiten und die Bytes der Prüfungsmedien bleiben erhalten.

`semantic-content-index.json` identifiziert den Modellinhalt unabhängig vom lokalen Pfad. Bei Änderungen an Zielen, Aufgaben, Sichten oder Medien prüfen wir die betroffenen Nachweise und binden den neuen Inhalt. Der optionale Paketlauf erwartet **1.131 ZIP-Einträge mit 1.129 Dateieinträgen im Manifest**. Die drei zusätzlichen Schemata beschreiben Landschaft, Ressourcenindex und Laufzeitkatalog in Version 1.5. Ein OWL-Rückimport braucht einen eigenen Nachweis.

Zuordnungen, amtlicher Quellenindex, Quellzielverweise und Qualitätsnachweise bleiben getrennt. `requires` benennt die Vorbereitung. Ob eine Prüfung ein Ziel abdeckt, ergibt sich aus Aufgabe, Bewertungsraster und `examData.coveredGoalIds`. Quellen- und Rechtefreigaben sowie Erprobung mit Lernenden bleiben gesonderte Schritte.

### Prüfkommandos und PDF-Modus der CI {#sec:qal-release-commands}

```bash
PROFILE=contracts/curriculum-package/v1.5/profiles/de-gymnasium-mathematik-release-model-v1.5.profile.json
python3 -B scripts/compile_curriculum_release_model.py \
  --profile "$PROFILE" --output tmp/curriculum-release-model/mathematik-v1.5-a
python3 -B scripts/validate_curriculum_release_model.py \
  --profile "$PROFILE" --release-root tmp/curriculum-release-model/mathematik-v1.5-a
bash scripts/run_curriculum_release_model_conformance.sh
```

Der reguläre Lauf prüft das Modell unabhängig, kontrolliert die Nachweise und vergleicht zwei Modellbauten byteweise. Mit `SKILLPILOT_FULL_PACKAGE_CONFORMANCE=true` prüft er zusätzlich das vollständige ZIP unter `--contracts-dir contracts/curriculum-package/v1.5`, installiert es in einem isolierten Speicher und testet den Betrieb allein aus dem Paket.

Für lokale Quell-PDFs prüft der Lauf Dateityp und Prüfsumme. Symbolische Links sind unzulässig. Auf CI-Systemen ohne die ignorierten PDFs erlaubt `SKILLPILOT_SOURCE_PDF_MODE=committed-bindings` die eingecheckten Längen und Prüfsummen ausschließlich für fehlende Dateien. Eine vorhandene geänderte Datei löst einen Fehler aus.
