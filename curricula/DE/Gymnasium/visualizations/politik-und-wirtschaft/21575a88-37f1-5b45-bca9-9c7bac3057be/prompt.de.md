# Lernzielvisualisierung: Die Auswahl von Nachrichten erklären

## SkillPilot-Ziel

- SkillPilot-ID: `21575a88-37f1-5b45-bca9-9c7bac3057be`
- Titel: Die Auswahl von Nachrichten erklären
- Beschreibung: Die lernende Person kann anhand einer Liste möglicher Meldungen und der veröffentlichten Auswahl erklären, welche Merkmale bei der Auswahl eine Rolle gespielt haben können und wie Platzierung und Überschrift einem Thema Gewicht geben.

## Generator

- Provider: OpenAI Codex image_gen
- Status: approved_ai
- Quellbild: `21575a88-37f1-5b45-bca9-9c7bac3057be.m9-20261229.jpg`
- Public Asset: `/assets/goal-visualizations/politik-und-wirtschaft/21575a88-37f1-5b45-bca9-9c7bac3057be/21575a88-37f1-5b45-bca9-9c7bac3057be.m9-20261229.jpg`

## Prompt

```text
Male das Bild zu einem Lernziel im Fach Politik und Wirtschaft am Gymnasium. Benutze dafür dein eingebautes Bildwerkzeug (image_gen), keine selbst gezeichneten Grafiken und keinen Programmcode. Die beigefügten Bilder zeigen den Stil der vorhandenen Bilder: flache, warme Illustration mit dunklen Umrissen, Petrol, Koralle, Senfgelb und Creme, freundliche Menschen, viel Ruhe. Übernimm den Stil, aber keinen ihrer Inhalte.

# Lernziel
Die Auswahl von Nachrichten erklären (Klasse 8 bis 10)
Die lernende Person kann anhand einer Liste möglicher Meldungen und der veröffentlichten Auswahl erklären, welche Merkmale bei der Auswahl eine Rolle gespielt haben können und wie Platzierung und Überschrift einem Thema Gewicht geben.
Der Baustein stellt die Frage: Warum berichten alle über das eine Ereignis und kaum jemand über das andere?
Im selben Baustein stehen weitere Lernziele mit eigenen Bildern. Zeig nicht ihren Gedanken, sondern den Gedanken des Lernziels oben:
- Zwei Berichte über dasselbe Ereignis vergleichen: Die lernende Person kann zwei Berichte über dasselbe Ereignis vergleichen, an Textstellen unterscheiden, was als Tatsache behauptet, was gedeutet und was gewertet wird, und bestimmen, welche Angaben nur in einem der beiden Berichte vorkommen.

Ein früherer Versuch liegt als letztes Bild bei. Daran war falsch: Die Brücke wird laut Lektion erst morgen gesperrt. Die Überschrift auf dem Handy muss „Brücke ab morgen zu“ lauten (englisch „Bridge closes tomorrow“), und das Bild darunter zeigt die noch offene Fußgängerbrücke mit einem Hinweisschild statt einer schon geschlossenen Absperrung. Alles andere darf bleiben.
Male es neu, sodass das behoben ist.

# Was das Bild leisten soll
- Es zeigt den Gedanken des Lernziels so, dass man ihn in wenigen Sekunden erkennt. Eine klare Szene oder ein klarer Vergleich in zwei oder drei Teilen, kein Wimmelbild.
- Es ist fachlich richtig. Wer entscheidet, wer kontrolliert und wer betroffen ist, stimmt mit der Lektion überein. Pfeile zeigen die wirkliche Richtung, Mengen und Größen passen zueinander, ein Diagramm hat beschriftete Achsen und den richtigen Verlauf. Zeig nichts, was eine falsche Regel nahelegt.
- **Es nimmt kein Urteil vorweg.** Wo Menschen über Politik streiten, stehen beide Seiten gleich groß, gleich freundlich und gleich ernst im Bild. Keine Seite sieht lächerlich, böse oder dumm aus. Kein Haken und kein Kreuz an einer strittigen Meinung.
- Höchstens sechs kurze deutsche Beschriftungen, je ein bis drei Wörter, groß, gut lesbar und richtig geschrieben. Keine ganzen Sätze, kein Titel über dem Bild. Zahlen nur, wenn das Lernziel sie braucht, und dann richtig gerechnet.
- Menschen verschiedenen Alters und Aussehens ohne Klischees bei Beruf, Herkunft, Religion, Geschlecht oder Armut. Niemand wirkt als Vertreter einer Gruppe herabgesetzt. Keine echten Personen, auch nicht erkennbar gezeichnet.
- Keine echten Parteien, Parteifarben als Gegensatz, Marken, Logos, Wappen, Bundesadler und keine Symbole verbotener Organisationen. Flaggen nur, wenn das Lernziel sie braucht (zum Beispiel die Europaflagge). Erfundene Staaten bekommen schlichte erfundene Farben ohne Bezug zu einem wirklichen Staat. Eine Weltkarte zeigt keine Staatsgrenzen.
- Krieg, Gewalt und Verfolgung bleiben ruhig und ohne Grausamkeit: keine Verletzten, keine Leichen, kein Blut, keine Waffe, die auf jemanden zeigt. Zeig stattdessen Verhandlung, Schutz, eine Karte oder einen verlassenen Ort.
- Querformat 16:9.

# So gehst du vor
1. Überlege dir das eine Bild, das den Gedanken trägt. 2. Male es. 3. Sieh es dir genau an: Stimmt jede Beschriftung Buchstabe für Buchstabe, jeder Pfeil, jede Achse, jede Zuständigkeit? Passt es zum Lernziel? Sonst male es neu, höchstens viermal. 4. Kopiere das beste Bild als `bild.png` in das aktuelle Verzeichnis. 5. Schreib `angaben.json` in das aktuelle Verzeichnis:
{"titel": "kurzer Bildtitel", "titelEn": "…", "beschreibung": "ein Satz, was das Bild zum Lernziel zeigt", "beschreibungEn": "…", "alternativtext": "zwei bis drei Sätze: was genau zu sehen ist, mit allen Beschriftungen in „…“", "alternativtextEn": "dasselbe in natürlichem britischem Englisch, deutsche Beschriftungen in Klammern übersetzt", "beschriftungen": ["jede Beschriftung wörtlich"], "zweifel": "was am fertigen Bild nicht ganz stimmt, sonst leer"}
Ändere sonst keine Dateien und antworte zum Schluss mit einem Satz.
```

## Herkunft

- Werkzeug: eingebautes Bildwerkzeug von Codex, danach JPEG mit Güte 92
- Bild: `sha256:39dbe5a09a668c3afb01634559c3ab6553098623204ccab9aac11cb5ca84f61d`
