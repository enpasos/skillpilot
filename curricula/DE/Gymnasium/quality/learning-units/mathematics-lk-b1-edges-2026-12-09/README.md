# LK B1 „Die Hängebrücke“: die beiden Kanten zurück

Stand: 9. Dezember 2026. Gemessen auf der Basis `ec6930942c` (`main` mit Fall 9, #442); danach ist der Zweig
`fix/mathe-lk-b1-kanten` auf `3afb98816b` umgesetzt (`main` mit den Physik-Aufgabenkanten #444). Grundlage ist die
Analyse `tmp/r7-handover/analyse.md` (außerhalb des Repositorys). Die Entscheidung hat der Koordinator (Claude) am
9. Dezember 2026 getroffen, nicht der Product Owner. Die Zahlen gelten für beide Basen; wo #444 eine Zahl ändert,
steht es bei der Tabelle. Danach ist `main` mit KK3 a (#450, `814173870d`) eingemischt; was sich dadurch ändert, steht
im Abschnitt „Läufe“.

## Änderung im Katalog

Im Mathematikkatalog `DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json` ändert sich nur die Leistungskursaufgabe LK B1
`68a262fc` („B1 (Analysis – "Die Hängebrücke", 30 BE) (LK)“), und nur in zwei Feldern:

| Feld | Vorher (MA mit R7) | Nachher |
|---|---|---|
| `requires` | `71cec9fb` | `164921f6`, `e9114fc2` |
| `examData.coveredGoalIds` | `[]` | `164921f6`, `e9114fc2`, `c65ecabf`, `e7350739`, `e9ad45b9` |

- `164921f6` „Kettenlinien als Funktionsmodelle untersuchen (LK)“, nur `LK`; `e9114fc2` „Flächen mit Integralen
  berechnen“, `GK` und `LK`; `c65ecabf` „Funktionswerte berechnen“; `e7350739` „Parameteruntersuchungen mit
  Exponentialfunktionen (LK)“; `e9ad45b9` „Verknüpfungen von Exponential- und ganzrationalen Funktionen untersuchen“.
- Beide Felder sind bytegleich mit der Fassung vor R7 (`9faeba0c13^`), die Codex in MA geprüft hatte.
- Mathematik hat 1.617 statt 1.616 `requires`-Relationen, die Wurzel „Gymnasium (DE)“ 11.562 statt 11.561 (auf
  `ec6930942c` 11.577 statt 11.576; #444 nimmt 15 Physikkanten heraus; nach dem Merge mit #450 11.563 statt 11.562).
- Von den 27 hessischen Abituraufgaben verlangen jetzt 11 zusammen 16 fachliche Kanten (vorher 10 und 14). 16 behalten
  nur die Eröffnung `71cec9fb`: neun nach R5, sieben nach R7. Die Anrechnungen steigen von 21 auf 26.
- Ein Bestehen von LK B1 erlässt wieder 51 atomare Ziele (die Hülle hat 52 Ziele; die Eröffnung zählt nicht).

Kataloghash (roh) `cb1ad7dc…` → `668e4a70f7acd3c288266b293c1b4d35cabd6180a1d87f200423704811929a1c`; ohne die
Lerneinheiten `0ed1a2d9…` → `794cefc77f189fc0b106a975591d8e0b4e9108d8b3dde3b3d198869f1e458a0b` (volle Werte in
`mathematik-katalogaenderung.actual.json`).

## Warum

R7 (README von MA, `../mathematics-he-abitur-prerequisites-2026-12-07/README.md`) hielt LK B1 seit dem 8. Dezember
2026 zurück. Der Grund war die Kettenregel `ae5010cc` „Kettenregel beim Ableiten anwenden (LK)“: Die Musterlösung
benutze sie, und sie liege in sechs Leistungskursansichten (bundesweit, Bremen, Hamburg) erst nach dem Platz, auf den
die beiden Kanten die Aufgabe setzen.

Diese Zuordnung trägt nicht. Die Musterlösung leitet nur $e^{\pm 0{,}02x}$ (Teil 3) und $e^{\pm ax}$ (Teil 5) ab. Das
ist der Fall $a\cdot e^{kx+c}+b$ von `d0a9e407` „Produkt- und Kettenregel bei Exponentialverknüpfungen anwenden“
(Einführungsphase, GK und LK). Die allgemeine Kettenregel des Leistungskurses braucht die Aufgabe nicht. `d0a9e407`
liegt in allen 14 Leistungskursansichten vor dem Platz der Aufgabe (Abschnitt „Platz“).

- **R1:** `164921f6` prüft die Aufgabe vollständig (Höhen und Minimum im Kontext in Teil 1, Wirkung der Parameter in
  Teil 5), `e9114fc2` ebenso (Fläche zwischen zwei Graphen und den Pylonen $x=\pm 100$ in Teil 4).
- **R4:** azyklisch, transitiv minimal (`71cec9fb` liegt in beiden Hüllen, keine der beiden Kanten in der Hülle der
  anderen) und kurszulässig (LK-Aufgabe; `164921f6` LK, `e9114fc2` GK und LK). `validate:graph` und
  `check:transitive-minimality` sind grün.
- **R6:** Die fünf Anrechnungen sind die beiden Kanten und die drei Ziele ihrer Hülle, die die Aufgabe ausdrücklich und
  vollständig prüft, wie in der von Codex geprüften Fassung vor R7: `c65ecabf` „Funktionswerte berechnen“ in Teil 1
  und 2, `e9ad45b9` „Verknüpfungen von Exponential- und ganzrationalen Funktionen untersuchen“ in Teil 2 und
  `e7350739` „Parameteruntersuchungen mit Exponentialfunktionen (LK)“ in Teil 5.
- **R7:** gilt jetzt (Abschnitt „Platz“).

Nicht geändert: Aufgabentext, Musterlösung, Bewertungsschritte, Aufgabenbank, andere Ziele und Kanten. LK A1, A3, A5
und C1 bleiben nach R7 zurückgehalten (Analyse, Abschnitt 2).

## Platz

Gemessen mit `work/probe-b1.mts` (außerhalb des Repositorys, `tmp/r7-handover/b1/`), dem Baum der Lernenden mit der
Einheitenregel der Aufgaben in allen 14 Leistungskursansichten, die LK B1 führen, ohne Landfilter. Benötigt sind
`164921f6`, `e9114fc2`, `e7350739`, `e9ad45b9`, `c65ecabf`, `1511b39a`, `6aed5be9`, `d0a9e407` und `23589682`.

| Ansichten | Platz von LK B1 | vor benötigtem Inhalt |
|---|---|---|
| 4 hessische (`de-he-gym-math-lk`, `-g8`, `-g9`, `de-he-gym-sekii-math-lk`) | schließt „Sekundarstufe II“ ab, bleibt in „Prüfungsvorschläge“ (wie LK B2) | nein |
| 10 andere (Brandenburg, Berlin, Bremen, Hamburg, bundesweit, je zwei) | wandert ans Ende von „Integralrechnung und Differenzialgleichungen“ | nein |

LK B1 liegt also in 0 von 14 Ansichten vor benötigtem Inhalt; die anderen sieben R7-Aufgaben bleiben in allen ihren
Ansichten in „Prüfungsvorschläge“.

Die Geltung von LK B1 nennt Bremen nicht (`applicability.jurisdiction` ohne `DE-HB`). Die Lernenden in Bremen und
`validate:learning-units` sehen die Aufgabe deshalb nicht; in der Lesart der Lernenden führen 12 Ansichten die Aufgabe.
Die Analyse sprach von zehn wandernden Plätzen, gemessen ohne Landfilter; mit ihm sind es acht.

### Einheiten nach Regel und Befunde

`validate:learning-units`, Basis gegen diesen Stand, auf `main` nach #444 (#444 lässt eine Physikaufgabe wandern,
statt abzuschließen; auf `ec6930942c` waren es 256 Einheiten mit eigener Aufgabe, 200 abschließende und 809 → 810
wandernde Aufgaben):

| Größe | Basis | jetzt |
|---|---:|---:|
| Kataloge: Einheiten | 934 | 934 |
| davon mit eigener Aufgabe | 257 | 257 |
| Aufgaben insgesamt | 1.059 | 1.059 |
| bleiben | 32 | 32 |
| schließen die Einheit darüber ab | 199 | 199 |
| wandern | 810 | 811 |
| bleiben ohne geprüftes Ziel | 18 | 17 |
| nicht gezeigte Abschnitte / geleerte Cluster | 75 / 22 | 75 / 22 |
| zweite Plätze (niedrigster / erster) | 185 / 106 | 185 / 106 |
| Mathematikkatalog: wandern / ohne geprüftes Ziel | 168 / 17 | 169 / 16 |
| Mathematikkatalog: Befunde Stufe 2 | 157 | 156 |
| Mathematiksichten: schließen ab / wandern / ohne geprüftes Ziel | 667 / 4.832 / 1.616 | 671 / 4.840 / 1.604 |
| Mathematiksichten: Befunde Stufe 2 / Stufe 3 | 37.902 / 58.180 | 37.890 / 58.180 |

Im Katalog nach Regel wandert LK B1 in den Cluster „Integralrechnung und Differenzialgleichungen“ `c8951a07`, der
schon eine eigene Aufgabe hatte. In den Sichten ändern sich 24 Konfigurationen: die zwölf Leistungskurssichten mit
LK B1 und ihre zwölf zusammengeführten GK+LK-Paare. In den acht hessischen schließt die Aufgabe ab, in den sechzehn
anderen wandert sie; in jeder fällt ein Befund der Stufe 2 weg. Kein Befund der Stufe 1.

### Dashboard Phase 2

Zeile „placed“ der Mathematik, gemessen mit `scripts/progress_dashboard.py` auf `ec6930942c` und `f79603e53a`:

| Ansicht | Basis | jetzt |
|---|---:|---:|
| DE-HE, alle Stufen | 155/163 | 156/163 |
| DE-HE, Sek II | 82/90 | 83/90 |
| DE, alle Stufen | 143/167 | 144/167 |
| DE-BB, alle Stufen | 133/158 | 134/158 |
| DE-BE, alle Stufen | 127/154 | 128/154 |
| DE-HH, alle Stufen | 124/151 | 125/151 |
| DE-HB, alle Stufen | 105/118 | 105/118 |

Alle anderen Länder und Zeilen bleiben gleich, ebenso `incourse`.

## Rollen, Pflicht und gespeicherte Pläne

- **Rollen:** Keine Rolle ändert sich in den 100 Mathematikansichten, mit und ohne Kursregel (gemessen mit
  `tmp/ma-handover/work/role_count.py` gegen `origin/main` `ec6930942c`).
- **Eigene Bestehenspflicht:** Im Leistungskurs deckten die Prüfungen schon alle 519 regulären Ziele ab; sie bleibt
  0. Der Grundkurs (156) ist nicht berührt, weil LK B1 nur zum Leistungskurs gehört.
- **Gespeicherte Pläne:** In Hessen bleibt LK B1 in „Prüfungsvorschläge“, also ändert sich keine Abschnittsauswahl.
  Ein Plan, der LK B1 vor `164921f6` oder `e9114fc2` hat, bleibt beim Lesen gültig; die Reihenfolge wird beim
  Speichern geprüft (Entscheidung vom 7. Dezember 2026). Die Frontier bietet LK B1 erst nach beiden Kanten an, vorher
  schon nach der Eröffnung. In den acht anderen Ansichten nimmt eine neue Auswahl von „Integralrechnung und
  Differenzialgleichungen“ die Aufgabe mit.
- **V9:** LK B1 hat seinen aktiven Übernahmebeleg schon mit MA verloren. Das Register bleibt unverändert, eine neue
  V9-Prüfung entsteht nicht. Die Aufgabe ist `practiceAssessment` und steht in keiner Konfiguration des
  Tiefen-QA-Rollouts.

## Gebundene Stellen

- **Semantik-Ledger** `curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json`: Fingerabdruck
  von `68a262fc` zurück auf den Wert vor R7 (`sha256:5456663b…`), Zählungen unverändert.
- **Generator der Stufenansichten** `app/scripts/generateMathDurationCompositionViews.ts`: ein weiterer
  Rückspielschritt vor Fall 9, der `mathematik-katalogaenderung.actual.json` dieses Ordners liest und auf den Beleg
  von Fall 9 verkettet. Der Beleg von MA und der von Fall 9 bleiben unverändert.
  `check:math-duration-composition-views` ist grün; keine Ansicht ändert sich.
- **Test** `app/scripts/testTaskUnitPlacement.ts`, Abschnitt 4c: Zeile LK B1 mit den beiden Kanten und fünf
  Anrechnungen, R7-Liste im Kommentar mit sieben Aufgaben.
- **K4-Pfeilbeleg** `k4-current-offer.successor.actual.json`: neu erzeugt auf dem Merge mit `main` nach #450
  (KK3 a); gegenüber dessen Beleg (`../physics-course-boundary-kk3a-2026-12-09/`) ändert sich nur der Hash des
  Mathematikkatalogs. Zeiger in `scripts/config/physics-arrow-current-receipts.json`: Konsumenten auf KK3 a (der
  Konsumentenbeleg bleibt gültig), K4 auf diesen Ordner.
- **Quellbegründungs-Abdeckung** `docs/qa-ci/status/goal-source-rationale-coverage.*`: neu erzeugt, 1.617
  `requires`-Relationen. Die Quellbegründungen selbst ändern sich nicht (kein Text geändert).
- **Qualitätsstatus** `docs/qa-ci/status/curriculum-quality-status.*`: siehe „Läufe“.
- **Mathematik-Paket v1.3:** siehe nächster Abschnitt.
- **Nicht berührt:** Ansichten (bytegleich), hessische Physikansichten, Sek-I-Auszüge, Fixtures unter
  `contracts/composition-view/v1.4/examples/`, `ai-transparency-inventory.json`, die Zahl der Ziele.

## Mathematik-Paket v1.3

Neuer Inhaltsdigest `sha256:30e6e86bc29b15ebd820785d9acefec78f8e654781fa353183ca1e26a36684df` (Fall 9:
`sha256:fa14fb17…`). Das Umverteilungs-Ledger
`curricula/DE/Gymnasium/quality/package-redistribution/de-gymnasium-mathematik-v1.3-lk-b1-20261209.review.json` ist
neu erzeugt, mit dem Ledger von Fall 9 als Vorgänger. Gegenüber ihm ändern sich nur `contentDigest` und
`sourceReleaseModel.buildInputsSha256`. Das Ledger von Fall 9 ist jetzt als Vorgänger gesperrt.

Der Digest ist nachgezogen in `scripts/run_curriculum_release_model_conformance.sh` und
`ProvisionedCurriculumPackageConformanceTest`; den Pfad des Ledgers nennen außerdem
`app/scripts/buildFullStandaloneCurriculumPackage.ts` und
`scripts/generate_curriculum_package_redistribution_review.py`. Die Quellprüfung der Veröffentlichung
(`--publication-candidate-v13 --check`) bleibt ohne neuen Kandidaten grün, weil sich kein Text ändert.

## Läufe

Alle Läufe auf dem Zweig nach der Umsetzung auf `3afb98816b` (`main` mit #444), im schlanken Arbeitsbaum.

- **Schnellprüfungen:** `testTaskUnitPlacement.ts`, `validate:graph`, `check:transitive-minimality`,
  `check:goal-source-rationale-coverage`, `check:math-duration-composition-views` (alle drei Ansichtserzeuger,
  keine Ansicht ändert sich) und `validate:learning-units` grün.
- **Qualitätsstatus:** Der eingecheckte Status entstand zuerst als Differenz zweier Statusläufe im schlanken
  Arbeitsbaum, übertragen auf den Status von `main` nach #444 (Commit `7f9a5bde53`). Der ganze Schritt „Verify committed curriculum quality status“ ist grün:
  `quality:curriculum-status` erzeugt den eingecheckten Stand bytegleich, `check:curriculum-maturity-floors` gegen
  `origin/main` besteht, keine unverfolgte Statusdatei. Keine Reifestufe und kein Pin ändert sich; die Mathematik
  bleibt M7.
- **Paketkonformität:** `scripts/run_curriculum_release_model_conformance.sh` besteht mit dem Digest
  `sha256:30e6e86b…`.
- **Backend:** 15 Klassen mit 870 Tests, ohne Fehler: `ProvisionedCurriculumPackageConformanceTest`,
  `TaskUnitPlacementTest`, `TaskUnitPlacementCatalogTest`, `TaskUnitPlacementFixtureTest`, `CatalogUnitsByRuleTest`,
  `ClaudeV1TaskUnitPlacementIntegrationTest`, `ClaudeV1CatalogUnitWalkthroughIntegrationTest`,
  `ClaudeV1CatalogUnitReviewFindingsIntegrationTest`, `ClaudeV1ChildUnitNavigationIntegrationTest`,
  `InlineExamImageProjectionTest`, `OpenAiDeCoachConnectionServiceTest`,
  `HessianMathUpperStagePlanReplayIntegrationTest` (640), `LearnerControllerIntegrationTest`,
  `CourseTaskScopeIntegrationTest`, `RegularTargetCreditIntegrationTest`.
- **Curriculum-Schritte der CI:** 110 von 115 gelaufen, 105 grün. Rot sind nur Umgebungsfehler des schlanken
  Arbeitsbaums: `check:docs-links` (Ziele außerhalb des Arbeitsbaums), `check:goal-visualization-assets`,
  `check:goal-source-rationales:build-artifact` und `check_ai_transparency_inventory.mjs` (keine gebaute Anwendung
  unter `backend/src/main/resources/static`) sowie die Selbstprüfung von `run_package_consumer_smoke.py` (kein
  `bwrap`). Nicht gelaufen: der volle Status (ersetzt durch den Verify-Schritt), `prepare:runtime-assets`,
  `build:application`, `pip install` und die Konformität (getrennt gelaufen, oben).
- **Dokumentation:** `check:generated-doc-notices`, `check:generated-status-registry`, `check:docs-indexes` und
  `check:terminology` grün.

### Nach dem Merge mit `main` (#450)

`main` mit KK3 a (#450, `814173870d`) und den OpenAI-Portalfällen (#449) ist mit einem Merge-Commit eingemischt.
Konflikte gab es nur in erzeugten Dateien, im K4-Zeiger und in der Management Summary. Alle Läufe im schlanken
Arbeitsbaum:

- **Neu erzeugt:** der K4-Beleg (gegenüber dem von KK3 a ändert sich nur der Hash des Mathematikkatalogs; der
  Konsumentenbeleg von KK3 a bleibt aktuell) und der Qualitätsstatus (nur Mathematik 1.616 → 1.617 und die Wurzel
  11.562 → 11.563). Kein Kartenbericht, keine Reifestufe und kein Pin ändert sich.
- **Einheiten nach Regel:** 934 Einheiten, 1.060 Aufgaben, 32 bleiben, 199 schließen ab, 812 wandern, 17 ohne
  geprüftes Ziel. KK3 a bringt die wandernde Physik-Leistungskursaufgabe `28c24066`, LK B1 wie oben eine wandernde
  Mathematikaufgabe mehr.
- **Prüfungen:** `testTaskUnitPlacement.ts`, `validate:graph`, `check:transitive-minimality`,
  `check:goal-source-rationale-coverage`, `validate:composition-views` (0 Fehler, 2576 Hinweise),
  `validate:learning-units`, `check:math-duration-composition-views`, `validate_schemas.py` und
  `quality:curriculum-status:check` grün; der ganze Schritt „Verify committed curriculum quality status“ ist grün.
- **Paketkonformität:** besteht, der Digest bleibt `sha256:30e6e86b…`; kein Pin ändert sich.
- **Backend:** dieselben 15 Klassen mit 870 Tests grün.
- **Curriculum-Schritte der CI:** 54 ausgewählte Schritte, die Mathematik, Physik, Einheiten, Karten oder Pakete
  lesen, grün. `check:docs-links` meldet dieselben 42 Ziele außerhalb des Arbeitsbaums wie vor dem Merge; die vier
  übrigen Dokumentationsprüfungen sind grün.

## Offene Punkte

- **LK A3 und LK C1** liegen nur in Hessen ein Kind zu früh; ein eigener Platz für die Prüfungsvorschläge
  (Abiturerlass §19) ist ein eigenes Inhaltspaket (README von MA, „Offen“).
- **LK A1 und LK A5** bleiben auch dann zurückgehalten.
- **Regressionstest für den Platz:** Abschnitt 4c von `testTaskUnitPlacement.ts` sichert die Kanten und Anrechnungen,
  nicht den Platz in den 14 Leistungskursansichten. Ein dauerhafter Test dafür fehlt (Hinweis der unabhängigen
  Prüfung).
- **Musterlösung Teil 1:** Die Symmetrie allein beweist das Minimum nicht; die Monotonie für positives $x$ fehlt in der
  Begründung. Der Mangel bestand schon vor R7 und ist nicht Teil dieses Pakets.
- **`e9ad45b9`** hat keinen Weg zur e-Funktion `628928a6` und nicht zu `d0a9e407`; ein Bestehen von LK B1 rechnet
  diese Regeln deshalb nicht an. Ob `e9ad45b9` eine Kante auf `d0a9e407` braucht, ist eine Graphfrage für Phase 3.

## Dateien

| Datei | SHA-256 | Inhalt |
|---|---|---|
| `mathematik-katalogaenderung.actual.json` | `cdfa2d46a90d9bfcaf1b98180a89dd622e56ef532060c561154fcca1fc56d1af` | Änderung von LK B1 gegenüber `ec6930942c`, vorher und nachher, mit den Kataloghashes |
| `k4-current-offer.successor.actual.json` | `bea206ca372d173abcb045a84593336627bb1649f2e35e3b1ccf466c8b1ba658` | aktueller K4-Pfeilbeleg |

Läufe und Protokolle stehen außerhalb des Repositorys unter `tmp/r7-handover/b1/ci/`. Die Übergabe steht in
`tmp/r7-handover/uebergabe-b1.md`.
