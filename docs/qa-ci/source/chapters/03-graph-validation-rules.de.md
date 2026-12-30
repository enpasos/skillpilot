## Graph-, Anwendbarkeits- und Kompositionsansichts-Validierung {#sec:qa-graph-validation}

:::note{title="Autoritative CI-Quelle und Validierungsgrenzen vom November 2026"}
Maßgebliche Spezifikation für die algorithmische Graph- und Ansichten-Validierung in `.github/workflows/ci.yml` (`graph-validation` & `backend-ci`). Transitive Minimalität ([Graph-Definition §3.1](repo:docs/concept/skill-graph/graph-definition.md)) sowie vollständige lokale Prüfungsrouten, geschützte explizite Klausur-/Kartenziele und versionierte Lerneinheitsverträge ([geltende Gültigkeitsregeln R1–R5 vom 11. November 2026](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough)) bleiben für die bestehenden Verträge maßgeblich. Atomare Normalform und transitive Minimalität (`G17`) haben mit `npm run check:transitive-minimality` eine direkte CI-Sperre über alle 21 Wurzeln des kanonischen Gymnasialkatalogs. Sie prüft den aktuellen Graphen einschließlich notwendiger Fremdvoraussetzungen und vererbender Vorfahren ohne historischen Erhaltungsnachweis der Voraussetzungshülle. `CQR-001` wendet denselben Zielzustandsvertrag vor jedem M1–M7-Pass eigenständig an (@ref{sec:qa-maturity-scopes-cqr}). Bestehende CI-Regeln ersetzen kein inhaltliches Aufgaben-/Rubrikreview auf selbständige Kompetenzanwendung.
:::

Der separate Prüfer `validate:learning-units` validiert die verfassten bisherigen Einheitenverträge strukturell, darunter R1, R3 und eindeutige eigene Zuordnung. Er beweist weder die fachliche Deckung nach R2 noch eine vollständig revisionsgebundene Anerkennung nach R5. Der [Einheitenvorschlag vom 19. November](repo:docs/concept/skill-graph/unit-assessment-discussion-2026-11-19.de.md) führt noch keinen neuen operativen Vertrag und kein neues Gate ein.

### CI-Einstiegspunkte, Profile und Basis-DAG-Prüfungen {#sec:qa-gvr-entrypoints}

- **Rohgraph-Validator:** `app/scripts/validateGraph.ts` (`npm run validate:graph`) — alle Strukturverletzungen und aktiven `GVR-*`-Verletzungen scheitern als `error`; es gibt keinen Warnmodus über Umgebungsvariablen.
- **Fest gebundene Reifeverpflichtungen:** `npm run check:curriculum-maturity-floors` prüft Fach- und Scope-Verpflichtungen direkt gegen `--base-ref` (PR-Basis-SHA, SHA vor dem Push, lokal `origin/main`), unabhängig von veralteten Statusdateien. Diese Sperre und `check:transitive-minimality` laufen im vollständigen Job `graph-validation` und in der lokalen Curriculum-Suite.
- **Filter-Projektions-Validator:** `app/scripts/validateViewFilters.ts` (`npm run validate:view-filters`) für die 21 deklarierten kanonischen Gymnasial-Landschaften (`Mathematik`, `Physik`, `Chemie`, `Biologie`, `Informatik`, `Deutsch`, `Englisch`, `Französisch`, `Griechisch`, `Chinesisch`, `Geschichte`, `Politik und Wirtschaft`, `Musik`, `Latein`, `Spanisch`, `Italienisch`, `Russisch`, `Polnisch`, `Tschechisch`, `Wirtschaft`, `Overview`).
- **Dauermodell- & View-Validatoren:** `app/scripts/reportHeMathDurationProjection.ts --check` (`npm run check:he-math-duration-projection` für Hessen Mathematik Sek-I `G8`/`G9`) und `app/scripts/validateCompositionViews.ts` (`npm run validate:composition-views` für alle `.view.json` unter `curricula/DE/Gymnasium/composition-views/`).
- **Archiv- & Legacy-Handoff-Gates:** `scripts/validate_hessen_upper_secondary_{archive_paths,legacy_refs}.py`, `scripts/validate_hessen_lower_secondary_{archive_paths,legacy_refs}.py` und `scripts/validate_bavaria_gymnasium_{archive_paths,legacy_refs}.py` gegen die expliziten `*-retirement-registry.json`-Allowlists unter `curricula/DE/Gymnasium/provenance/` und `retained-asset-registry.json`.

**Immer aktive Kernprüfungen (`error`):** JSON-Parsing, Ziel-ID- und logische `shortKey`-Eindeutigkeit, Referenzintegrität und Selbstreferenzschutz für `requires`/`contains`, erlaubte `phase`-/Leitideen-/Kompetenz-Domänen, Zyklenfreiheit von direktem `requires`, `contains` und effektivem `requires`, `curricula/curriculum_manifest.json`-Konsistenz sowie projektspezifische Guards (u. a. Physik-Mathematik-Querverweisprüfung).

Der Validator setzt außerdem die gemeinsame direkte atomare Routenverpflichtung `CQR-102` für jedes deklarierte Routenprofil durch. Diese Erreichbarkeitsprüfung beansprucht nicht die stärkeren semantischen Garantien von `GVR-012` (derzeit vier von zwölf Scopes).

Seit der Ownerentscheidung vom 13. November 2026 soll `GVR-012` künftig alle registrierten QA-Scopes der jeweils M7-verpflichteten Fächer sperren. Das verbindliche Ziel umfasst heute sieben M7-Scopes, von denen vier bereits hart sind. Die vollständige Aktivierung wartet auf den evidenzbasierten Abschluss der übrigen drei; `GVR-012` bleibt TEIL. Das Inventar bleibt zwölf, die fünf M6-Scopes werden beim späteren M7-Aufstieg verpflichtend. Vorhandene Pflichtscopes und Pins bleiben geschützt. Die zwölfteilige Audit-CLI bleibt Diagnose und ist keine M7-Aufstiegsprüfung.

Die Physik-Lane enthält nun auch die reviewten expliziten Stage-Targets. Weitere 43 nur über Unterbäume geerbte Sek-II-Targets bleiben separat als Abgleichslücke ausgewiesen, davon 42 ohne Terminalroute; das ist keine vollständige Stage-Target-Abdeckung.

### Stabile Graph-Validierungsregeln (`GVR-001` bis `GVR-016`) {#sec:qa-gvr-catalog}

Die ausgemusterten Kennungen `GVR-004`, `GVR-005`, `GVR-006` und `GVR-013` bleiben für historische Nachweise reserviert; der Validator gibt sie nicht mehr aus. Aktuelle profilbezogene Orientierungsregeln bleiben aktiv. Die allgemeine Gültigkeit atomarer Endpunkte prüft die G17-Sperre über den vollständigen Katalog.

:::table{cols="2.2cm,2.8cm,X" longtable=true}
| Regel | Standard / Scope | Geprüfte strukturelle Bedingung |
| --- | --- | --- |
| **`GVR-001`** | `error` · lokal | Ein Ziel darf keinen seiner `contains`-Vorfahren direkt in `requires` referenzieren. |
| **`GVR-002`** | `error` · lokal | Phasen-Kompatibilitätslint: Effektive Voraussetzungen zeigen nicht auf spätere Phasen (`E`, `Q1..Q4`, `Abitur`, `S*`, `J*`). |
| **`GVR-003`** | `error` · lokal | Ein Ziel darf nicht direkt seinen unmittelbaren `contains`-Elternknoten voraussetzen (Deadlock-Schutz). |
| **`GVR-007`** | `error` · `mit-ocw-*` | MIT-OCW-Modulatome (`module:*`) tragen in `resourceLinks` jeweils `concept` + `practice` + `assessment` auf `https://ocw.mit.edu/courses/...`. |
| **`GVR-008`** | `error` · lokal | Ausschließlich kanonisches Top-Level-Feld `resourceLinks` für zielbezogene Hilfslinks zulässig. |
| **`GVR-009`** | `error` · lokal | Optionales `type`-Feld stimmt mit struktureller Blatt/Nicht-Blatt-Klassifikation überein (`atomic` gdw. `contains` leer). |
| **`GVR-010`** | `error` · `landscapeId` | `shortKey` ist innerhalb der logischen `landscapeId` eindeutig (Sprachdatei-Paare nur bei identischer Ziel-UUID). |
| **`GVR-011`** | `error` · Profil-Scopes | Konfigurierte `curricularAtomic`-Ziele erreichen stufengetrennt ihren Motivationsanker über $R_{\mathrm{effective}}^+$. |
| **`GVR-012`** | **unconditional `error`** · Mathematik Sek I/Sek II, Biologie und Physik Sek II | **Harte semantische Vollroute:** Jedes ausgewählte `curricularAtomic`-Ziel liegt auf einer direkten atomaren Route zwischen `orientation` und `practiceAssessment`; vollständige aktuelle Klassifikation, zulässige Zwischenziele, Seitenvoraussetzungen und Memory-Reihenfolge werden geprüft. Heute sind vier von zwölf Inventarscopes direkt Pflicht; das sind vier der sieben aktuellen M7-Zielscopes. Das [gemeinsame Inventar](repo:app/scripts/lib/semanticRouteInventory.ts) und der [Routenaudit](repo:app/scripts/auditSemanticLearningRoutes.ts) weisen zwei weitere Scopes mit Routenbefunden sowie sechs ohne vollständiges Ledger aus; keine Cluster-/Struktur-Abkürzungen. |
| **`GVR-014`** | **unconditional `error`** · alle | Motivations-/Orientierungsknoten sind reine, voraussetzungsfreie atomare Einstiegsanker ohne `examData`, `examples`, Memory-/SRS- oder Assessment-Tags. |
| **`GVR-015`** | **unconditional `error`** · Mathe DE Sek I & II | Geprüfte zweisprachige Orientierungs-Outlooks (2–4 Pfade mit `curricularArea`-Wurzeln sowie atomaren `curricularAtomic`-`entryGoalIds` und `milestoneGoalIds`, direkte atomare Rückbindung zum Anker, keine internen Begriffe wie `Source-Extraction`; fail-closed Schnitt mit `targetGoalIds` zur Laufzeit). |
| **`GVR-016`** | **unconditional `error`** · `examData` | GFM-Tabellenintegrität in `taskContent*` und `solutionContent*` (gültige Trennzeile und konsistente Spaltenzahl ab zwei aufeinanderfolgenden Pipe-Zeilen). |
:::

### Filter-Projektion (`APV-*`), Pflichtlernbasis und Assessment-Anwendbarkeit {#sec:qa-apv-catalog}

:::table{cols="2.2cm,2.2cm,X"}
| Regel | Standard | Bedeutung in `validate:view-filters` & `backend-ci` |
| --- | --- | --- |
| **`APV-102`** | `error` | Ein notwendiges kanonisches Atom fehlt in den persönlichen Erwerbszielen, ausgelieferten Definitionen oder Abschluss-Inputs (erzwungen durch den nativen Backend-Pflichttest). |
| **`APV-103`** | `error` | Ein sichtbares Ziel ist von der projizierten Wurzel aus nicht erreichbar (ausgeklammerte Altcluster tragen `extendedData.applicabilityProjection = "excluded"`). |
| **`APV-201`** | `warning` | Expliziter Applicability-Override aktiv (akzeptierte Fälle mit Begründung in `docs/qa-ci/applicability-accepted-warnings.json`). |
| **`APV-202`** | `diagnostic` | Sichtbarkeit beruht nur auf `partial`-Mappings (`1:n`-Formdiagnose, keine aktive Warnschuld). |
| **`APV-203`** | `warning` | Kompilierte Anwendbarkeit weicht von committeten Metadaten ab. |
:::

- **Vertrag der geschlossenen persönlichen Lernbasis (Product Owner, 10. November 2026):** Gemäß [View Projection & Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md) muss jedes effektiv notwendige Atom tatsächliches Erwerbsziel im gesamten Persönlichen Curriculum sein — unabhängig von seiner Quell-Jurisdiktion (ohne dass daraus Quellabdeckung für `CQR-003` entsteht). Durchgesetzt wird `APV-102` in `.github/workflows/ci.yml` (`backend-ci` -> `./gradlew check`) über `CanonicalRequiredLearningGateTest.currentCatalogLearningScopesRetainEveryCanonicalAcquisitionTarget` über alle 20 Fächer und 17 Jurisdiktionswahlen (inkl. Biologie-Regressionsschutz bei entferntem Pflichtziel).
- **Explizite Assessment-Anwendbarkeitsbasis:** Für atomare Prüfungs-/Übungsziele mit `applicabilityFromRequires: true` wertet `extendedData.assessmentApplicabilityBasis = { kind: "allOfGoalApplicability", goalRefs: [...] }` ausschließlich die Seed-Eignung aus (weist Zyklen, Duplikate, Fremd- und Memory-Abhängigkeiten ab); die Pflichtlernmenge folgt weiterhin kanonischem `requires`. Biologie und Wirtschaft verwenden das Feld bereits. Seit dem Einfrieren des Nachweises am 12. November 2026 hält das V9-Register je Ziel den Wert fest, den ihre Reviews gesehen haben, sofern er vom eingefrorenen Ziel abweicht. Gewöhnliche aktuelle Beschreibungsreview-Kontexte lehnen das Feld weiterhin ohne qualifizierten Vergleich ab; die Zielzustandsentscheidung vom 12. November 2026 erweitert dieses Reviewschema nicht. Aktuelle `APV`-Zielprüfungen und native Prüfungen bleiben erforderlich, ein zusätzlicher historischer Erhaltungsnachweis ist keine allgemeine G17-Abnahmebedingung.
- **Ein Land nimmt ganze Bausteine:** Steht `landsTakeWholeBlocks: true` in der Kursdatei eines Fachs (`scripts/config/canonical-course-<fach>.json`), so gilt jeder Baustein ganz, sobald der Lehrplan des Landes ein Ziel daraus nennt. Maßgeblich sind die Zuordnungen, die heute gelten; eine abgelöste Zuordnung hält ihr Ziel gültig, wählt aber keinen Baustein. Die übrigen Ziele des Bausteins und ihre Voraussetzungen bereitet das Land vor (Beleg `course-block`, kein Beleg für `CQR-003`), und der Baustein endet mit seiner Abschlussaufgabe. Heute gilt das für Wirtschaftswissenschaften und für Politik und Wirtschaft. Einen Baustein eines anderen Fachs (`from` in der Kursdatei) wählt der Lehrplan des Fachs, das ihn ausleiht: Der Geltungsbericht führt seine Ziele unter `sharedGoals` mit den Ländern, deren Lehrplan den Baustein nennt oder deren Ziele darauf aufbauen, und seine Abschlussaufgabe dort, wo alle seine Ziele gelten. Die Geltung im eigenen Katalog bleibt unverändert.

### Kompositionsansichts-Validierung (`CPV-000` bis `CPV-219`) {#sec:qa-cpv-catalog}

`validate:composition-views` prüft alle `.view.json`-Dateien unter `curricula/DE/Gymnasium/composition-views/` deterministisch gegen ihren kanonischen Graphen:

:::table{cols="2.2cm,2.0cm,X" longtable=true}
| Regel | Stufe | Geprüfte Kompositionsbedingung |
| --- | --- | --- |
| **`CPV-000`** | `error` | `.view.json`-Datei konnte nicht geladen oder geparst werden. |
| **`CPV-001`** | `error` | Pflichtmetadaten der View oder eines Strukturknotens fehlen/sind ungültig. |
| **`CPV-002`** | `error` | Referenzierte kanonische Teilbaumwurzel existiert nicht im kanonischen Graphen. |
| **`CPV-004`** | `error` | Zwei referenzierte kanonische Teilbäume überlappen sich oder dieselbe Wurzel wird mehrfach referenziert. |
| **`CPV-005`** | `error` | Der kompilierte Standardbaum enthält dasselbe kanonische Ziel mehrfach. |
| **`CPV-006`** | `error` | Ein kanonisches Ziel erhält im kompilierten Baum mehr als einen sichtbaren Elternknoten. |
| **`CPV-007`** | `error` | Ein leerer Strukturknoten bleibt im sichtbaren View-Baum stehen. |
| **`CPV-008`** | `error` | Unbekannte `projectionRole` in einer Kompositionsreferenz. |
| **`CPV-009`** | `error` | Ein `goalEntry` legt einen `curricularArea`-Cluster opak offen statt ihn über `canonicalSubtree` oder explizite Atome zu entfalten. |
| **`CPV-101`** | `warning` | Zu generisches Strukturknoten-Label. |
| **`CPV-102`** | `warning` | Kanonische Teilbaumwurzel trägt noch phasen- oder länderspezifischen Titel. |
| **`CPV-210`** | `error` | Kanonische Mathe-Sek-I-View zeigt den geprüften Motivationsanker nicht. |
| **`CPV-211`** | `error` | Kanonische Mathe-Sek-I-View zeigt nicht alle Jahrgangs-Prüfungsordner samt Einzelaufgaben. |
| **`CPV-212`** | `error` | Fehlerhafte Mathe-Sek-I-Prüfungsordnerstruktur (fehlender Jahrgang, nicht-atomare Aufgabe, fehlende `examData`, Cluster-`requires`, Duplikat oder veralteter Sammelendpunkt). |
| **`CPV-213`** | `error` | Mathe-Sek-I-View exponiert noch den veralteten Sammelzweig `Übungen Sekundarstufe I`. |
| **`CPV-214`** | `error` | Mathe-Sek-II-/CrossStage-View zeigt den geprüften Sek-II-Motivationsanker nicht. |
| **`CPV-215`** | `error` | Mathe-Sek-II-/CrossStage-View exponiert keinen atomaren terminalen Prüfungs-/Autonomieendpunkt. |
| **`CPV-216`** | `error` | Learner-facing View-Label enthält interne Autorenbegriffe wie `Source-Extraction`. |
| **`CPV-217`** | `error` | Derselbe Abschnitt enthält mehrere Abschnitte für dieselbe Phase. |
| **`CPV-218`** | `error` | Eine freigegebene Prüfungsaufgabe der kanonischen Mathe-Sek-I liegt nicht in ihrem Jahrgangsordner, oder ihre geprüfte Voraussetzung fehlt. |
| **`CPV-219`** | `error` | Eine View nennt ein Ziel eines anderen Fachs mit der Rolle `target`, das nicht zu einem geteilten Baustein ihres Kurses gehört, oder sie lässt ein Ziel oder die Abschlussaufgabe eines geteilten Bausteins weg. Vorbereitungen tragen `prerequisiteOnly`; so kann ein Land auch ein einzelnes Ziel innerhalb eines geteilten Bausteins vorbereiten. |
:::
