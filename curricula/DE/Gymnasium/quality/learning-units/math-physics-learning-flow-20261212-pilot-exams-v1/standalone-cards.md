# Wann wird die erste Karte im Mathematikpaket frei?

Wer mit einem leeren Kartenkasten beginnt, soll eine Frage erst sehen, wenn ein zugehöriges Verständnisziel erreicht ist. Als Gegenprobe zählen hier alle fachlichen Ursprünge, aber die Person hat noch keinen bestanden. Nach dem Bestehen aller Ursprünge müssen alle 70 Mathematikkarten freigegeben sein. Die Messung erfolgt pro Sprache und vor der Entnahme bereits geprüfter Karten.

| Eingabe | Zu Beginn freigegeben | Warum |
| --- | ---: | --- |
| Quelldateien | 0 von 70 | Jede Karte benennt ihre fachlichen Ursprünge. |
| Lokaler Paketbau zu [#465](https://github.com/enpasos/skillpilot/pull/465) | 70 von 70 | Das ältere Paketformat verliert das Feld mit den Ursprüngen. Der Kartenleser behandelt die Karten wie Karten ohne fachliche Bindung. |
| Lokaler Paketbau zu [#466](https://github.com/enpasos/skillpilot/pull/466) | 62 von 70 | Die acht Karten zu komplexen Zahlen tragen zusätzlich geprüfte Verweise in ihren Tags. Diese Verweise erreichen den Kartenleser. |
| Korrigiertes Modell für [#192](https://github.com/enpasos/skillpilot/issues/192) | 0 von 70 | Alle sechs Decks behalten ihre fachlichen Verweise in beiden Sprachen. Nach dem Bestehen aller Ursprünge sind jeweils 70 von 70 Karten frei. |

## Auswahl und Freigabe getrennt prüfen

Der [Paketvertrag](../../../../../../contracts/memory-deck/v2/README.md#packages) unterscheidet zwei Fragen. Die Freigabe hängt vom fachlichen Ursprung ab. Ein Auswahlfilter sucht dagegen nach den Tags, die beim Erstellen des Decks gesetzt wurden. Würde ein ergänzter Verweis zugleich als Auswahlmerkmal zählen, könnte dieselbe Übung im Paket mehr Karten enthalten als in der Quelle.

- Der [Vergleich der Paketkarten](../../../../../../app/scripts/testPackageCardSelection.ts) liest die tatsächlich erzeugten Kartendateien. Er vergleicht Reihenfolgen, die verwendeten Auswahlfilter, die Suche nach Ursprung und denselben Verweis als möglichen Filter. Für die Quellen und das geprüfte Modell stimmen alle zwölf Deckdateien mit zusammen 140 Karten überein.
- Der [Test des Kartenlesers und bisheriger Belege](../../../../../../backend/src/test/java/com/skillpilot/backend/service/ChampionPracticeFingerprintTest.java) unterscheidet einen fehlenden, einen leeren und einen bestehenden Satz von Tags. Der Vergleich mit den zwölf früheren Paketdateien ergab für beide Belegfassungen 24 unveränderte Prüfsummen. Eine selbst vergebene Markierung bleibt Teil des Belegs.
- [Compiler und Validator](../../../../../../scripts/test_package_card_origins.py) weisen unter anderem ausgelassene, zusätzliche oder vertauschte Karten sowie abweichende Ursprünge einer Übersetzung zurück. Beim Kurswechsel gilt weiter die [fachliche Entscheidung zu den Einheitswurzeln](../math-physics-learning-flow-20261212-complex-v1/cards.md). Entfällt dieser Ursprung im GK, zählen sieben Karten. Im LK zählen acht.

Der [Vergleich der Karten im Paket](../../../../../../app/scripts/testPackageCardSelection.ts) läuft in der regulären [Paketprüfung der CI](../../../../../../.github/workflows/ci.yml) nach dem Modellbau und zusätzlich im vollständigen Paketlauf. In der lokalen Gegenprobe stimmten Auswahl und Ursprünge aller 140 Sprachfassungen überein. 29 Backendfälle prüften unter anderem Freigaberegeln, gespeicherte Kartendaten und den Aufruf der Einheitsprüfung in einer Physiksitzung. Eine unabhängige KI-Prüfung deckte die ursprüngliche Abweichung im Auswahlfilter der App auf. Beim erneuten Vergleich über 69 Deckdateien stimmte die Auswahl auch für einzeln abgefragte Zielverweise überein.

## Gegenprobe mit dem installierten Paket

Der lokale vollständige Paketlauf prüfte zwei übereinstimmende Modellbauten und das daraus erzeugte Mathematikarchiv (SHA-256 `ad36f4a97d8c40ede2c6ab48d6947cafd6077b2c416bb17876c35f768e32a5ee`). Der Kartenleser prüfte alle 288 Kombinationen aus einer Karte und einer Teilmenge ihrer Ursprünge. Die zwölf Deckdateien der ZIP stimmten mit beiden Modellen überein.

Der [Test einer Sitzung](../../../../../../scripts/package_consumer_smoke_http.py) verwendet nur das installierte Archiv. Die Lernperson kann das Deck vor dem Einstieg und direkt danach auch per Kennung nicht öffnen (HTTP 409). Erst wenn sie das Ziel zu Verschiebungen erreicht hat, erhält sie genau die Frage `math_seki_displacement_composition`. Eine zu frühe Freigabe und ein zu früher Start per Kennung lassen die Prüfung scheitern.

Alle 15 Prüfungen des Paketbetriebs bestanden. Die abschließende Bewertung hält die Weitergabe bis zur Rechteprüfung gesperrt (`REDISTRIBUTION_REVIEW_REQUIRED`). Diese Messung gilt für das genannte lokale Archiv. Bereits ausgelieferte Archive bleiben unverändert. Eine Erprobung mit Lernenden steht aus.
