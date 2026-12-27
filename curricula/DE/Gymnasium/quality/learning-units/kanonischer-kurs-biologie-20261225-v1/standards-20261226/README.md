# Biologie · Lücken zu den Bildungsstandards und Themen der Länder

Der Vergleich mit den Bildungsstandards von 2020 (Abitur) und 2024 (Mittlerer Schulabschluss) und mit den Lehrplänen der Länder hat gezeigt, was der gemeinsame Kurs noch nicht lehrte. 40 neue Lernziele in 16 Bausteinen schließen diese Lücken. Sieben vorhandene Lernziele haben eine neue Voraussetzung oder eine neue Einordnung bekommen. Was ein Dokument verlangt und welches Lernziel es trägt, steht in der [Anforderungsliste](https://github.com/enpasos/skillpilot/blob/main/scripts/config/canonical-course-biologie.requirements.json).

## Was neu ist

| Klasse | Baustein | Lernziele |
| --- | --- | --- |
| 6 | Arten vor der Haustür | Wirbellose Tiere am Körperbau unterscheiden · Heimische Tierarten an Merkmalen erkennen · Funde in einer digitalen Merkmalstabelle ordnen |
| 6 | Botschaften unter Tieren | Tiere schonend beobachten und versorgen · Signale zwischen Tieren deuten |
| 6 | Körper, Geschlecht und Verliebtsein | Geschlechtsorgane und ihre Aufgaben beschreiben · Körpergeschlecht und Geschlechtsidentität unterscheiden · Sexuelle Orientierung und Geschlechtsidentität trennen |
| 6 | Was steckt wirklich im Lebensmittel? | Zu einer biologischen Frage recherchieren · Nährstoffe mit Nachweisen und Kontrollen belegen |
| 7 | Sicher im Fachraum und draußen | Gefahren beim Untersuchen erkennen und vermeiden |
| 7 | Wasser und Mineralstoffe auf dem Weg ins Blatt | Den Weg des Wassers durch die Pflanze erklären · Die Bedeutung von Mineralstoffen für Pflanzen erklären |
| 7 | Das verborgene Leben der Pilze | Bau und Vermehrung von Pilzen beschreiben · Pilzzellen von Pflanzen- und Tierzellen unterscheiden · Die Ernährung der Pilze erklären |
| 8 | Vom Reiz zur schnellen Reaktion | Reize, Sinne und Wahrnehmungsschwellen untersuchen · Einen Reflexbogen erklären |
| 8 | Was verraten die Zählungen im Wald? | Eine Hypothese über einen Zusammenhang formulieren · Eine Messreihe digital erfassen · Beobachtungsdaten digital auswerten · Eine Modellvorhersage an Daten prüfen |
| 8 | Vom Messblatt zum Kurzvortrag | Daten für ein Publikum darstellen · Ein Untersuchungsergebnis präsentieren · Ein Fachgespräch führen · Die eigene Medienwahl überprüfen |
| 8 | Mehrere Wege durch das Nahrungsnetz | Trophiestufen im Nahrungsnetz bestimmen · Energieverluste zwischen Trophiestufen erklären |
| 9 | Wenn der Frühling früher kommt | Den verstärkten Treibhauseffekt erklären · Folgen des Klimawandels für Lebewesen prüfen |
| 9 | Verschiedene Urteile über denselben Eingriff | Werte hinter Forderungen erkennen · Handlungsmöglichkeiten nach eigenen Kriterien vergleichen · Eine Entscheidung durch Abwägen begründen · Den Weg zum eigenen Urteil überprüfen |
| 9 | Stress und Erholung | Die Stressreaktion des Körpers erklären · Dauerbelastung und Erholung beurteilen |
| 10 | Wenn aus einer Art zwei werden | Die Entstehung neuer Arten erklären |
| 10 | Leben in der Erdgeschichte | Fossilien zeitlich einordnen · Verwandtschaft in einem Stammbaum ablesen · Den Landgang der Wirbeltiere rekonstruieren |

„Missbrauch der Evolutionstheorie“ gehört jetzt zum Grundkurs, weil die Standards das auf grundlegendem Niveau verlangen.

Acht weitere Themen verlangen nur einzelne Länderzeilen. Sie bekommen vorerst keinen eigenen Baustein: Bau und Keimung von Samen, pflanzliche Gewebe, Belastung im Sport, Vesikeltransport, Feinbau des Muskels, weitere Hormonsysteme, konvergente Entwicklung und Chemosynthese.

## Neue Voraussetzungen und ihr Grund

Einige Ordner endeten mit einem Baustein, der die übrigen nicht brauchte. Wo Lernende das andere Wissen wirklich benötigen, steht es jetzt als Voraussetzung am Lernziel.

| Lernziel | braucht jetzt auch | weil |
| --- | --- | --- |
| HIV und AIDS einordnen (`ba96880f`) | Abwehr und Allergien (`1f65f78e`), Bakterien und Viren unterscheiden (`41467314`) | Wie der Verlust von Helferzellen zu AIDS führt, erklärt nur, wer das Zusammenspiel der Abwehr kennt. Warum Vorbeugung so wichtig ist, folgt daraus, dass Antibiotika Viren nicht treffen. |
| Genetische Familienberatung ethisch bewerten (`031fd4f3`) | Kriteriengeleitete Entscheidungen treffen (`f0969375`) | Eine begründete Entscheidung wägt Sachinformationen und Werte ab. Dieses Vorgehen lernt man beim Abwägen eines Gentests. |
| Fotosynthese modellieren (`32f47903`) | Kopplung von Lichtreaktion und Calvin-Zyklus (`232125a4`) | Warum mehr Licht bei wenig Kohlenstoffdioxid kaum hilft, erklärt erst der Stoffaustausch zwischen beiden. |
| Ökologische Nische erklären (`2d061f9f`) | Toleranzkurven deuten (`16499073`) | Die Nische verbindet, was eine Art erträgt, mit der Konkurrenz um denselben Platz. |
| Anwendungen der Biologie nachhaltig bewerten (`f2306104`) | Prozesse in Systemen und Umwelt erläutern (`4edb6169`) | Ob eine Algenfarm dem Klima hilft, kann nur beurteilen, wer den Weg des Kohlenstoffs kennt. |
| Systematikansätze beurteilen (`9dff0360`) | Artkonzepte vergleichen (`b56a5408`) | Einteilungen nach Körperbau, Fortpflanzung und Abstammung legen verschiedene Maßstäbe an und ziehen deshalb verschiedene Grenzen. |

Beim siebten Lernziel, dem Missbrauch der Evolutionstheorie (`934d496d`), hat sich nur das Niveau geändert.

## Wie geprüft wurde

- **Texte.** Zwei unabhängige KI-Leser haben jeden Zieltext blind gelesen, Claude Sonnet 5.6 und GPT-6.3 Astra. Zwei Texte sind danach klarer gefasst und noch einmal gelesen worden. Die Entscheidungen stehen bei den Paketen [v49](biologie-standards-20261226-v49/synthesis-decisions.json), [v50](biologie-standards-20261226-v50/synthesis-decisions.json), [v51](biologie-standards-20261226-v51/synthesis-decisions.json), [v52](biologie-standards-20261226-v52/synthesis-decisions.json) und [v53](biologie-standards-20261226-v53/synthesis-decisions.json).
- **Bilder.** Alle 40 neuen Bilder sind zweimal unabhängig angesehen und danach berichtigt worden. Einwände stehen in der [Bildliste](../../../goal-visualization-qa/biologie.qa.json). Eine menschliche Abnahme steht aus.
- **Verständnisprofile.** Zu jedem neuen und geänderten Lernziel gibt es ein [Profil](profile/current.review.jsonl) mit zwei Anwendungsfällen, geschrieben von GPT-6.2 Sol. Ein Profil ist [unverändert übernommen](profile/unchanged.review.jsonl), weil sich nur das Bild des Lernziels geändert hat.
- **Umfang und Lernkarten.** Jedes neue Lernziel verlangt [genau eine Leistung](../recall-and-atomicity/A.current.review.jsonl), keines braucht eine [Lernkarte](../recall-and-atomicity/M.current.review.jsonl).
- **Länder.** Vier ältere Lernziele gelten jetzt in weiteren Ländern, weil dort ein Lernziel steht, das sie neu voraussetzt: `d71e2310`, `4d1b2991`, `4edb6169` und `b56a5408`. Ihre Texte sind unverändert und deshalb noch einmal blind gelesen worden ([v54](biologie-standards-20261226-v54/synthesis-decisions.json)). Dabei fragte ein Leser, ob „Lebende Systeme über Systemebenen erschließen“ zwei Lernziele enthält. Eine gesonderte Prüfung durch Claude Opus 5.6 hat das verneint, ihre Begründung steht bei der [Einzelleistung](../recall-and-atomicity/A.current.review.jsonl) dieses Lernziels. Danach haben beide Leser das Paket neu gelesen und jeden Text bestätigt. Die 40 neuen Lernziele nennen noch keine Länder. Dafür müssen erst die amtlichen Zeilen der Länder zu ihnen gelesen werden.
