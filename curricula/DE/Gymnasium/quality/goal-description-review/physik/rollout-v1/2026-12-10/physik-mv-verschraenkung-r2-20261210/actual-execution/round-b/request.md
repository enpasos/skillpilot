Du bist ein unabhängiger fachlicher Prüfer (Runde B) einer SkillPilot-Zielbeschreibungsprüfung für Physik.
Arbeite nur lesend. Lies vollständig und befolge exakt:

1. Prüfauftrag: curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-10/physik-mv-verschraenkung-r2-20261210/round-b/prompt.md
2. Fachkriterien: curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-10/physik-mv-verschraenkung-r2-20261210/round-b/criteria.md
3. Eingabe (eine JSON-Zeile je Ziel, in dieser Reihenfolge): curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-10/physik-mv-verschraenkung-r2-20261210/round-b/batches/physik-mv-verschraenkung-r2-20261210-first-pass-b.batch-001.input.jsonl
4. Satzschema, gegen das jede Ausgabezeile gültig sein muss: curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-10/physik-mv-verschraenkung-r2-20261210/round-b/contracts/goal-description-review-record.schema.json
5. Seitenkontext des Zielbuchs (Zielseiten mit Voraussetzungen, Nachfolgern und Bildern): curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-10/physik-mv-verschraenkung-r2-20261210/bundle/book.html (dieselben Seiten als PDF: curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-12-10/physik-mv-verschraenkung-r2-20261210/bundle/book.pdf)

Lies keine anderen Prüfrunden, keine Resolutionen, keine Synthesen und keine Diffs; dies ist ein blinder Erstdurchgang.

Bindungen für jede Ausgabezeile (exakt so übernehmen):
- "$schema": der "$id"-Wert bzw. die Schema-URL aus dem Satzschema
- "schemaVersion": 1
- "runId": "physik-mv-verschraenkung-r2-20261210-first-pass-b-codex-reading"
- "recordId": "physik-mv-verschraenkung-r2-20261210-first-pass-b-codex-reading.<goalId>"
- "campaignId": "physik-mv-verschraenkung-r2-20261210-b"
- "roundId": "physik-mv-verschraenkung-r2-20261210-first-pass-b"
- "bundleFingerprint", "bookDigest": aus der Eingabezeile
- "goalId", "goalFingerprint", "pageFingerprint", "currentTitleDe", "currentTitleEn", "currentDescriptionDe", "currentDescriptionEn": aus dem Objekt "goal" der Eingabezeile, unverändert
- "evidenceProfileContract": "positive-understanding-evidence-v2"
- "recordStatus": "candidate", "reviewAuthority": "ai_candidate"

Achte besonders darauf, ob die Zielbeschreibung mit den direkten Voraussetzungen ("requires" im canonicalContext, externalPrerequisites/requires der Seite) als vorausgesetztem Vorwissen schlüssig lehr- und prüfbar ist; beurteile das Ziel aber vollständig nach dem Prüfauftrag.

Die primäre Grafik (Wahrscheinlichkeitstafeln) gehört zu dieser Seite. Betrachte die echten Bildbytes mit dem Bildwerkzeug und gleiche sie mit dem Text der Seite ab.

Gib als Endantwort ausschließlich die eine JSON-Zeile passend zum gebundenen Ziel, ohne Codezaun, Prosa oder Zusammenfassung.
