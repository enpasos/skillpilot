## Allgemeines Zielsystem und schrittweise Migration {#sec:sga-goal-system}

Das langfristige Zielmodell von SkillPilot folgt zwei Leitprinzipien: **„So viel Semantik wie nötig, so wenig Ontologie wie möglich“** und **„Ziele sind stabil. Struktur ist kontextabhängig.“** Der formale mathematische Graphkern ist in [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md) spezifiziert; Projektionsregeln stehen in @ref{sec:sga-view-projection}, Laufzeit-Fallbacks in [Minimales Schema & Laufzeit-Fallback](repo:docs/dev/skill-graph-minimal-schema-runtime-fallback-and-math-pilot.md).

**Was der Lehrplan festlegt und wie wir unterrichten.** In jedem Fach gibt der Lehrplan vor, welche Themen zum Kurs gehören und wann sie vorgesehen sind. Beides gilt, soweit es einen zusammenhängenden Lernweg ermöglicht. Wie wir eine Idee entwickeln, welche Beispiele wir wählen und mit welchen Zwischenschritten wir sie verständlich machen, entscheiden wir didaktisch.

Zeigt eine konkrete Aufgabe eine Lücke, schließen wir sie. Ein Beispiel aus dem Geschichtsunterricht ist der Vergleich zweier Zeitungsberichte. Wer die unterschiedlichen Darstellungen eines Ereignisses erklären soll, muss erkennen können, an wen sich die Texte richten. Fehlt dieser Schritt, üben wir ihn vor dem Vergleich, auch wenn der Lehrplan ihn erst später oder gar nicht einzeln nennt. Dafür müssen wir keine ganze spätere Einheit vorziehen.

### Vier semantische Schichten plus Projektions- und Kartensichten {#sec:sga-gs-layers}

Eine Frage wie „Wann kehrt der Ball seine Bewegungsrichtung um?“ verbindet mehrere Lernziele. Für den [Entwurf des Lernwegs](repo:docs/concept/skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-foundation) unterscheiden wir die fachlichen Voraussetzungen, die Gliederung in Einheiten, den Lernplatz im Kurs und die Kompetenzen, die in verschiedenen Themen wiederkehren. Die persönliche Sicht führt sie zusammen.

| Schicht | JSON- / Artefaktträger | Rolle und Invarianten |
| --- | --- | --- |
| **Zielschicht** | `goals[]`, `contains`, `requires` | Stabile IDs verbinden die Verwendungen desselben Ziels. Cluster gliedern. Atomare Ziele tragen Lernergebnisse und fachliche Voraussetzungen. |
| **Einheiten und Programme** | Abschnitte einer Sicht, Katalogknoten, bisher auch `programUnits[]` | Ein [Baustein](repo:docs/concept/skill-graph/learning-units.md#sec-building-blocks) vermittelt eine Idee, Ordner und Kurs fassen Bausteine zusammen. Planeinheiten ordnen nach Stufen und Zeitabschnitten. Für eine Anerkennung zählen die eigenen Prüfungen und ihre geprüfte Deckung. |
| **Verortungsschicht (Placement Layer)** | Landesplan-Zuordnungen (*geführt in* vs. *steht in*) sowie `goalPlacements[]` (`goalId`, `unitId`, `relation`, `context`) | Trennt belegte amtliche Quellenzuordnung (*geführt in*) von didaktischem Lernplatz (*steht in*, inkl. begründeter früherer Vorarbeit und abgeleitetem frühestem Bedarf im geschlossenen Umfang $L$); `goalPlacements` hängt Ziele (`primary`, `secondary`, `assessed`) in Programmcontainer ein und führt unter Vertrag 1.2 vorläufig `own`. |
| **Kompetenzachsenschicht** | `competencyCatalog[]` (`id`, `label`, `dimension`), `competencyRefs[]` | Orthogonale Kompetenztaxonomien (z. B. Prozesskompetenzen `K1`–`K6`); keine primären Inhaltseltern, sofern nicht eigenständig prüfbar. |
| **Projektions- und Kartenschicht** | Gemeinsame Landespläne, `*.view.json` (`structure`, `canonicalSubtree`, `goalEntry`) | Speist ohne Duplizierung von Zielinhalten sowohl den **Lernzielbaum** (alle Cluster, Einheiten und Ziele) als auch die **Lernkarte** (nur Einheiten und atomare Ziele durch Kontraktion gewöhnlicher Cluster entlang `contains`, Fächer als Filter). |
{cols="22%,32%,46%"}

Drei Unterscheidungen helfen, die Struktur einfach zu halten.

- **Dasselbe Können an mehreren Stellen.** Die gleiche Leistung kann in G8 und G9 zu unterschiedlichen Zeiten gefragt sein. Stimmen Anspruch und Nachweis überein, genügt ein Ziel mit unterschiedlichen Lernplätzen. Ähnliche Titel allein rechtfertigen weder das Zusammenlegen zweier Ziele noch das Übertragen eines Ergebnisses. Bei einer Neuordnung bleiben bisherige Ergebnisse ihrer ursprünglichen Zielidentität zugeordnet.
- **Eine Kompetenz oder ein eigenes Lernziel?** „Argumentieren“ gehört als Prozesskompetenz zu vielen Aufgaben. Ob die Begründung trägt, zeigt ein konkreter Schritt im Bewertungsraster. Die Einsetzprobe kann ein eigenes Lernziel sein, wenn die Person selbstständig prüfen und erklären soll, ob ein Ergebnis die Ausgangsgleichung erfüllt. So bleiben die Kompetenzfamilien `K1`–`K6` als Merkmale quer zu den Fachinhalten nutzbar. Sie begründen [keinen Pfeil zwischen Bausteinen](repo:docs/concept/skill-graph/learning-units.md#sec-block-dependencies).
- **Ein Kurs oder ein neues Ziel?** Land, Schulform, Stufe, Dauer und Kursprofil grenzen die [persönliche Auswahl](repo:docs/concept/levels-of-personalization.md) über Landesplan, Lernplätze, Sichten und `applicability` ein. Jahrgänge und Halbjahre gehören zum Plan. Das ältere Feld `phase` dient der Anzeige und kann allenfalls eine vorläufige Zuordnung als `canonicalDefault` begründen. Für die amtliche Zuordnung braucht es eine Quelle.

### Rekursive Lerneinheiten und schrittweise Migration {#sec:sga-gs-migration}

[Lerneinheiten](repo:docs/concept/skill-graph/learning-units.md) und [Zeitplanung](repo:docs/concept/skill-graph/planning-and-budget.en.md) greifen auf dieselben kanonischen Ziele zurück. Für den Entwurf gelten vier Grundsätze.

1. Im aufgelösten Kurs gehört jedes atomare Erwerbsziel unmittelbar zu genau einer Einheit. Ihre Elterneinheit bündelt die Ziele ihrer Kinder. Ein ausdrücklich erreichtes Einzelziel behält seine kanonische Identität auch in anderen Einheiten und Fächern.
2. Ein Cluster gliedert. Für jede Einheit gelten die [Ordnungsregeln E1–E4](repo:docs/concept/skill-graph/learning-unit-progression.md). Nur eine Einheit mit eigenen Prüfungen und vollständigen, gültigen `coverageReviews` kann eigene Ziele nach den [Regeln R1–R5](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough) anerkennen.
3. `after` ordnet ganze Geschwistereinheiten auf der Lernkarte und im Modus [Einheit für Einheit](repo:docs/concept/skill-graph/learning-unit-progression.md#sec-unit-by-unit). Die fachlichen Voraussetzungen, die Frontier und der Lernstand bleiben gleich. Im Zielmodell sind Prüfungen Endpunkte. Keine `requires`-Kante zeigt auf sie.
4. Eine bestandene Syntheseprüfung lässt die Pflichtprüfungen und Kartenabrufe der Kinder offen, solange deren eigener Nachweis fehlt. Ein Baustein soll in jedem der 16 Länder ungeteilt in eine Planeinheit passen.

> [!NOTE]
> **Stand der Umsetzung.** Die drei deklarierten Facheinheiten des Paketvertrags 1.2 in Mathematik und Physik haben eigene Ziele und Prüfungen. Die [Grundlage für Stufenpläne](repo:contracts/curriculum-package/v1.3/README.md) beschreibt die Platzierung nach Land und Bildungsgang. Welche Aufgaben ein Kurs anbietet und welche Arbeit im persönlichen Umfang noch erforderlich ist, bestimmen die Projektions- und Abschlussregeln. Entfällt eine Arbeit, ergibt das allein keinen neuen Einzelbeleg.
