## Lernzielbuch und Evidenz-Review-Pipeline {#sec:sga-goal-book}

Das **Lernzielbuch** ist die lesbare Fassung eines Kurses. Lehrkräfte, Lernende und Eltern sehen ohne Anmeldung, was der Kurs enthält. Wer Lernziele begutachtet, arbeitet mit einer zweiten, strengeren Form derselben Ziele, dem **Prüfmodell**: ein Ziel je Seite mit seinem Evidenzprofil. Beide werden aus dem Curriculum erzeugt und haben keinen eigenen Inhalt. Die darauf aufbauende Unterrichts-Zeitplanung für Lehrkräfte ist in [Lernzielbuch-Zeitplanung](repo:docs/concept/skill-graph/teacher-goal-book-time-planning.en.md) beschrieben.

### Das Buch: ein Kurs zum Lesen {#sec:sga-gb-bookmodel}

- **Ein Buch je Kurs.** Das Register `app/src/utils/goalBookPublicationRegistry.ts` nennt die Bücher. Das Buch eines Schulfachs ist sein gemeinsamer Kurs ohne Bundesland, in der Reihenfolge des Leistungskurses, der alle Ziele der beiden anderen Kurse enthält. Ein Kurs außerhalb der Schule ist in seiner eigenen Landschaft geschnitten. Schnitt, Reihenfolge, Titel, Fragen, Ziele und Aufgaben kommen aus dem Kurs und stehen nirgends ein zweites Mal. Ziele, die nur einzelne Bundesländer verlangen und die zu keinem Baustein gehören, stehen gesammelt bei den Erweiterungen.
- **Jeder Baustein hat eine eigene Seite.** Sie zeigt seine Frage und seine Idee, was man vorher braucht, seine Ziele mit ihren Bildern, seine Abschlussaufgabe mit Punkten und Bestehensgrenze und die Bausteine, die darauf aufbauen. Eine Aufgabe steht nie mit ihrer Lösung im Buch, weil der Coach damit den Lösungsweg prüft. Ein Ziel mit einem Ideen-Comic verlinkt den Comic und sein Blatt zum Ausdrucken; das Buch zeigt kein Comicbild. Vorlesungen und Übungen anderer Anbieter sind mit ihren Abschnitten verlinkt, und das Buch nennt Anbieter und Lizenz.
- **Amtliche Lehrpläne.** Wer liest, wählt ein Bundesland und sieht, welche Bausteine dort im Lehrplan stehen. Jedes Ziel führt zu den Stellen der amtlichen Lehrpläne, die es verlangen; sie kommen aus den geprüften Quellenzuordnungen. Eine Stelle, die nur über ihr Thema zugeordnet ist, ist so gekennzeichnet. Klassen und Halbjahre ordnen den gemeinsamen Kurs nur zeitlich. Ein Land kann anders einteilen, und das Buch sagt das.
- **Sprachen.** Jedes Buch lässt sich auf Deutsch und auf Englisch lesen. Ein Schulfach hat eine deutsche Ausgabe, ein Kurs außerhalb der Schule eine in jeder Sprache. Eine Ausgabe hat eigene PDFs, und auf sie bezieht sich eine Rückmeldung.
- **Papier.** Jede Klasse, jedes Halbjahr oder jeder Teil eines Kurses ist ein PDF in A4. Es entsteht aus denselben Bestandteilen wie die Seite, mit Seitenzahlen im Inhalt, Lesezeichen und Auszeichnung für Vorleseprogramme.
- **Adressen.** `/lernzielbuch` ist das Regal mit allen Büchern. Eine Adresse nennt ein Buch und, wenn nötig, einen Teil, einen Baustein, die Wörter einer Suche und ein Bundesland. Die ID eines Ziels (`#goal-<uuid>`) öffnet die Seite seines Bausteins. Adressen früherer Ausgaben führen zum selben Ziel, auch aus einem PDF, das jemand gespeichert hat.
- **Rückmeldung.** Von jedem Ziel und jeder Aufgabe führt ein Weg zum Rückmeldeformular, mit der Ausgabe und den Prüfsummen des Textes, den die Person vor sich hatte.
- **Prüfungen.** `test:goal-books` vergleicht jedes Buch mit seinem Kurs: Jedes Ziel und jede Aufgabe steht genau einmal und unverändert darin, jede Formel lässt sich setzen, keine Lösung ist gedruckt. `check:goal-books` liest die fertigen Dateien, bevor eine Anwendung mit ihnen gebaut wird. Wie die Bücher gebaut und ausgeliefert werden, steht im [Runbook](repo:docs/deploy/goal-book-build-and-history-cleanup.md).

### Das Prüfmodell: ein Ziel je Seite {#sec:sga-gb-review-model}

- **Nur für Gutachten.** Ein deterministisches `BookModel` (`contracts/goal-book/v1/goal-book-model-1.1.schema.json`, Version 1.2 für Kurse mit deklarierten Einheiten) gibt jedem curricularen atomaren Ziel eine eigene Seite, mit vollständiger ID, seinem Ort, seinen Voraussetzungen, seinem Bild samt Prüfstand und seinem Evidenzprofil. Fachleute und KI-Gutachter beurteilen ein Ziel auf genau dieser Seite. `build:goal-book-model` baut das Modell aus einer Konfiguration in `app/scripts/config/goal-books/`, und `export:goal-book-review-bundle` packt es mit seinen gedruckten Seiten für eine Begutachtung. Beides gehört nicht zum öffentlichen Buch.
- **Evidenzprofile V2.** `title` und `description` für Lernende bleiben knapp. Woran man erkennt, dass jemand ein Ziel verstanden hat, steht in einem eigenen Profil, das an den Fingerprint des Ziels gebunden ist (`contracts/goal-evidence/v2/goal-evidence-profile.schema.json`), mit `expectations`, `coverageExpectations`, `variationAxes` und `applicationCaseBriefs`. V1 bleibt als Archivhistorie erhalten.
- **Fachreview für Prüfung und Anerkennung.** Das Evidenzprofil beschreibt, woran man das einzelne Ziel erkennen kann. Nach dem geltenden R2-Vertrag begründet eine Prüfung die Anerkennung eines Atoms nur, wenn dessen vollständige Anwendung zum Bestehen erforderlich ist. Der Vorschlag für die Fachrunde würde zusätzlich das repräsentative Gesamturteil über eine Einheitenfassung und deren Planungsfreigaben prüfen. Teilweise geprüfte und offengelassene Aspekte bleiben dabei sichtbar. [Einheitennachweis](repo:docs/concept/skill-graph/assessment-gated-completion.md)

### Multi-KI-Review-Schleife, Evidenzgates und moderierter Feedback-Transfer {#sec:sga-gb-review-feedback}

Die Qualitätssicherung verbindet eine schnelle blinde Multi-KI-Schleife mit strengen Verallgemeinerungsgates und einem langsamen, datensparsamen öffentlichen Feedbackkanal:

| Skala | Stufen & Bedeutung |
| --- | --- |
| **Evidenz (`E0`–`E5` + `NORMATIVE`)** | `E0` unbelegte Meinung $\to$ `E1` verankerte Beobachtung $\to$ `E2` reproduzierbares Minimal-Gegenbeispiel $\to$ `E3` unabhängige Multi-Modell-/Prompt-Triangulation $\to$ `E4` kontrollierte Feldevidenz $\to$ `E5` replizierte Kohortenevidenz. |
| **Geltungsumfang (`G0`–`G4`)** | `G0` Einzelfall $\to$ `G1` einzelnes Ziel $\to$ `G2` Zielarchetyp (erfordert $\ge$ `E3` über $\ge$ 2 Kapitel) $\to$ `G3` Fach/Stufe (geschichtete Stichprobe + Replikation) $\to$ `G4` globale Coach-/Mastery-Regel (Mathe + Physik + Feld-Canary). |
{cols="30%,70%"}

- **Zweistufige V2-Kampagne:** Kalibriert an 16 Mathematikzielen (`5`–`10`, `E`–`Q4`, Pilotziel `8dd9f210-2683-5902-acab-e3be22725232`) vor dem 792-Ziele-Lauf: (1) Atlas-V1 einfrieren, (2) blindes Codex-V1-Review (`keep` | `revise` | `split_review` | `block`), (3) deterministischer Check + einzelzielweise menschliche Entscheidung, (4) kontrollierte zweisprachige V2-Pflege + Folgelane-Prüfung, (5) blindes Zweitanbieter-V2-Review, (6) dissenzwahrende Synthese. Weder Modellmehrheit noch Ausbleiben von Kritik geben Änderungen automatisch frei.
- **Zweiphasiger `/lernziel-feedback`-Transfer:** In Produktion standardmäßig deaktiviert und durch `SKILLPILOT_GOAL_FEEDBACK_OPERATOR_TOKEN` geschützt; verarbeitet datensparsame V2-Umschläge ohne Lernenden-/SkillPilot-ID, Kontaktfeld oder Dateiupload. `POST /api/operations/goal-feedback/v1/export-batches` exportiert deterministische Batches samt serverseitigem Publikationssnapshot nach `tmp/goal-feedback/inbox/` (`trusted-context.jsonl` strikt getrennt von `untrusted-feedback.jsonl`); erst nach lokaler Byte-/Digest-Prüfung löscht ein idempotentes `DELETE .../{exportId}` mit `If-Match` die Live-Zeilen unter Erhalt einer inhaltsfreien Löschquittung.

```bash
npm --prefix app run quality:goal-evidence:check
npm --prefix app run build:goal-book-model -- \
  scripts/config/goal-books/de-gym-math-national-atlas.json
npm --prefix app run build:goal-books
npm --prefix app run check:goal-books
```
