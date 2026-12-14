# Ideen-Comics und Blätter zum Ausdrucken · Lineare Algebra Einheit U1

Dieses Verzeichnis enthält die 14 geprüften Originale der Ideen-Comics (`1512 × 2688`, Hochformat, je sieben in `de` und `en`), die Gate-S-geprüften Storyboards (`storyboards.json`), das Manifest (`oer-handouts.json`), die daraus abgeleiteten Webbilder (`web/`) und das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U1 · Lineare Gleichungssysteme: Geometrie und Elimination**.

Das Manifest ist die einzige Quelle für alles, was veröffentlicht wird: die Seiten unter `/comics/linear-algebra/u1/…`, die Blätter zum Ausdrucken, die Sitemap, den Katalog und den Index der Anwendung. Das Konzept steht in [`docs/concept/idea-comics.md`](../../../../../../docs/concept/idea-comics.md).

## Didaktischer Zuschnitt, OER-Handouts & Lizenz

- **Zielgruppe & Zweck:** Für Lernende (als schneller, visueller Einstieg in die tragende Grundidee eines Verständisziels `curricularAtomic`) und für Lehrkräfte (als kostenloses Blatt zum Ausdrucken: Seite 1 der Comic mit der Einladung zu SkillPilot, Seite 2 die Hinweise für den Unterricht mit der Lösung von Pilots Schlussfrage; druckbar auf A4 und US Letter) – ohne Prüfungsaufgaben vorwegzunehmen und ohne Bruch mit dem Grundsatz, dass der gesamte Kurs vollständig im Coach-Chat allein lernbar bleibt.
- **Die Mia-Regel:** Typische Verständnisschwellen (z. B. warum die `(x, y)`-Unbekannten-Ebene im Zeilenbild und die `(b₁, b₂)`-Ergebnis-Ebene im Spaltenbild zwei getrennte Ebenen ohne Basiswechsel sind) werden im Dialog gezielt als „Moment mal…?“-Frage aufgeworfen und in Panel 3 visuell aufgelöst.
- **Quellen & Lizenz (`CC-BY-4.0`):** Als Notebook-Quelle dienen ausschließlich eigene SkillPilot-Lehrtexte (`CC BY 4.0`) – niemals fremde Lehrbücher oder `CC BY-NC-SA`-Vorlesungstranskripte. Die geprüften Originale bleiben unverändert, mit dem Herkunftswasserzeichen (`Gemini Notebook`) und etwaigen Container-Metadaten.
- **Veröffentlichte Bilder (Entscheidung des Product Owners vom 14. Dezember 2026):** Die Webbilder in `web/` und die Blätter zum Ausdrucken sind abgeleitete Fassungen. Sie zeigen im weißen Streifen unter dem letzten Panel die Signatur `skillpilot.com` (Manifestfeld `frame`), wo das Original das Wasserzeichen trägt. Dass die Bilder mit einem KI-Modell erzeugt wurden, steht sichtbar unter jeder Seite und auf jedem Blatt, mit Nennung von Google Gemini Notebook, und maschinenlesbar als IPTC-Angabe `digitalSourceType` in jeder Datei. Ohne das Feld `frame` werden die Bilder unverändert veröffentlicht.

## Dreistufige QS-Schleife

1. **Gate S (Storyboard-Review vor Bildgenerierung):** Prüft Voraussetzungsdisziplin im Skill-Graphen, mathematische Stützpunkte, Sprachäquivalenz (`DE` ↔ `EN`), `360px`-Textdichte und Spoilerfreiheit (`storyboards.json`).
2. **Gate V (Blinde Pixel- & Didaktik-Prüfung):** Prüft das verlustfrei aus dem Gemini-Notebook-PDF extrahierte `1512 × 2688`-PNG sowie eine `360 × 640`-Mobilvorschau ohne Kenntnis des Prompts auf Zahlenwerte, Achsensemantik, Geradensteigungen, Gitterpunkte, Sprechblasen-Zuordnung und Rechtschreibung. Bei Geometrie- oder Zuordnungsfehlern wird der Prompt nachgeschärft und frisch in 2K neu generiert (kein `1K`-`Überarbeiten`).
3. **Gate H (Menschliche Endabnahme):** Hash-gebundene Freigabe (`humanApproved` auf `assetSha256`) in `comic-qa.json`.

## Verlustfreie Extraktion, Webbilder, Seiten und Blätter

```bash
# Verlustfreies 1512x2688-PNG aus einem heruntergeladenen Gemini-Notebook-PDF extrahieren:
python3 scripts/deploy_comics.py --extract-pdf ~/Downloads/Beispiel.pdf --out curricula/US/MIT_OCW/18.06-aligned/comics/u1/u1-02-matrix-form.de.png

# Nach einem neuen oder ersetzten Original die Webbilder ableiten (von Hand, braucht Pillow).
# Danach die Einträge der Comics in docs/legal/ai-transparency-inventory.json nachziehen;
# `npm --prefix app run check:ai-transparency-inventory` nennt jede Abweichung.
python3 scripts/derive_comic_web_images.py

# Originale und Webbilder nach app/public/comics/ kopieren und Seiten, Blätter (*.oer.pdf),
# Sitemap, Katalog und den Index der Anwendung aus dem Manifest erzeugen (Teil jedes Builds):
python3 scripts/deploy_comics.py

# Das Ergebnis lokal ansehen (http://127.0.0.1:8791/comics) und prüfen:
python3 scripts/preview_comic_site.py
npm --prefix app run test:comic-site
```
