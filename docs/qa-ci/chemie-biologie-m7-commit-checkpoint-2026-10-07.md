# Chemie/Biologie M7: Commit-Zwischenstand vom 7. Oktober 2026

Der Auftrag ist auf einen commitfähigen Zwischenstand begrenzt. Chemie und
Biologie bleiben bei **M6**; `CQR-303` und M7 sind noch offen. Mathematik-M7
und Physik-M7 bleiben geschützte Untergrenzen. Menschliche Prüfung, Freigabe
und Erprobung werden durch diesen maschinellen QS-Stand nicht behauptet.

## Aktueller strenger Stand

Der vollständig abgeschlossene
[zentrale Fünf-Gate-Bericht](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-biologie-current-commit-checkpoint-root-v1/current-stable-central-five-gate.actual.report.json)
besteht mit **Exit 0 und null Bindungsblockern**. Die
[tatsächliche Terminalquittung](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-biologie-current-commit-checkpoint-root-v1/current-stable-central-five-gate.actual.terminal.receipt.json)
belegt den Abschluss. Bestandene Validatoren bedeuten keine vollständige
Zielabdeckung.

| Fach | Streng abgeschlossen | Anteil | Offen | D | P | A | M | V |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mathematik | 807/807 | 100,0 % | 0 | 807 | 807 | 807 | 807 | 807 |
| Physik | 478/478 | 100,0 % | 0 | 478 | 478 | 478 | 478 | 478 |
| Chemie | 151/378 | 39,9 % | 227 | 152 | 151 | 201 | 378 | 355 |
| Biologie | 74/390 | 19,0 % | 316 | 74 | 74 | 390 | 390 | 74 |

D = Beschreibungsreviews, P = positive Understanding-Nachweise,
A = semantische Atomarität, M = Memory-Entscheidungen, V = Bildfreigaben.
Es zählt ausschließlich deren Schnittmenge an den aktuellen Ziel-IDs.

Das zuvor versiegelte
[Chemie-25-Paket](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/chemie-biologie-m7-twenty-five-current-chemistry-continuation-2026-10-07.md)
erreichte **25 neue fachliche Abschlüsse**. Der aktuelle Bildbefund öffnet
ein Ziel wieder: **Netto +24 neue fachliche strenge Abschlüsse, 0 bloß
wiederhergestellte Bindungen** gegenüber 127. Historische 152/378-Berichte
bleiben unverändert. Die ID-genaue Erhaltung der ursprünglichen 127
Chemieabschlüsse und der 74 Biologieabschlüsse wird im Abschlussprotokoll
festgehalten.

## Vier offene Bildbefunde

Die ungeeigneten aktiven Bildlinks und veröffentlichten Kopien wurden nach
der bestehenden Richtlinie zurückgezogen; die tatsächlichen Originalraster
sind mit exakten Hashes archiviert. `deferred_quality_review` bleibt offene
Arbeit. Es gibt keine neue Ausnahme, abgesenkte Grenze oder menschliche
Freigabe.

| Ziel | Konkreter offener Befund | Auswirkung |
| --- | --- | --- |
| `0bf26276…` | Zitronensaft ist mit pH 2 beschriftet, der Pfeil zeigt auf pH 3. | Bereits offen; kein Verlust eines strengen Abschlusses. |
| `a44af1fa…` | Flammenfarben werden irreführend auf gelöste Na⁺-/K⁺-Ionen übertragen. | Bereits offen; kein Verlust eines strengen Abschlusses. |
| `9751b6d8…` | Die behauptete allgemeine Zunahme von HB⁺ nach OH⁻-Zugabe folgt fachlich nicht. | Bereits offen; kein Verlust eines strengen Abschlusses. |
| `c441d9e8…` | „Gasuförmige Ionen“ ist falsch; auch der wortkorrigierte Kandidat hat bei 360 px zu kleine fachlich nötige Beschriftungen. | Ein Abschluss wieder geöffnet; aktueller Stand 151/378. |

Nachweise: [Dreier-Bildledger und Originalarchive](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/goal-visualization-review/chemie-three-current-evidenced-quality-holds-2026-10-07.md),
[c441-Bildledger](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/goal-visualization-review/chemie-c441-current-typo-and-mobile-quality-hold-2026-10-07.md)
und [aktuelle c441-/P23-Quittung](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-biologie-current-commit-checkpoint-root-v1/c441-current-quality-hold-and-positive23-routing.actual.receipt.json).

23 ganze P-Records bleiben bytegleich erhalten. Das vorbereitete
[c441-D1-Paket](https://github.com/enpasos/skillpilot/tree/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-c441-one-current-native-image-correction-preparation-v1)
ist **inert und gestoppt**: keine neue Bildinstallation, kein D1-Buchrender,
keine neuen D1-/P1-Freigaben. Der reine Drei-Link-Deltabeleg ist technische
Historie und keine fachliche Bildfreigabe. Menschliche QA-Felder bleiben
unverändert.

## Gesicherte Kandidaten, weiterhin Netto 0

- **Biologie Neuro21:** 21 Bilder sind als Autorenkandidaten vorbereitet.
  Beim ersten Siebenerpaket besitzen sechs Bilder zwei unabhängige KEEP-
  Bewertungen; die korrigierte `ce19`-Version benötigt noch ihre neue
  abschließende Doppelprüfung. Die drei Modellbilder besitzen zwei
  unabhängige KEEP-Bewertungen. Beim Elferpaket sind drei Root-A-Ersturteile
  fertig und acht offen; der versiegelte B-Erstpass bleibt bis zum eigenen
  A-Abschluss ungeöffnet. Native D/P/A/M-Teilreviews und Quellen-/Kontext-
  Vorbereitungen bleiben inert; die aktuellen finalen Bild-/Seitenbindungen
  sind noch nicht integriert.
- **Chemie20/17:** Der
  [unabhängige B-Erstpass für 17 Ziele](https://github.com/enpasos/skillpilot/tree/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-next17-native-description-positive-independent-b-v1)
  enthält D: 15 KEEP und 2 REVISE, P: 17 begrenzte KEEP mit
  `needs_human_review`. Der unabhängige A-Pass ist noch nicht begonnen.
  Drei zurückgestellte Quellenziele und zwei direkte BY-Quellenrouten
  bleiben HOLD; die drei oben genannten offenen Bilder berühren ebenfalls
  dieses Kandidatenpaket. Keine aktive Integration oder strenge Schließung.

Die ganzen aktuellen Eingänge, Originalbilder, Prompts, Versuche, Befunde
und Freezes bleiben erhalten. Gute vorhandene Bilder bleiben KEEP.
KI-Kandidaten mit E1/G1 sind keine beobachteten Lernendenleistungen und
keine menschliche Freigabe.

## Abschlussprüfungen und CI

Die abgeschlossenen lokalen Maschinenprüfungen stehen im
[RootCheckpoint `final-machine-checkpoint.receipt.json`](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-07/chemie-biologie-current-commit-checkpoint-root-v1/final-machine-checkpoint.receipt.json)
mit tatsächlichen Terminalquittungen. Bestanden sind der zentrale Bericht,
33.284 Schema-Dateien, der gebündelte Bau und die Publikationsprüfung aller
vier Lernzielbücher, Buchmodell und Quellenassertionen, aktuelle Bild-QA,
Assets und Freigabeabdeckung, Chemie-Quellenprojektion und Evidence Watch,
Layer-A-Inventar sowie Status und alle neun geschützten Reifegradgrenzen.
Auch Dokumentationslinks, Indizes, generierte Hinweise und Statusregistry
sowie die abschließende Diff-Prüfung sind bestanden und dort belegt.

Der zuletzt bestätigte main-CI-Lauf
[37519612538](https://github.com/enpasos/skillpilot/actions/runs/37519612538)
hat **8/8 grüne Jobs** für Commit
`09ac7070b7aeba7c7ea06034f45c73a9eab8ef05`. Der aktuelle lokale
Zwischenstand ist noch uncommittet und hat keinen eigenen GitHub-CI-Abschluss.

## Fortsetzung nach dem Checkpoint

1. c441 fachlich nötige Beschriftungen bei 360 und 680 px lesbar machen;
   tatsächliches PNG unabhängig doppelt prüfen. Erst danach importieren und
   genau betroffene D1-/P1-Bindungen erneut prüfen.
2. Begonnene Bio21-Bildprüfungen einschließlich `ce19` abschließen;
   anschließend finale native Seiten und betroffene D/P/A/M-Bindungen prüfen.
3. Chemie17-Befunde und direkte Quellenrouten gezielt lösen, unabhängigen
   A-Pass durchführen und nur tatsächlich geprüfte Teilumfänge integrieren.
4. An stabilen Integrationsständen vollständige maschinelle Abschluss- und
   Layer-A-Prüfungen bündeln. Keine historischen Reviews neu starten.

Human Approval, Human Trial und Release bleiben separate offene Gates.
Runtime-, Datenschutz-, Sicherheits-, Plugin- und Veröffentlichungsänderungen
sind kein Teil dieses QS-Zwischenstands; private Lernenden-, Klassen-,
Session- und Chatdaten bleiben lokal.
