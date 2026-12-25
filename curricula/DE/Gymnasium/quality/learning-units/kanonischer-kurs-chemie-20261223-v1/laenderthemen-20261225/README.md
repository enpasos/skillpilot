# Chemie · Themen, die mehrere Länder verlangen

Der gemeinsame Kurs lehrte bis zum 25. Dezember 2026 einige Themen nicht, die in den Lehrplänen mehrerer Länder stehen. 23 neue Lernziele in 16 Bausteinen schließen diese Lücke. Kein vorhandener Baustein hat sich dadurch geändert.

## Was neu ist

| Stufe | Bausteine |
| --- | --- |
| Klassen 8 bis 10, zehn Bausteine | Massenkonzentration · Energieumwandlungen · Gasbrenner · Sauerstoffaffinität und Metallgruppen · Metalle und Nichtmetalle im Periodensystem · Diamant und Graphit · Löslichkeit · organisch und anorganisch · Erdöl, Erdgas und Biogas · Aminosäuren |
| Erweiterungen der Oberstufe, sechs Bausteine | fraktionierte Fällung · Ligandenaustausch · Komplexe in Natur und Technik · saure Metall-Ionen · Säurebegriffe im Wandel · Doppelschicht und Zelldiagramm |

## Wo die Lernziele Pflicht sind

Ein Lernziel ist nur dort Pflicht, wo der Lehrplan des Landes es nennt. 98 amtliche Zeilen sind einzeln zugeordnet, jede mit ihrer Begründung. Die Zuordnungen stehen bei den [Ländern](../../../../mapping/) in den Dateien mit der Endung `land-topics-20261225.review.json`. Hessen und Bayern bekommen keine neue Pflicht. Wo ein anderes Lernziel ein neues braucht, ist es Vorbereitung.

## Wie geprüft wurde

- **Texte.** Zwei unabhängige KI-Leser haben jeden Zieltext blind gelesen, Claude Sonnet 5.6 und GPT-6.3 Astra. Beide behalten alle 23 Texte. Die Entscheidungen stehen bei den Paketen [v33](chemie-laenderthemen-20261225-v33/synthesis-decisions.json) und [v34](chemie-laenderthemen-20261225-v34/synthesis-decisions.json).
- **Ein Bild, zweimal gelesen.** Beim Periodensystem lief die Treppenlinie zuerst so, dass Germanium sie nur mit einer Ecke berührte. Ein Leser des Bausteins hat das bemerkt. Jetzt berühren alle sechs Halbmetalle die Linie, und das Lernziel wurde mit dem neuen Bild [noch einmal gelesen](chemie-laenderthemen-20261225-v35/synthesis-decisions.json).
- **Ältere Lernziele.** 15 vorhandene Lernziele gelten jetzt in mehr Ländern, weil neue Lernziele auf ihnen aufbauen. Ihr Text ist gleich geblieben. Beide Leser haben sie für die weitere Geltung [noch einmal gelesen](chemie-laenderthemen-20261225-v36/synthesis-decisions.json). 14 behalten beide ohne Einwand. Bei der Salzbildung wollte ein Leser den Text auf Beispiele wie Natriumchlorid einschränken, weil Ionen wie das Silber-Ion der Edelgasregel nicht folgen. Das Lernziel behauptet das auch nicht, deshalb bleibt der Text. Die Begründung steht bei der Entscheidung.
- **Bilder.** Alle 23 Bilder sind neu. Zwei Prüfungen haben jedes unabhängig angesehen. Acht wurden danach berichtigt. Bei sieben fand eine Prüfung, das Bild verrate die Antwort einer Aufgabe. Diese Bilder zeigen nur, was die Lektion lehrt, deshalb bleiben sie. Der Einwand steht in der [Bildliste](../../../goal-visualization-qa/chemie.qa.json). Eine menschliche Abnahme steht aus.
- **Verständnisprofile.** Zu jedem Lernziel gibt es ein neues [Profil](positive-evidence/current.review.jsonl) mit zwei Anwendungsfällen.
- **Umfang und Lernkarten.** Jedes Lernziel verlangt [genau eine Leistung](recall-and-atomicity/A.current.review.jsonl), keines braucht eine [Lernkarte](recall-and-atomicity/M.current.review.jsonl).
