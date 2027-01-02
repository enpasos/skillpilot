# Lernzielbücher: Build-Artefakte statt Git-Binärdateien

Die erste Hälfte beschreibt, woraus die Lernzielbücher entstehen und wie sie gebaut,
geprüft und ausgeliefert werden. Die zweite Hälfte hält die einmalige Bereinigung der
Git-Historie vom 7. September 2026 fest.

## Quellen und Veröffentlichung

Ein Lernzielbuch ist die lesbare Fassung eines Kurses: jeder Baustein mit seiner Frage,
seinen Lernzielen und seinen Aufgaben, in der Reihenfolge des Kurses. Es sagt nichts, was
nicht schon an anderer Stelle steht. Versioniert sind deshalb nur die Quellen, aus denen
auch Lernkarte und Coach entstehen:

- der Schnitt der Kurse, also die Kursansichten ohne Bundesland und
  `scripts/config/canonical-course-<fach>.json`,
- die kanonischen Curricula mit Lernzielen, Voraussetzungen und Aufgaben,
- die Länderansichten und die geprüften Quellenzuordnungen, aus denen die Stellen in den
  amtlichen Lehrplänen kommen,
- die Bilder der Lernziele.

Welche Bücher es gibt, steht allein in `app/src/utils/goalBookPublicationRegistry.ts`.
Der Code liegt in `app/scripts/goalBooks/` (Build, Druck, Prüfung) und in
`app/src/components/goalBook/` (Seiten). Ein PDF entsteht aus denselben Bestandteilen wie
die Seite im Browser.

`app/public/lernzielbuch/` ist vollständig generiert und Git-ignoriert:

| Datei oder Ordner | Inhalt |
|---|---|
| `seiten/` | die Übersicht aller Bücher und zu jedem Buch Inhalt, Seiten, Lehrplanstellen und Suche |
| `bilder/` | die Bilder der Lernziele in zwei Größen, zum Lesen und für den Inhalt |
| `pdf/` | ein PDF für jede Klasse, jedes Halbjahr oder jeden Teil |
| `index.json`, `<buch>.book-model.json` | die Texte, auf die sich eine Rückmeldung bezieht |

Diese Dateien weder von Hand bearbeiten noch mit `git add -f` einchecken. Die CI weist sie
zurück. Die Adresse `/lernzielbuch/<buch>.pdf`, unter der früher ein ganzes Fach als ein PDF
lag, führt zum Buch.

## Bauen und prüfen

Nötig sind Node gemäß `.nvmrc`, die gesperrten npm-Abhängigkeiten, das dazugehörige
Chromium von Playwright, Poppler (`pdfinfo`, `pdftotext`, `pdffonts`), Fontconfig und
Liberation Sans und Mono. Unter Ubuntu:

```bash
cd app
npm ci
sudo apt-get install poppler-utils fontconfig fonts-liberation
npx --no-install playwright install --with-deps chromium
npm run build:goal-books
npm run check:goal-books
```

`npm run build` führt beide Schritte vor TypeScript und Vite aus. Für die Arbeit an den
Büchern hat der Build Optionen, zum Beispiel `npm run build:goal-books -- --without-pdf`:

| Option | Wirkung |
|---|---|
| `--without-pdf` | baut alles außer den PDFs, für die Arbeit an Seiten und Texten |
| `--only <buch>` oder `--only <buch>/<teil>` | druckt nur dieses Buch oder diesen Teil |
| `--again` | druckt auch, was sich nicht geändert hat |
| `--at-once <zahl>` | so viele Drucke zugleich; ohne Angabe die halbe Zahl der Prozessoren, höchstens vier und einer je 2,2 GB freiem Arbeitsspeicher (so viel braucht das größte Heft) |
| `--sources <repository>` | liest Lehrpläne und Bilder aus einem anderen Checkout |

Die Seiten entstehen bei jedem Build neu, das dauert Sekunden. Ein Bild entsteht neu, wenn
sich sein Original geändert hat. Ein PDF entsteht neu, wenn sich sein Inhalt, seine Bilder,
der Code der Bücher oder die gesperrten Abhängigkeiten geändert haben; Zeitstempel zählen
nicht. Was schon gemacht ist, steht in `bilder/bilder.json` und `pdf/druck.json`. Wird der
Build unterbrochen, macht der nächste dort weiter. Dateien, die zu keinem Buch mehr gehören,
entfernt der Build.

Ein PDF wird mehrmals gedruckt, bis die Seitenzahlen im Inhalt stimmen. Eine Formel, die
breiter ist als die Seite, bricht den Druck ab, denn der Browser würde sonst das ganze
Dokument verkleinern.

`check:goal-books` liest die fertigen Bücher: Jede Seite, jedes Bild und jedes PDF, das ein
Buch nennt, ist da, und nichts anderes liegt im Ordner. Jedes PDF hat die angegebene
Seitenzahl, das Format A4 und die Schrift Liberation Sans. Die Prüfsummen für Rückmeldungen
stimmen. Die Prüfung verlangt also einen Build mit PDFs.

Die Tests dazu:

```bash
npm --prefix app run test:goal-books        # Inhalt: jedes Lernziel und jede Aufgabe des Kurses, Formeln, Adressen
npm --prefix app run test:goal-book-ui      # Oberfläche und Druckbild im Browser
npm --prefix app run test:goal-book-pipeline
```

`test:goal-book-pipeline` prüft zusätzlich die Unterlagen, mit denen Lernziele begutachtet
werden. `feedback:validate` braucht den Index und die Textmodelle. Auf einem frischen
Checkout deshalb zuerst `npm --prefix app run build:goal-books -- --without-pdf` ausführen.

## CI und Server

Die CI baut die Bücher einmal aus dem jeweiligen Checkout und gibt dieselben geprüften
Dateien an die Frontend- und die Curriculum-Prüfung weiter. Es gibt keinen Rückgriff auf
Downloads aus der Produktion und keinen Cache zwischen verschiedenen Läufen.

Auf dem Server bleibt `app/public/lernzielbuch/` zwischen zwei Deployments liegen, deshalb
druckt ein Deployment nur, was sich geändert hat. Unter Rocky Linux, RHEL oder Fedora zuvor
`poppler-utils`, `fontconfig`, `liberation-sans-fonts` und `liberation-mono-fonts` sowie die
zum Browser passenden Laufzeitbibliotheken installieren. Das Deployment prüft die Werkzeuge
vor dem Git-Update und startet den Browser einmal vor dem Build. Ein anderes Chromium ist
über `GOAL_BOOK_CHROMIUM_EXECUTABLE_PATH` möglich. Dabei die Browserdatei selbst angeben,
kein Startskript; auf einen vorhandenen Systembrowser weicht der Build nie still aus.

## Rückmeldungen zu einer Buchseite

Eine Rückmeldung nennt Buch, Ausgabe, Lernziel und die Prüfsummen des Textes, den die Person
vor sich hatte. Das Backend liest dazu beim Start `index.json` und die Textmodelle und
speichert jede neue Fassung als Nachweis. So lässt sich auch eine ältere Rückmeldung ihrem
damaligen Text zuordnen.

Bleibt der Text gleich und ändert sich nur etwas daneben, etwa eine Lehrplanstelle oder ein
Comic, dann bleibt das Textmodell gleich und allein die Prüfsumme der Seiten im Index ist neu.
Das Backend akzeptiert das und behält seinen ersten Nachweis. Ein anderer Text unter
derselben Prüfsumme bleibt ein Fehler.

## Eng begrenzte Historienbereinigung

Der Product Owner hat am 7. September 2026 ausdrücklich auch die Umschreibung
des eingefrorenen OpenAI-Review-Quellcommits genehmigt. Aus der Historie werden
ausschließlich diese sechs generierten Dateipfade entfernt:

```text
app/public/lernzielbuch/de-gym-mathematik-bundesweit.pdf
app/public/lernzielbuch/de-gym-physik-bundesweit.pdf
app/public/lernzielbuch/de-gym-chemie-bundesweit.pdf
app/public/lernzielbuch/de-gym-biologie-bundesweit.pdf
app/public/lernzielbuch/de-gym-chemie-lk.pdf
app/public/lernzielbuch/de-gym-biologie-gk.pdf
```

Kein allgemeiner `*.pdf`-Filter: Originalquellen, Whitepaper und fremde Dateien
bleiben erhalten. Eine unabhängige externe Sicherung der bisherigen Git-Daten
enthält auch lokale Branches, Replace-Refs und Konfiguration. Der Rewrite läuft
in einem separaten frischen Repository. Commit-Zuordnung und Vorher-/Nachher-
Prüfungen bleiben in der externen Sicherung; die entscheidenden Quellcommits
werden zusätzlich in der Review-Freeze-Ausnahme dokumentiert.

Vor Veröffentlichung werden die Nicht-PDF-Dateibäume der Branch-Spitzen und
des eingereichten Quellstands identisch verglichen. Eingereichtes Plugin,
Snapshot, Vertrag und Reviewvideo behalten ihre ursprünglichen SHA-256-Anker.
Der ursprüngliche `submittedSourceCommit` bleibt als historische Aussage
erhalten; die Ausnahme nennt zusätzlich seinen gleichwertigen bereinigten
Commit. Es erfolgt keine Portaländerung oder erneute Einreichung.

Verifizierte Zuordnung des eingereichten Quellcommits:
`ff3a16b0d6e3c8a564176ab4743e777cddf3e79c` →
`7fef7a0d9d4dbcd78101848b75774c8f6ee1335a`.
Der isolierte Rewrite verändert 617 von 1.957 Commits, entfernt keinen Commit
und macht 35 historische PDF-Blobs mit zusammen 2.176.039.246 logischen Bytes
aus den veröffentlichten Branches unerreichbar. Das ist keine Aussage über
sofort frei werdenden komprimierten Speicher. `gh-pages` bleibt unverändert.
Historische Commit-Signaturen können beim Rewrite nicht beibehalten werden;
die 37 ursprünglichen signierten Commits bleiben in der externen Sicherung.
Geprüft sind außerdem alle übrigen Dateien der Branch-Spitzen und des
Review-Quellcommits sowie die unveränderten SHA-256-Werte aller 28 gebundenen
Snapshot-, Plugin- und Videoartefakte.

Nur betroffene veröffentlichte Branches dürfen nach erneutem Remotevergleich
mit explizitem `--force-with-lease` aktualisiert werden, niemals pauschal alle
Refs mit `--mirror`. Historische PR-/Fork-Refs und fremde Klone können alte
Objekte weiterhin halten. Die Bereinigung der Branch-Historie ist keine Zusage
sofortiger physischer Löschung sämtlicher GitHub-Kopien; siehe die
[GitHub-Hinweise zu Folgen einer Historienumschreibung](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

## Bestehende Klone und Produktion einmalig umstellen

Nach Veröffentlichung der bereinigten Historie **nicht die alte Historie wieder
mergen oder pushen**. `git pull` kann die divergierten Historien nicht sicher
zusammenführen. Bei eigenen Änderungen zuerst extern sichern und einzeln auf
einen frischen Clone übertragen. Alte Branches und Tags nicht zurückpushen.

Auch der Produktionscheckout muss vor dem nächsten gewöhnlichen Deployment
gezielt auf die neue Historie umgestellt werden. Zuerst Pfad, Branch, lokale
Änderungen, Dienstkonfiguration und bisherige Revision prüfen und sichern;
dann frischen Checkout oder einen ausdrücklich geprüften Reset verwenden.
Diese Migration ist bewusst kein automatischer Bestandteil von `deploy.sh`.
Der laufende Dienst wird für die Git-Bereinigung nicht neu gestartet.

Danach gilt wieder der [normale Deploymentprozess](deployment.md).
