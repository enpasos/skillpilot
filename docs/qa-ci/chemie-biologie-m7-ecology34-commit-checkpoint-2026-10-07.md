# Chemie/Biologie M7: aktueller Commit-Zwischenstand vom 7. Oktober 2026

Auf Nutzerwunsch werden die integrierten Ergebnisse zu einem commitfähigen
Zwischenstand zusammengeführt. Es werden keine weiteren Fachpakete begonnen.
Chemie und Biologie bleiben **M6**; `CQR-303` und M7 sind wegen der fehlenden
Gesamtabdeckung noch offen. Mathematik und Physik behalten ihr maschinelles M7.
Menschliche Prüfung, Freigaben und Erprobung bleiben gesonderte Release-Gates.

## Aktuelle IDs und strenge Schnittmenge

Der tatsächlich abgeschlossene [zentrale Fünf-Gate-Bericht](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/biologie-ecology20b-twelve-reviewed-active-integration-root-v1/active-after-twelve-central.actual.json)
endet mit **Exit 0 und null Bindungsblockern**. Die JSON-Datei wurde erst nach
Prozessabschluss, erfolgreichem Parsen und ID-genauer Schutzprüfung atomar an
den dauerhaften Nachweispfad übernommen. Ein bestandener Check ersetzt keine
fehlende fachliche Abdeckung.

| Fach | Streng abgeschlossen | Anteil | Offen | D | P | A | M | V |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mathematik | 807/807 | 100,0 % | 0 | 807 | 807 | 807 | 807 | 807 |
| Physik | 478/478 | 100,0 % | 0 | 478 | 478 | 478 | 478 | 478 |
| Chemie | 173/378 | 45,8 % | 205 | 173 | 173 | 201 | 378 | 359 |
| Biologie | 134/391 | 34,3 % | 257 | 134 | 134 | 391 | 391 | 134 |

D = zwei unabhängige Beschreibungsreviews mit aufgelösten Befunden;
P = aktuelle positive-understanding-evidence-v2-Nachweise;
A = semantische Atomarität; M = Memory-Entscheidung und erforderliche Karten-/Sichtbarkeitsprüfung;
V = aktuelle maschinelle Bildfreigabe. Nur die Schnittmenge zählt.

## Geprüfte Integrationen und Nettozuwachs

Das geprüfte [Chemie-Viererpaket](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-four-reviewed-active-integration-checks-technical-20261007-v1/checks/current-strict-progress-and-preserved-ID-sets.actual.json)
erweitert seinen tatsächlichen lokalen Ausgangsstand von 169 auf 173 um
**vier neue fachliche Abschlüsse**. Die zusätzlich wiederhergestellte
D-Kontextbindung `d2cc…` zählt keinen neuen strengen Abschluss.

Die jüngsten Biologiepakete erweitern den tatsächlich nachgewiesenen lokalen
100er-Ausgangsstand um **34 neue fachliche Abschlüsse**:

| Paket | Vorher → nachher | Neue fachliche Abschlüsse | Zusätzlich gezählte wiederhergestellte Bindungen |
| --- | --- | ---: | ---: |
| [Ökologie20](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/biologie-ecology20-reviewed-active-integration-root-v1/package-strict-progress-and-terminal-checks.actual.json) | 100 → 120 | 20 | 0 |
| [Zellzyklus/Evolution2](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/biologie-cellcycle-evolution-two-reviewed-active-integration-root-v1/package-strict-progress-and-terminal-checks.actual.json) | 120 → 122 | 2 | 0 |
| [Weitere Ökologie12](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/biologie-ecology20b-twelve-reviewed-active-integration-root-v1/package-strict-progress-and-terminal-checks.actual.json) | 122 → 134 | 12 | 0 |

Beim jüngsten Zwölferpaket bleiben 462 andere ganze Ziele, 379 andere ganze
Buchseiten und alle bisherigen 122 strengen Abschlüsse erhalten. Die echten
unabhängigen A-/B-Endprüfungen, nativen D-/P-Validierungen und aktuellen
Bildfreigaben sind versiegelt. Die zwölf PNGs liegen bytegleich im Curriculum,
Frontend und Backend. Die Registry ergänzt ausschließlich die geprüften
Biologie-D-/P-Nachweise; die sieben offenen Chemiepakete im Ledger bleiben
unverändert. Acht weitere Ökologie-Quellen-Grenzfälle bleiben HOLD.

Eine frühere gültige D-Bindung des Biologie-Potentialziels `11675f1a…` wurde
durch die tatsächlich geprüfte BY-LK-Prüfungsroute wiederhergestellt. Das
ergab **keinen neuen strengen Abschluss** und wird getrennt von den 34 neuen
fachlichen Abschlüssen geführt.

## Technische Schutzreparatur

Die Memory-Konfigurationssuche berücksichtigt gültige aktive Nachfolger aus
der zentralen Registry. Die Geltung von Memory-Unterstützungszielen folgt den
tatsächlich fertig kompilierten Herkunftszielen auch nach Voraussetzungsschluss.
Erforderliche Sichtbarkeitsprüfungen können durch einen Nachfolger nicht
abgeschwächt werden. Die zugehörigen Regressionstests prüfen diese Risiken.

Drei veraltete Informatik-Memory-Geltungsbindungen wurden exakt aus ihren
bereits gültigen Herkunftszielen wiederhergestellt. Ganze Texte, Karten und
Reviewnachweise bleiben unverändert. Diese notwendige
[Schutzreparatur](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/memory-final-origin-protected-binding-restoration-technical-root-v1/technical-bindings-terminal-checks.actual.json)
erhält Informatik-M6 und zählt **null neue fachliche Abschlüsse**. Alle neun
geschützten Reifegrad-Untergrenzen bestehen; die Qualitätsgrenzen bleiben
unverändert.

## Gesicherte offene Kandidaten

- **Human20:** 20 ganze aktuelle Ziele und 40 vollständige DE/EN-Fälle mit
  P20-Nachweisen; vier gezielte Wissenschafts-/Sprachbefunde sind in fünf
  ganzen Fällen korrigiert und unabhängig nachgeprüft. Die ersten Prüfstände
  bleiben unverändert erhalten. Es liegen Bilder für 13 von 20 Zielen vor,
  darunter unverändert archivierte Fehlversuche. Zwei vorhandene Kandidaten
  haben noch belegte Richtungs-/Kreislauffehler. Die tatsächliche Prüfung aller
  finalen Bilder bei 360/680 Pixeln und im Buch sowie native D/P/V-Abschlüsse
  bleiben offen. [Bildautor-Checkpoint](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/goal-visualization-review/biologie-human20-current391-image-author-root-20261007-v1/inert-image-author-commit-checkpoint.actual.json): **strenger Zuwachs 0**.
- **Flora/Fauna20:** 20 ganze aktuelle Ziele, 40 vollständige gemeinsame DE/EN-Fälle
  und zwei ausdrücklich bedingte Fischwahlfälle. Native P20/A20 sowie die
  erforderlichen unveränderten Blütenkarten, Herkunftsziele und Decksichtbarkeit
  bestehen. Der [Autorkandidat](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/biologie-flora-fauna20-current391-author-v1/author.current-whole-text-P20-source-AM.first.freeze.json)
  hat noch keine Bilder oder unabhängigen D/P/V-Abschlüsse: **strenger Zuwachs 0**.
- **Chemie B008:** regionale Quellen-/Operatorpakete bleiben begrenzte inaktive
  Kandidaten. Partial-Komponenten und Navigation schließen keine ganzen
  ursprünglichen Quellpflichten. Nach SH v19 bleiben 43 regionale Facetten,
  BY-/ST-Grenzfälle und acht betroffene alte Kontextbindungen offen. Die
  angefangenen SL- und NI-/SH-Lektüren sind als unvollständige Arbeitsstände
  dokumentiert; es gibt keine aktive B008-Integration.

Alle neuen Bildkandidaten sind freundliche Comic-PNGs in nativer Größe
1672 × 941 Pixeln. Erzeugung ist keine Freigabe. Gute vorhandene Bilder bleiben
erhalten. E1/G1 mit `ai_candidate`/`needs_human_review` behauptet weder echte
Lernendenleistung noch menschliche Prüfung. Ganze offizielle Quellenkopien
bleiben lokale Lese-Caches; portable eigene Quellenreceipts sichern die
Prüfbarkeit ohne solche Volltexte neu als Nachweise zu committen.

## Maschinenprüfungen und Übergabe

Die terminalen Prüfergebnisse und verbleibenden Grenzen werden im
[Abschlussprotokoll](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-biologie-ecology34-commit-checkpoint-root-v1/final-machine-checkpoint.actual.json)
festgehalten. Buch- und Inventarableitungen werden aus den aktuellen
geprüften Eingängen erzeugt; ihre technische Neubindung behauptet keinen
zusätzlichen fachlichen Review.

Der Application-Build mit allen vier Buchprüfungen, TypeScript und Vite sowie
die Artefaktprüfungen sind bestanden. Die gezielte Backend-Nachprüfung besteht
mit zwei vorhandenen Tests, einschließlich aller 112 G8-/G9-Prüfungen im
Additional-M6-Test. Der frühere bestandene Vollsuite-Lauf mit 2.300 Tests bleibt
als früherer Prüfstand erhalten und wird nicht als frischer Vollsuite-Lauf
ausgegeben. Die sechs Informatik-Zählerkorrekturen folgen exakt den tatsächlich
geprüften Memory-Zielmengen; Produktivcode und Qualitätsgrenzen ändern sich
dabei nicht.

Der zusätzliche Audit der **unveränderten** Frontend-Abhängigkeiten meldet
28 Befunde (6 niedrig, 8 mittel, 13 hoch, 1 kritisch). Installierter Stand und
unveränderte Lockdatei stimmen überein. Sicherheits- und Dependency-Upgrades
sind nicht Teil dieses Curriculum-QS-Zwischenstands; der Befund wird nicht als
grüner Audit ausgegeben. Ein neuer GitHub-CI-Lauf ist erst nach Commit/Push
möglich und wird durch lokale Prüfungen nicht behauptet.

Als Nächstes sind die offenen Human20-Bilder und nativen unabhängigen
Abschlüsse zu vervollständigen, Flora/Fauna20 unabhängig zu prüfen und die
begonnenen Chemiepakete anhand ihrer konkreten offenen Quellen-/Gatebefunde
fortzusetzen. Dieser Zwischenstand ist kein M7-Gesamtabschluss und keine
menschliche Releasefreigabe. Die [älteren Arbeitsstände](chemie-biologie-m7-commit-checkpoint-2026-10-07.md)
bleiben historische Momentaufnahmen.
