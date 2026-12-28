# Lernzielvisualisierung: Einkommens- und Vermögensverteilung messen

## SkillPilot-Ziel

- SkillPilot-ID: `424bae9f-8f2e-5093-a17d-ee5eadb6edde`
- Titel: Einkommens- und Vermögensverteilung messen
- Beschreibung: Die lernende Person kann aus Daten zu Einkommen oder Vermögen eine Lorenzkurve zeichnen, Gini-Koeffizienten deuten und zwei Zeitpunkte oder Länder vergleichen.

## Generator

- Provider: OpenAI Codex image_gen
- Status: approved_ai
- Quellbild: `424bae9f-8f2e-5093-a17d-ee5eadb6edde.m9-20261228.jpg`
- Public Asset: `/assets/goal-visualizations/wirtschaftswissenschaften/424bae9f-8f2e-5093-a17d-ee5eadb6edde/424bae9f-8f2e-5093-a17d-ee5eadb6edde.m9-20261228.jpg`

## Prompt

```text
Male das Bild zu einem Lernziel im Fach Wirtschaft am Gymnasium. Benutze dafür dein eingebautes Bildwerkzeug (image_gen), keine selbst gezeichneten Grafiken und keinen Programmcode. Die beigefügten Bilder zeigen den Stil der vorhandenen Bilder des Fachs: flache, warme Illustration mit dunklen Umrissen, Petrol, Koralle, Senfgelb und Creme, freundliche Menschen, viel Ruhe. Übernimm den Stil, aber keinen ihrer Inhalte.

# Lernziel
Einkommens- und Vermögensverteilung messen (Grundkurs, etwa 17 Jahre)
Die lernende Person kann aus Daten zu Einkommen oder Vermögen eine Lorenzkurve zeichnen, Gini-Koeffizienten deuten und zwei Zeitpunkte oder Länder vergleichen.
Der Baustein stellt die Frage: Wie ungleich sind Einkommen und Vermögen in Deutschland verteilt?

Ein früherer Versuch liegt als letztes Bild bei. Daran war falsch: Die konvexe Kurve unter der Gleichverteilungsdiagonale und die gemeinsamen Endpunkte stimmen für das dargestellte Einkommensbeispiel. Die Achsentitel können als absolute Bevölkerungszahl und absoluter Einkommensbetrag gelesen werden. Beschrifte beide Achsen als kumulierte Anteile in Prozent mit Endmarken bei 0 und 100 und gib waagerecht die Reihenfolge vom niedrigsten Einkommen an. Die von oben nach unten zugleich wachsenden Haushalte und Münzstapel legen außerdem nahe, dass Haushaltsgröße den Rang bestimmt. Verwende gleich große Haushaltssymbole oder lass die Bildreihe weg. Für das neue Bild gilt: Zeige die Lorenzkurve mit Gleichverteilungsdiagonale und beschrifte beide Achsen von 0 bis 100 %: waagerecht „Kumulierter Bevölkerungsanteil“, senkrecht „Kumulierter Einkommensanteil“. Gib an, dass die Personen vom niedrigsten zum höchsten Einkommen geordnet sind, und lass die Haushaltsbilder weg.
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
- Bild: `sha256:61959bb8f4957316ba5dc670f220f850848231f1845640c218b483cf3fb96464`
