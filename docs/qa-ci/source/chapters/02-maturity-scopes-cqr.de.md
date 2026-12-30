## Curriculum Quality: Reifegrade, QA-Scopes und CQR-Regeln {#sec:qa-maturity-scopes-cqr}

:::note{title="Workbench-Lesart und Konzeptkorrektur vom 4. November 2026"}
Fachliche Spezifikation der Anzeige unter `/quality-dashboard` und der generierten Snapshots in `docs/qa-ci/status/curriculum-quality-status.json` (Generator: `cd app && npm run quality:curriculum-status` via `app/scripts/generateCurriculumQualityStatus.ts`; Kurzüberblick: [Dashboard Status Layer](repo:docs/qa-ci/curriculum-quality-dashboard.md)). **Konzeptkorrektur vom 4. November 2026:** Bisherige `M7`-Freigaben oder bestandene Routenprüfungen belegen nicht automatisch, dass Prüfungsaufgaben die selbständige Anwendung sämtlicher implizit anerkannten Kompetenzen absichern; diese Autorenpflicht erfordert ein separates Aufgaben-/Rubrikreview. Der [bisherige Anerkennungsvertrag R1–R5](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough) ist datiert erhalten. Der [Einheitenvorschlag vom 19. November](repo:docs/concept/skill-graph/unit-assessment-discussion-2026-11-19.de.md) ändert bestehende Verträge und QA-Gates bis zu einer Produktentscheidung und Umsetzung nicht.
:::

**Erreichte Härtung, 13. November 2026:** Die direkte Durchsetzung ist mit [PR #131](https://github.com/enpasos/skillpilot/pull/131) auf `main` angekommen. Nach den anschließenden Änderungen am historischen Reviewnachweis und der Mathematikprüfung bestand `main` bei `2129b207f4` alle 14 Jobs von [CI #2315](https://github.com/enpasos/skillpilot/actions/runs/43398052180). Der [Liefernachweis](repo:docs/dev/cqr-gvr-hard-gate-plan-2026-11-12.md) trennt diesen späteren Integrationsstand vom ursprünglichen PR-Lauf und dem abgebrochenen CI-Lauf seines Merge-Commits. Im CQR/GVR-Register sind damit 22 Codes in ihrem benannten Bereich hart durchgesetzt; `CQR-104` und `GVR-012` bleiben wegen der unten benannten Abdeckungslücken `TEIL`. Das ist maschinelle QA und kein Nachweis menschlicher Erprobung oder vollständiger Umsetzung aller Graphregeln.

`check:transitive-minimality` prüft alle 21 kanonischen Wurzeln direkt. `check:curriculum-maturity-floors` erzwingt den vollständigen Katalog, zwölf deklarierte Scope-Identitäten, genaue Reifepins und erforderliche einzelne Regelpasses. Auch für die elf Wurzeln auf M0 müssen `CQR-001`, `CQR-002` und `CQR-501` jeweils `pass` sein. Der Prüfer vergleicht mit `--base-ref` (PR-Basis-SHA, SHA vor dem Push oder lokal `origin/main`) und scheitert bei fehlenden, doppelten, nicht bestandenen oder dekonfigurierten Pflichtregeln sowie entfernten oder abgesenkten Pins. Ein Reifegewinn erfordert im selben Änderungsstand einen erhöhten Pin. Weder numerische Reife noch eine regenerierte Statusdatei allein erfüllen diese Verpflichtungen. Der gemeinsame Auswerter von `CQR-102` umfasst alle zwölf Profile; die stärkere semantische Regel `GVR-012` gilt im Folgearbeitsstand für vier Scopes (Mathematik Sek I/Sek II, Biologie und Physik Sek II). Zwei weitere ledgerbasierte Scopes behalten Routenbefunde (Physik Sek I 5, Chemie 3); sechs Scopes haben kein vollständiges aktuelles Ledger. Die historische Main-CI belegt die frühere Basis, keine späteren Änderungen.

Die [gemeinsame Profilfactory](repo:app/scripts/generateCurriculumQualityStatus.ts) ergänzt die bestehende Physik-Lane um bereits reviewte explizite `goalEntry`-Ziele aus den drei nationalen Stage-Sichten: Sek I von 96 auf 101, Sek II von 306 auf 316 fachliche Atome. Terminals, Graph, Sichten und Rollen bleiben unverändert. Der Audit weist separat 43 nur über Unterbäume geerbte Sek-II-Targets außerhalb dieser Lane aus; 42 haben in der breiteren Diagnose keine Terminalroute. Vier bestandene registrierte Scopes belegen daher keine vollständige Stage-Target-Abdeckung. Diese Abgleichslücke bleibt zusätzlich zu den acht Routenbefunden und sechs fehlenden Ledger-Scopes sichtbar.

**Verbindliches M7-Ziel, Aktivierung ausstehend:** Der Product Owner hat am 13. November 2026 entschieden, `GVR-012` künftig ab Fachreife M7 für sämtliche registrierten QA-Scopes der jeweils M7-verpflichteten Fächer vorzuschreiben. Heute umfasst diese Domäne sieben Scopes von fünf Fächern; vier sind hart abgesichert, drei haben offene Evidenzbefunde. Die fünf M6-Scopes bleiben im zwölfteiligen Inventar und werden beim späteren M7-Aufstieg verpflichtend. Erst nach evidenzbasiertem Abschluss der aktuellen M7-Lücken wird die vollständige Pflicht aktiviert; keine sofortige Umschaltung, Floorabsenkung oder Aufgabe bestehender Pflichtscopes. Ein HART-Regrade setzt die fail-closed Durchsetzung der vollständigen, auch bei Aufstiegen mitwachsenden M7-Domäne voraus. Die Audit-CLI diagnostiziert weiterhin alle zwölf Scopes und liefert bei fehlenden M6-Ledgers einen Fehlerstatus; sie ist keine M7-Aufstiegsprüfung.

Die Ownerentscheidung vom 13. November 2026 bewertet `GD-*` gegen den vollständigen kanonischen Gymnasialkatalog mit 21 Wurzeln; reifegradgebundene Pflichten gelten ab ihrer genannten Schwelle. Die Regelmatrix enthält 12 HART, 50 TEIL, 55 OFFEN und 28 OPT/DOK. Die 55 offenen Laufzeit-/Konzeptpflichten werden nicht umgestuft. `CQR-104` prüft allgemeine Endpunktsichtbarkeit in acht Scopes; die zusätzliche Prüfung jedes `coveredGoalIds`-Eintrags gegen einen sichtbaren Voraussetzungspfad bleibt Economics-spezifisch. Ein Ausbau auf zwölf Sichtbarkeitsscopes allein würde die weitergehenden Pflichten in `GD-C22` und `GD-A18` nicht erfüllen.

Die direkte Sichtbarkeitspflicht `CQR-104` bleibt auf acht von zwölf Routenscopes begrenzt. Konsistente Kurs-/Dauerfilter und die korrekte Projektion bereits referenzierter nationaler Biologie-Prüfungsordner beheben einen Teil der Befunde. In allen vier zusätzlichen Sek-II-Scopes bleiben Lücken; fünf Biologiesichten besitzen keine anwendbare Prüfung, zwei Chemieendpunkte keine kompilierte Anwendbarkeit. Der [aktuelle Sichtbarkeitsaudit](repo:docs/qa-ci/status/route-endpoint-visibility-audit.json) weist unabhängige Erwartungssätze und Befunde je Scope aus. Der Reifepin-Prüfer schützt die bisherigen acht Scopes vor stiller Entfernung; kein Pin wird abgesenkt.

### Grundbegriffe, Bundesland-Abdeckung und Routenmodell {#sec:qa-cqr-foundations}

Ein **Curriculum** im Dashboard ist eine kanonische `SkillLandscape`-Datei unter `curricula/DE/Gymnasium/canonical/`. Für die **bidirektionale Bundesland-Abdeckung** trennt das Dashboard strikt drei Atomzahlen (`contains` leer, inklusive atomarer Übungs-, Memory- und Assessment-Knoten):

1. **`Roh-Atomar`:** alle atomaren Leaf-Knoten der kanonischen JSON-Datei (Diagnosewert, nicht der Bundesland-Nenner).
2. **`DE-Sicht atomar`:** Vereinigung aller atomaren Knoten aus den nationalen `de-de-*`-Kompositionsansichten.
3. **`Bundesland-Sicht atomar`:** Vereinigung aller atomaren Knoten aus den `de-<land>-*`-Kompositionsansichten eines Bundeslands.

Für jedes deklarierte Bundesland prüft `CQR-003` **beide Richtungen** gegen die im Repository erfassten Source-Snapshots (Vollständigkeit der PDF-Extraktion selbst sichert der Snapshot-/Extract-Ledger):

- **Sicht -> Quelle:** Jedes sichtbare Atom besitzt einen direkten (`provenance`, reviewtes `mapping`) oder explizit reviewten indirekten `requires-closure`-Ersatzbeleg für genau dieses Land (`override`, `child-union`, `course-block` und unreviewte `requires-closure` zählen nicht).
- **Quelle -> Sicht:** Jedes registrierte Originalziel des Bundeslands mappt über seine atomare Source-Closure vollständig auf sichtbare kanonische Atome, und alle aus vorhandenen Source-Snapshots gelesenen Atome sind im Membership-/Closure-Ledger registriert.

Ein **QA-Scope** prüft einen expliziten learner-facing Teilbereich (nicht die Zahl didaktischer Einzelpfade; fehlende QA-Scopes begrenzen den Aggregator auf maximal `M2`):

:::table{cols="3.6cm,2.5cm,1.5cm,X"}
| Scope-ID | Stufe | Atome | Motivationsanker & terminale Autonomie |
| --- | --- | --- | --- |
| `canonical-math-sek1` | Sek I | 282 | `Warum Mathematik? - Entdecken, Muster & Alltag` -> 38 Aufgaben unter `Prüfungen Jahrgangsstufe 5..10` |
| `canonical-math-sek2` | Sek II | 607 | `Warum Mathematik? - Denken, Muster & Zukunft` -> atomare Aufgaben unter `Übungen E-Phase`, `Q1..Q4` & `Prozesskompetenzen` |
| `canonical-physics-sek1` | Sek I | 116 | `Warum Physik?` -> atomare Aufgaben unter `Übungen Sekundarstufe I Physik` |
| `canonical-physics-sek2` | Sek II | 321 | `Warum Physik?` -> atomare Aufgaben unter `Übungen E-Phase` und `Übungen Q1..Q4` |
:::

Die Atomzahlen sind `selectedAtomicGoals` aus dem [aktuellen CQR-Status](repo:docs/qa-ci/status/curriculum-quality-status.json). Sie verwenden den jeweiligen QA-Selektor; insbesondere bei Mathematik sind sie nicht mit den ausschließlich als `curricularAtomic` klassifizierten Zielen des semantischen Audits gleichzusetzen.

**Routenrichtung und aktuelle PO-Zielnorm:** Gespeicherte Kanten `A.requires = [B]` zeigen vom späteren Ziel zur Voraussetzung (`Motivation <- Voraussetzungen <- atomare Lernziele <- terminale Übung / Klausur`). Während die Übergangsprüfung $R_{\mathrm{effective}}$ geerbte Cluster-`requires` einbezieht, prüft die kanonische Route ausschließlich direkte atomare Kanten $R \cap (A \times A)$. Die atomare Normalform $R \subseteq A \times A$ vom 8. November 2026 bleibt verbindlich. Nach der Ownerentscheidung vom **12. November 2026** ist vor jedem Fach- und Scope-Meilensteinpass die vollständige deterministische Prüfung des aktuellen Zielzustands erforderlich; eine bestimmte Migrationsreihenfolge oder Gleichheit mit einer historischen Voraussetzungshülle ist keine Abnahmebedingung mehr (siehe [Graph-Definition §3.1](repo:docs/concept/skill-graph/graph-definition.md)). Seit dem **11. November 2026** prüft `CQR-001` atomare Normalform und transitive Minimalität für jede Wurzel des kanonischen Gymnasialkatalogs. `CQR-102` und `GVR-012` verlangen zusätzlich direkt atomare Routen.

Der Meilensteinproducer ermittelt das [aktuelle Kataloginventar](repo:app/scripts/currentCurriculumCatalog.ts) aus Curriculum-Manifest, Fachdeklarationen der kanonischen Übersicht und vollständigem kanonischem Verzeichnis. Den Reduktionsnachweis verwendet er nur für davon abhängige Reviewbindungen. Seit dem 12. November 2026 ist dieser Nachweis eingefroren: Das Register des [Vertrags V9](repo:app/scripts/prerequisiteReductionProof.ts) hält für jedes Ziel, dessen Reviews einen anderen Stand gesehen haben, den geprüften Stand und den Digest des Ziels beim Einfrieren fest. Die Wiederverwendung entscheidet sich je Ziel: Ein unverändertes Ziel wird mit seinem geprüften Stand verglichen, ein geändertes Ziel unterliegt den strikten Prüfungen gegen aktuelle Revieweingaben, und alte Evidenz erhält dadurch keine Freigabe. Andere Katalogänderungen berühren die Wiederverwendung nicht. Die Historie selbst wird nicht mehr nachgerechnet; der Prüfer des vollständigen Nachweises bleibt als Werkzeug mit seinen Fixture-Regressionen erhalten. Wurzeln außerhalb des kanonischen Gymnasialkatalogs sind damit nicht als vollständig geprüft ausgewiesen.

### Scope-Reife (`M0`–`M4`) und Curriculum-Reife (`M0`–`M7`) {#sec:qa-cqr-ladders}

Jede `CQR-*`-Regel liefert `pass`, `warn`, `fail` oder `not_configured`. Seit dem 11. November 2026 setzt die Aufstiegskette die globale atomare Normalform und `G17`-Minimalität über `CQR-001` für jede Wurzel des kanonischen Gymnasialkatalogs durch (ein Verstoß setzt das Curriculum und alle seine Scopes auf `M0`; die direkte G17-CI-Sperre über den vollständigen Katalog scheitert unabhängig von geschützten Floors, Wurzeln außerhalb des kanonischen Gymnasialkatalogs prüft `CQR-001` nicht). Die [Regel-Meilenstein-Matrix](repo:docs/qa-ci/graph-definition-rule-milestone-matrix.md) dokumentiert die abgestimmten Katalog- und Aufstiegsziele: `CQR-104` bei M4 in seinen acht fest gebundenen Sichtbarkeitsscopes und `CQR-203` bei M5.

:::table{cols="2.0cm,X"}
| Scope-Stufe | Exakte Bedingung je einzelnem QA-Scope (Skala `M0`–`M4`) |
| --- | --- |
| **`M0`** | `CQR-101` nicht `pass` (effektive Route von Motivation zu terminaler Autonomie noch offen). |
| **`M1`** | `CQR-101` `pass`, aber `CQR-102` oder `CQR-103` offen (direkte atomare Route oder Cluster-`requires` offen). |
| **`M2`** | `CQR-101..103` `pass`, aber eine erforderliche Sichtbarkeitsprüfung `CQR-104` oder `CQR-201`/`CQR-202` nicht `pass`. |
| **`M3`** | Routen- und Basis-Assessment-Regeln `pass`, aber `CQR-203` noch offen. |
| **`M4`** | Sämtliche erforderlichen Routen- und Assessment-Regeln einschließlich `CQR-203` stehen auf `pass`. |
:::

Die Sichtbarkeitsprüfung ist in acht Scopes vorgeschrieben. In den übrigen vier fehlt sie weiterhin; deren Scope-M4 belegt daher keine Endpunktsichtbarkeit. Eine vorhandene `CQR-104`-Regel muss immer `pass` sein. Zusätzlich begrenzt ein nicht bestandenes `CQR-001` oder `CQR-002` jeden Scope des Fachs auf M0.

:::table{cols="2.0cm,X"}
| Curriculum | Kumulative Bedingung auf Fachebene (Skala `M0`–`M7`) |
| --- | --- |
| **`M0`** | Mindestens eine Regel `CQR-000..002` ist nicht `pass` (Quelleninventar, Graphintegrität oder Typkonsistenz). |
| **`M1`** | `CQR-000..002` sind `pass`, aber mindestens eine Regel `CQR-003..005` ist nicht `pass` (Bundesland-View-Abdeckung, `GK`/`LK`-Konsistenz oder Quellenumfangsplausibilität). |
| **`M2`** | `CQR-000..005` sind `pass`; QA-Scopes fehlen noch oder mindestens ein Scope erreicht nicht Scope-`M2`. |
| **`M3`** | Alle QA-Scopes bestehen `CQR-101`, `CQR-102` und `CQR-103`, sind aber noch nicht durchgängig exam-mode-fähig. |
| **`M4`** | Alle QA-Scopes >= Scope-`M3`, aber noch nicht alle Scope-`M4` oder `CQR-301`/`401`/`501` offen. |
| **`M5`** | **Schulgeeigneter Kern-QS-Stand:** alle QA-Scopes auf Scope-`M4` plus `CQR-301`, `CQR-401` und `CQR-501` `pass`. |
| **`M6`** | `M5` erreicht plus `CQR-302` `pass` (geprüfte Memory-Entscheidungen, Karten-Ledger und View-Sichtbarkeit). |
| **`M7`** | `M6` erreicht plus `CQR-303` `pass` (strenger 5-Gate-Abschluss `D/P/A/M/V` aller aktuellen `curricularAtomic`-Ziele). |
:::

### Katalog der `CQR-*`-Regeln und aktive `CQR-302`-Fachbilanzen {#sec:qa-cqr-catalog}

:::table{cols="2.3cm,2.1cm,X" longtable=true}
| Regel | Zielstufe | Geprüfte Invariante und Statuslogik |
| --- | --- | --- |
| **`CQR-000`** | `M1` | **Source Snapshot Ingestion:** Lesbare Snapshots in `source-landscape-registry.json`, strukturierte amtliche HTTP(S)-`url` in `sourceDocument(s)` (lokale PDFs sind unversionierter Arbeitscache; `G8`/`G9` über Views/Provenance statt Zielduplikaten) und vollständige Registrierung in `source-goal-membership-registry.json` & `source-goal-closure-registry.json`. |
| **`CQR-001`** | `M0` | **Current Graph Integrity & Atomic Prerequisite Normal Form (`G17`):** Prüft seit 11.11.2026 (`curriculum-quality-v6` über [curriculumGraphIntegrity.ts](repo:app/scripts/curriculumGraphIntegrity.ts) und [auditTransitiveMinimality.ts](repo:app/scripts/auditTransitiveMinimality.ts)) je kanonischer Wurzel samt benötigter fachfremder Ziele und vererbender Vorfahren: eindeutig auflösbare Ziel-IDs, Zyklenfreiheit von `contains` und effektivem `requires`, atomare Normalform jeder verfassten `requires`-Kante, transitive Minimalität (`minimalityFindings = 0`), explizite `type`-Konsistenz. Der vollständige aktuelle Katalog wird unabhängig von historischen Reduktionsnachweisen ermittelt; ein unvollständiger Katalog bricht den Lauf ab, ein `fail` setzt Curriculum und Scopes auf `M0`. |
| **`CQR-002`** | `M0` | **Explicit Type Consistency:** Optionales `type: "atomic"` verlangt leeres `contains`, `type: "cluster"` nicht-leeres `contains` (`mismatches = 0`). |
| **`CQR-003`** | `M2` | **Bundesland Source-Backed View Coverage:** Beidseitige Vollabdeckung zwischen `de-<land>-*`-Sicht und registrierten Lehrplanatomen ohne Projektionswarnungen/Applicability-Fehler (`APV-201`-Overlays ersetzen keinen Lehrplanbeleg; detaillierter Audit-Snapshot für Mathematik & Physik unter `docs/qa-ci/status/curriculum-source-coverage-audit.{json,md}`). |
| **`CQR-004`** | `M2` | **Course-Level Mapping Consistency:** Source-Ziele mit `LK` mappen auf `LK`, `GK_LK` auf `GK`+`LK`, `unspecified` konservativ auf `GK`+`LK` (reine `LK`-Zuordnung nur mit begründeter `courseLevelDecision`; partielle Kanten zählen nicht als erledigt). |
| **`CQR-005`** | `M2` | **Plausibilität der Quellzielzahlen:** Registrierte Quellzielzahlen passen zur geprüften Vergleichsbasis oder tragen eine geprüfte Abweichung; fest gebundene Pflichtchecks müssen bestehen. |
| **`CQR-101`** | `M3` | **Effective Full Route Coverage:** Jedes Scope-Atom erreicht in $R_{\mathrm{effective}}$ rückwärts einen Motivationsanker und in $R_{\mathrm{effective}}^{-1}$ vorwärts mindestens ein terminales Autonomieziel. |
| **`CQR-102`** | `M3` | **Atomic Direct Route Coverage:** Dieselbe Vorwärts-/Rückwärts-Erreichbarkeit ausschließlich über direkte atomare Kanten $R \cap (A \times A)$ ohne Cluster-Brücken. |
| **`CQR-103`** | `M3` | **No Scoped Cluster `requires`:** Kein durch den `clusterSelector` erfasster Cluster trägt eigene `requires`-Einträge (`scopedClusterRequires = 0`). |
| **`CQR-104`** | `M4` | **Sichtbarkeit der Endpunkte:** Motivation und terminale Endpunkte bleiben in den acht ausdrücklich fest gebundenen Sichtbarkeitsscopes sichtbar; vier weitere Stufenprofile bleiben eine dokumentierte Lücke. |
| **`CQR-201`** | Scope-`M3` | **Terminal Autonomy `examData`:** Die konfigurierten atomaren terminalen Autonomieziele besitzen `examData`; Inhalte und Metadaten folgen in `CQR-202`/`203`. |
| **`CQR-202`** | `M4` | **Formale Aufgabenreife:** Nichtleere Aufgabe und Lösung, befülltes Punkteschema, kein erkannter Platzhalter und kein explizit sperrender Freigabestatus. |
| **`CQR-203`** | `M5` | **Prüfungsmetadaten:** `reviewStatus = "released"` sowie nichtleere Ziel-, Inhaltsbereichs- und Anforderungsniveau-Listen. |
| **`CQR-301`** | `M5` | **Semantic Atomicity Review Freshness:** Alle relevanten Content-Leaves besitzen aktuelle, fingerprint-gültige `atomic`-Entscheidungen ohne `missing`, `stale`, `obsolete`, `needs_developer_review` oder `non_atomic` (@ref{sec:qa-semantic-atomicity}). Produzent und Standaloneprüfung verwenden denselben Recordvertrag; Parserfehler, ungültige Statuswerte, widersprüchliche Atomaritätsaussagen und doppelte Records können keinen Pass ergeben. |
| **`CQR-302`** | `M6` | **Memory-Card Decision Trace:** Semantischer Default `no_memory_needed`; `memory_required` verweist auf existierende, in `visibilityScopes` sichtbare Memory-Knoten und kanonische Decks unter `curricula/DE/Gymnasium/memory-decks/` (neutrale `de_gymnasium_*`-IDs ohne Bundeslandpräfix), während jede behaltene Primärkarte in `*.cards.review.jsonl` über `originGoalId` auf ein `memory_required`-Ziel zurückführt (`remove`-Karten sind aus aktiven Decks entfernt). |
| **`CQR-303`** | `M7` | **Deep Curriculum QA Completion:** Projiziert ohne Zweitrechnung `app/scripts/reportDeepUnderstandingRollout.ts`: strikte Schnittmenge der 5 Gates `D/P/A/M/V` über alle aktuellen `curricularAtomic`-Ziele plus 6 bestandene Fach-Validierungschecks (`deferred_provider_limitation` und `deferred_quality_review` bleiben offen; `humanTrialBlockingFindings` wird separat ausgewiesen). |
| **`CQR-401`** | `M5` | **Composition View Availability:** Mindestens eine `.view.json` unter `curricula/DE/Gymnasium/composition-views/` für die `landscapeId`. |
| **`CQR-501`** | `M5` | **Applicability Warning Debt:** `activeWarnings + obsoleteAcceptedWarnings = 0` gegenüber `docs/qa-ci/applicability-accepted-warnings.json` (`APV-202` zählt als Diagnose, nicht als Warnschuld). |
:::

**Grenze der Prüfungschecks:** `CQR-201`–`203` prüfen die im Profil konfigurierten Endpunkte, keine beliebige Einheitenabschlussprüfung. Ein formales Punkteschema und deklarierte `coveredGoalIds` beweisen nicht, dass jedes beanspruchte Ziel zum Bestehen nötig ist oder ein Coach das Raster zuverlässig anwendet. `requires` beschreibt Vorbereitung, keine Bewertungsdeckung. Das unabhängige Deckungsreview prüft Aufgabe, Lösung, Raster, zulässige Alternativwege und Bestehenskombinationen. Bewertungen tatsächlicher Abgaben und praktische Erprobung liefern weitere, getrennte Evidenz; `M7` ersetzt sie nicht. M8 prüft die Karte eines ganzen Kurses (Abschnitt @ref{sec:qa-unit-quality-m8}), M9 das Lernen in jedem Baustein (Abschnitt @ref{sec:qa-learning-quality-m9}).

**CQR-302-Bilanzen des eingecheckten Snapshots vom 17. November 2026:**

Die Werte stammen aus `rules[id=CQR-302].metrics` in [curriculum-quality-status.json](repo:docs/qa-ci/status/curriculum-quality-status.json); Primärkarten werden ohne Sprachduplikate gezählt. Der Snapshot weist fünf Fächer auf M7 und fünf auf M6 aus. M7 ist maschinelle QS und keine menschliche Erprobung.

:::table{cols="X,1.0cm,1.4cm,1.4cm,1.4cm,1.4cm,1.4cm" longtable=true}
| Fach | Reife | Geprüfte Ziele | Ohne Memory | Mit Memory | Primärkarten | Memory-Ziele |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Mathematik | M7 | 807 | 767 | 40 | 64 | 6 |
| Physik | M7 | 485 | 357 | 128 | 146 | 5 |
| Chemie | M7 | 455 | 389 | 66 | 759 | 68 |
| Biologie | M7 | 397 | 387 | 10 | 27 | 3 |
| Informatik | M6 | 207 | 198 | 9 | 28 | 5 |
| Latein | M6 | 115 | 82 | 33 | 34 | 5 |
| Deutsch | M6 | 268 | 194 | 74 | 48 | 5 |
| Geschichte | M6 | 156 | 100 | 56 | 57 | 5 |
| Politik und Wirtschaft | M6 | 413 | 306 | 107 | 62 | 5 |
| Wirtschaftswissenschaften | M7 | 346 | 280 | 66 | 67 | 10 |
:::
