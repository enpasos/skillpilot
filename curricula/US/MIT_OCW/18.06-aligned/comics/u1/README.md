# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U1

Dieses Verzeichnis enthält alle 14 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die Lehrplan- und OER-Handout-Metadaten (`oer-handouts.json`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U1 · Lineare Gleichungssysteme: Geometrie und Elimination**.

## Didaktischer Zuschnitt, OER-Handouts & Lizenz

- **Zielgruppe & Zweck:** Für Lernende (als schneller, visueller Einstieg in die tragende Grundidee eines Verständisziels `curricularAtomic`) und für Lehrkräfte (als druckfertiges, kostenloses 1-Seiten-DIN-A4-OER-Unterrichtsblatt mit Kurs-, Lernpfad- und Lehrplan-Einordnung) – ohne Prüfungsaufgaben vorwegzunehmen und ohne Bruch mit dem Grundsatz, dass der gesamte Kurs vollständig im Coach-Chat allein lernbar bleibt.
- **Die Mia-Regel:** Typische Verständnisschwellen (z. B. warum die `(x, y)`-Unbekannten-Ebene im Zeilenbild und die `(b₁, b₂)`-Ergebnis-Ebene im Spaltenbild zwei getrennte Ebenen ohne Basiswechsel sind) werden im Dialog gezielt als „Moment mal…?“-Frage aufgeworfen und in Panel 3 visuell aufgelöst.
- **Quellen & Lizenz (`CC-BY-4.0`):** Als Notebook-Quelle dienen ausschließlich eigene SkillPilot-Lehrtexte (`CC BY 4.0`) – niemals fremde Lehrbücher oder `CC BY-NC-SA`-Vorlesungstranskripte. Das Herkunftswasserzeichen (`Gemini Notebook`) und etwaige Container-Metadaten bleiben gemäß Google Terms of Service und `docs/security/source/chapters/03-ai-act-compliance.de.md` unverändert erhalten.

## Dreistufige QS-Schleife

1. **Gate S (Storyboard-Review vor Bildgenerierung):** Prüft Voraussetzungsdisziplin im Skill-Graphen, mathematische Stützpunkte, Sprachäquivalenz (`DE` ↔ `EN`), `360px`-Textdichte und Spoilerfreiheit (`storyboards.json`).
2. **Gate V (Blinde Pixel- & Didaktik-Prüfung):** Prüft das verlustfrei aus dem Gemini-Notebook-PDF extrahierte `1512 × 2688`-PNG sowie eine `360 × 640`-Mobilvorschau ohne Kenntnis des Prompts auf Zahlenwerte, Achsensemantik, Geradensteigungen, Gitterpunkte, Sprechblasen-Zuordnung und Rechtschreibung. Bei Geometrie- oder Zuordnungsfehlern wird der Prompt nachgeschärft und frisch in 2K neu generiert (kein `1K`-`Überarbeiten`).
3. **Gate H (Menschliche Endabnahme):** Hash-gebundene Freigabe (`humanApproved` auf `assetSha256`) in `comic-qa.json`.

## Verlustfreie Extraktion, DIN-A4-OER-PDF-Generierung & Deployment

```bash
# Verlustfreies 1512x2688-PNG aus einem heruntergeladenen Gemini-Notebook-PDF extrahieren:
python3 scripts/deploy_comics.py --extract-pdf ~/Downloads/Beispiel.pdf --out curricula/US/MIT_OCW/18.06-aligned/comics/u1/u1-02-matrix-form.de.png

# Alle freigegebenen 2K-PNGs nach app/public/comics/linear-algebra/u1/ synchronisieren
# und daraus automatisch die 14 durchsuchbaren 1-Seiten-DIN-A4-OER-PDFs (*.oer.pdf) samt QR-Code erzeugen:
python3 scripts/deploy_comics.py
```
