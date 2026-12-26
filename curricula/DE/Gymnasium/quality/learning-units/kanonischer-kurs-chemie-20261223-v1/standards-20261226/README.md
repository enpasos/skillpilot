# Chemie · Lücken zu den Bildungsstandards

Der Vergleich mit den Bildungsstandards von 2020 (Abitur) und 2024 (Mittlerer Schulabschluss) hat gezeigt, was der gemeinsame Kurs noch nicht lehrte. 13 neue Lernziele in zehn Bausteinen schließen diese Lücken. Sechs vorhandene Lernziele haben eine neue Voraussetzung bekommen. Was ein Dokument verlangt und welches Lernziel es trägt, steht in der [Anforderungsliste](https://github.com/enpasos/skillpilot/blob/main/scripts/config/canonical-course-chemie.requirements.json).

## Was neu ist

| Zeit | Baustein | Lernziele |
| --- | --- | --- |
| Klasse 8 | Messen und auswerten mit dem Rechner | Messwerte mit digitalen Geräten erheben · Messreihen am Rechner auswerten |
| Klasse 8 | Warm geht es schneller | Den Einfluss der Temperatur auf Reaktionen erklären |
| Klasse 9 | Was ein Modellversuch zeigen kann | Sachmodelle und Denkmodelle unterscheiden · Modellversuche begründen und auswerten |
| Klasse 9 | Von Fällen zur Regel und zurück | Induktiv und deduktiv schließen |
| Klasse 9 | Stimmt, was da steht? | Aussagen aus Medien chemisch prüfen |
| Klasse 9 | Einen Standpunkt belegen und verteidigen | Quellen angeben und Zitate kennzeichnen · Auf Einwände fachlich antworten |
| Klasse 10 | Ein See und drei Fächer | Chemie, Physik und Biologie vergleichen |
| Klasse 10 | Wer bestimmt, woran geforscht wird? | Gesellschaft und Forschung in Wechselwirkung beschreiben |
| Q2, Grundkurs | Ein Gleichgewicht am Rechner | Eine umkehrbare Reaktion am Rechner simulieren |
| Q3, Grundkurs | Chemisches Wissen im Alltag und im Beruf | Den Wert chemischen Wissens beurteilen |

## Neue Voraussetzungen und ihr Grund

Einige Ordner endeten mit einem Baustein, der die übrigen nicht brauchte. Wo Lernende das andere Wissen wirklich benötigen, steht es jetzt als Voraussetzung am Lernziel.

| Lernziel | braucht jetzt auch | weil |
| --- | --- | --- |
| Brandbedingungen und Brandschutz begründen (`8576b82b`) | Aktivierungsenergie und Katalysatorwirkung erklären (`945d69d5`) | Ohne den Unterschied zwischen Startenergie und frei werdender Wärme bleibt offen, warum trockenes Gras erst nach einem Funken brennt. |
| Elektrolyse einfacher Salze deuten (`70b12d1c`) | Salzformeln aus Ionenladungen ableiten (`965ca297`) | Wie viel Metall und Chlor entsteht, folgt aus dem Zahlenverhältnis der Ionen. |
| Fossile und nachwachsende Rohstoffe bewerten (`a0e8f0f2`) | Fraktionierung und Cracken erklären (`8ceb1749`), Biotreibstoffe unterscheiden (`223e33a4`) | Bewerten kann nur, wer weiß, welche Stoffe woraus und auf welchem Weg entstehen. |
| Wirkungen von Ethanol im Körper einordnen (`a25a19ed`) | Oxidationsprodukte von Alkanolen erklären (`5851b53a`) | Der Abbau läuft vom Alkanol über den Aldehyd zur Carbonsäure. |
| Arrhenius-Beziehung anwenden (`e62c6c58`) | Boltzmann-Verteilung deuten (`d4720a9a`) | Der Exponentialfaktor ist der Anteil der Teilchen mit genug Energie. |
| Paraben-Ester quantitativ bestimmen (`18819a59`) | Lebensmittelinhaltsstoffe quantitativ bestimmen (`8da5c5cf`) | Der Messwert gilt zunächst nur für das Messgefäß, nicht für die ursprüngliche Probe. |

## Wie geprüft wurde

- **Texte.** Zwei unabhängige KI-Leser haben jeden Zieltext blind gelesen, Claude Sonnet 5.6 und GPT-6.3 Astra. Die Entscheidungen stehen bei den Paketen [v54](chemie-standards-20261226-v54/synthesis-decisions.json), [v55](chemie-standards-20261226-v55/synthesis-decisions.json) und [v56](chemie-standards-20261226-v56/synthesis-decisions.json). „Fotometrische Konzentrationsbestimmungen auswerten“ (`ba621c67`) hat einen genaueren Bildtext und ist deshalb noch einmal gelesen worden ([v58](chemie-standards-20261226-v58/synthesis-decisions.json)).
- **Bilder.** Alle neuen Bilder sind zweimal unabhängig angesehen und danach berichtigt worden. Fünf ältere Bilder in erneuerten Bausteinen sind ersetzt oder genauer beschrieben. Einwände stehen in der [Bildliste](../../../goal-visualization-qa/chemie.qa.json). Eine menschliche Abnahme steht aus.
- **Verständnisprofile.** Zu jedem neuen und geänderten Lernziel gibt es ein [Profil](profile/current.review.jsonl) mit zwei Anwendungsfällen, geschrieben von GPT-6.2 Sol. Fünf Profile von Lernzielen mit neuem Bild sind [unverändert übernommen](profile/unchanged.review.jsonl).
- **Umfang und Lernkarten.** Jedes neue Lernziel verlangt [genau eine Leistung](recall-and-atomicity/A.current.review.jsonl), keines braucht eine [Lernkarte](recall-and-atomicity/M.current.review.jsonl).
- **Länder.** Fünf ältere Lernziele gelten jetzt in weiteren Ländern, weil dort ein Lernziel steht, das sie neu voraussetzt: `6c7ce93c`, `7f140b34`, `6c9adc36`, `86d34f1f` und `223e33a4`. Ihre Texte sind unverändert und deshalb noch einmal blind gelesen worden ([v57](chemie-standards-20261226-v57/synthesis-decisions.json)). Die 13 neuen Lernziele nennen noch keine Länder. Dafür müssen erst die amtlichen Zeilen der Länder zu ihnen gelesen werden.
