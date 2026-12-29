# Lernzielvisualisierung: Einen Stresstest auswerten

## SkillPilot-Ziel

- SkillPilot-ID: `ebbce1c2-51b3-5215-8bcb-fbb74affdd62`
- Titel: Einen Stresstest auswerten
- Beschreibung: Die lernende Person kann an einem vereinfachten Stresstest bestimmen, wie viel Verlust eine Bank tragen kann, ohne eine vorgegebene Mindestkapitalquote zu unterschreiten, und beurteilen, wie weit die Annahmen des Tests seine Aussagekraft begrenzen.

## Generator

- Provider: OpenAI Codex image_gen
- Status: approved_ai
- Quellbild: `ebbce1c2-51b3-5215-8bcb-fbb74affdd62.m9-20261228.jpg`
- Public Asset: `/assets/goal-visualizations/wirtschaftswissenschaften/ebbce1c2-51b3-5215-8bcb-fbb74affdd62/ebbce1c2-51b3-5215-8bcb-fbb74affdd62.m9-20261228.jpg`

## Prompt

```text
Male das Bild zu einem Lernziel im Fach Wirtschaft am Gymnasium. Benutze dafür dein eingebautes Bildwerkzeug (image_gen), keine selbst gezeichneten Grafiken und keinen Programmcode. Die beigefügten Bilder zeigen den Stil der vorhandenen Bilder des Fachs: flache, warme Illustration mit dunklen Umrissen, Petrol, Koralle, Senfgelb und Creme, freundliche Menschen, viel Ruhe. Übernimm den Stil, aber keinen ihrer Inhalte.

# Lernziel
Einen Stresstest auswerten (Leistungskurs, etwa 17 Jahre)
Die lernende Person kann an einem vereinfachten Stresstest bestimmen, wie viel Verlust eine Bank tragen kann, ohne eine vorgegebene Mindestkapitalquote zu unterschreiten, und beurteilen, wie weit die Annahmen des Tests seine Aussagekraft begrenzen.
Der Baustein stellt die Frage: Wie viel Verlust kann eine Bank tragen, wenn viele ihrer Kredite gleichzeitig ausfallen?
Im selben Baustein stehen weitere Lernziele mit eigenen Bildern. Zeig nicht ihren Gedanken, sondern den Gedanken des Lernziels oben:
- Eigenkapitalregeln für Banken erklären: Die lernende Person kann aus dem Kapital, das die Bankenaufsicht anerkennt, und den risikogewichteten Aktiva die risikogewichtete Kapitalquote einer Bank berechnen, sie von der Eigenkapitalquote der Bilanz unterscheiden und erklären, wie internationale Eigenkapitalregeln eine Bank widerstandsfähiger gegen Verluste machen.
- Einen antizyklischen Kapitalpuffer einordnen: Die lernende Person kann erklären, wie ein antizyklischer Kapitalpuffer im Aufschwung und in der Krise wirkt, und ihn als Regel für das ganze Bankensystem einordnen.

Ein früherer Versuch liegt als letztes Bild bei. Daran war falsch: Die Lupe vermittelt anschaulich, dass ein Krisenszenario durchgespielt wird. In der Bank stehen den Kreditforderungen jedoch nur ein grosser Eigenkapitalblock und keine Einlagen oder anderen Schulden gegenüber. Dadurch wirkt die Bank allein durch Eigenkapital finanziert. Die bröckelnde Fassade neben der fallenden Kurve kann zusätzlich nahelegen, dass ein Scheitern im Test bereits den Zusammenbruch der Bank bedeutet. Für das neue Bild gilt: Zeige einen rechenbaren Stresstest mit Eigenkapital vor dem Verlust, konstanten risikogewichteten Aktiva und vorgegebener Mindestkapitalquote. Kennzeichne den konstanten Nenner als Modellannahme und vermeide den Eindruck, die Bank sei allein durch Eigenkapital finanziert oder eine Quotenunterschreitung im Szenario bedeute ihren Zusammenbruch.
Male es neu, sodass das behoben ist.

# Was das Bild leisten soll
- Es zeigt den Gedanken des Lernziels so, dass man ihn in wenigen Sekunden erkennt. Eine klare Szene oder ein klarer Vergleich in zwei oder drei Teilen, kein Wimmelbild.
- Es ist fachlich richtig. Pfeile zeigen die wirkliche Richtung, Mengen und Größen passen zueinander, ein Diagramm hat beschriftete Achsen und den richtigen Verlauf. Zeig nichts, was eine falsche Regel nahelegt, und nimm kein Urteil vorweg, wo das Lernziel ein Urteil verlangt.
- Höchstens sechs kurze deutsche Beschriftungen, je ein bis drei Wörter, groß, gut lesbar und richtig geschrieben. Keine ganzen Sätze, kein Titel über dem Bild. Zahlen nur, wenn das Lernziel sie braucht, und dann richtig gerechnet.
- Menschen verschiedenen Alters und Aussehens ohne Klischees bei Beruf, Herkunft oder Geschlecht. Keine echten Personen, Marken, Logos, Parteien, Produkte. Ländernamen und Flaggen nur, wenn das Lernziel sie braucht.
- Querformat 16:9.

# So gehst du vor
1. Überlege dir das eine Bild, das den Gedanken trägt. 2. Male es. 3. Sieh es dir genau an: Stimmt jede Beschriftung Buchstabe für Buchstabe, jeder Pfeil, jede Achse? Passt es zum Lernziel? Sonst male es neu, höchstens viermal. 4. Kopiere das beste Bild als `bild.png` in das aktuelle Verzeichnis. 5. Schreib `angaben.json` in das aktuelle Verzeichnis:
{"titel": "kurzer Bildtitel", "titelEn": "…", "beschreibung": "ein Satz, was das Bild zum Lernziel zeigt", "beschreibungEn": "…", "alternativtext": "zwei bis drei Sätze: was genau zu sehen ist, mit allen Beschriftungen in „…“", "alternativtextEn": "dasselbe in natürlichem britischem Englisch, deutsche Beschriftungen in Klammern übersetzt", "beschriftungen": ["jede Beschriftung wörtlich"], "zweifel": "was am fertigen Bild nicht ganz stimmt, sonst leer"}
Ändere sonst keine Dateien und antworte zum Schluss mit einem Satz.
```

## Herkunft

- Werkzeug: eingebautes Bildwerkzeug von Codex, danach JPEG mit Güte 92
- Bild: `sha256:5f8525fee687ec924b73286ff687cab40d438d76ccd92a81fab2b9a095449093`
