# Wo der Berliner Grundkurs die zweite Ableitung braucht

„Wozu brauche ich das?“ Wer im Grundkurs Hoch- und Tiefpunkte mit der zweiten Ableitung untersucht, bereitet einen späteren Vergleich vor. Dort soll die Person notwendige und hinreichende Bedingungen für Extrem- und Wendestellen unterscheiden. Dazu fehlt nach dieser Übung noch die Arbeit an Krümmung und Wendestellen.

## Ein offener Kurs als Gegenprobe

Die erste Gesprächsprobe konzentrierte sich auf zwei Ziele und gab das übrige Vorwissen vor. Damit zeigte sie, dass man im Chat weiterlernen kann, sobald die passende Aufgabe angeboten wird. Ob die betreffende Vorbereitung im offenen Kurs überhaupt auftaucht, blieb ungeprüft.

Im [zusätzlichen Gesprächsfall](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsChatIntegrationTest.java) bringen Lernende nur die fachlichen Voraussetzungen des Kriteriums mit. Die beiden Einstiege absolvieren sie im Chat. Beim Beginn der neuen Sitzung ist kein Ziel aktiv und kein enger Fokus gesetzt. Die übrigen Themen bleiben offen. Die automatische Wahl wird für diese Sitzung einmal ein- und einmal ausgeschaltet.

| Beobachtung | Konsequenz für den Lernweg |
| --- | --- |
| Unter 112 möglichen Zielen fehlte das Kriterium zunächst in der kurzen Auswahl. | Die Auswahl berücksichtigt den **ausdrücklichen Lernort** der Vorbereitung. In beiden Durchläufen stand sie an Stelle 12 von 20. Das ist eine Beobachtung für diesen Lernstand, keine feste Rangvorgabe. |
| Der gleiche Verweis kann weiter vorn bloß das benötigte Vorwissen verzeichnen. | Nur ein `goalEntry` mit `acquisitionPlacement` im passenden Kursabschnitt zählt als Lernort. Die übrigen Kursziele behalten ihre relative Reihenfolge. |
| Bei eingeschaltetem AutoPilot wählte das Backend ein anderes offenes Ziel. | Die Person konnte das Kriterium beim Namen wählen. Ein neuer Chat auf Englisch setzte am selben Ziel mit derselben Übung fort. |
| Nach dem Kriterium war der Vergleich noch gesperrt. | Der Coach erklärt den Nutzen der Vorbereitung. Er verspricht keine unmittelbare Fortsetzung mit dem genannten Kursziel. Prüfungen, Kartenstapel und Orientierungen im Belegpfad schließen diese Erklärung aus. |

Der [Kurswechseltest](../../../../../../backend/src/test/java/com/skillpilot/backend/service/CourseTaskScopeIntegrationTest.java) prüft den Wechsel von GK zu LK und zurück. Im GK ist das Kriterium eine Vorbereitung. Im LK ist es ein reguläres Ziel mit eigener Prüfung. Die bereits gespeicherte Leistung bleibt erhalten und die hinzukommende Prüfung bleibt offen.

## Drei Übungen aus Fall A

Für die [erste Gesprächsprobe](../math-physics-learning-flow-20261211-v1/fall-a.md) gab es eine feste Reihenfolge. Im offenen Kurs müssen die Übungen auch einzeln funktionieren.

- **A1** fragt am Wasserstand nach der mittleren und der momentanen Änderungsrate. Die Messwerte in Teil 2 lassen den selbst zu berechnenden ersten Wert aus. Das Material liegt in [Berlin](../../../materials/mathematik/be-q1-rates-and-derivatives.json) in den GK- und LK-Sichten mit Oberstufe und in [Hessen](../../../materials/mathematik/he-sekii-e2-rates-of-change.json) in den beiden reinen Oberstufensichten ohne festgelegte Dauer.
- **A2** verwendet in Berlin eine eigene Messreihe. Wer die Übung zuerst erhält, erfährt daraus keine Antwort zu A1. Zum Punkt mit Steigung null gehört eine Aussage über die Änderung des Wasserstands. Welchen Stand das Wasser dann erreicht, bleibt offen.
- **A4** stellt im [Berliner GK](../../../materials/mathematik/be-gk-extrema.json) zwei andere Funktionen gegenüber als die ursprüngliche Übung. Die Gegenprobe ist für einen späteren Kurswechsel wichtig. Die Teile D und E der LK-Prüfung `65cfab82` verwenden die ursprünglichen Funktionen. Die getrennte Transferaufgabe A5 bleibt zurückgehalten.

Der Coach zeigt am aktiven Ziel die Aufgabe und Kriterien für eine eigenständige Antwort. Der Abruf liefert weder Musterlösung noch Tipp. Eine Übung löst keine Prüfungsgutschrift aus. Ob Lernende das Verfahren selbstständig wählen und ihre Wahl überzeugend begründen, muss mit Lernenden erprobt werden.

## Wo eine zusätzliche Übung Prüfungen verschieben würde

Der [Nachweis zur Materialliste](material-registry-successor.actual.json) hält fest, welche drei Einträge hinzukommen. Der Test rekonstruiert die beiden vorigen Fassungen mit 13 und zwei Physikmaterialien bytegenau. Beide Freigaben zur Planung bleiben unverändert.

Eine Materialbindung kann verhindern, dass eine Prüfung in ihren fachlichen Abschnitt einzieht. In Hessen hätten die ersten Fassungen die Aufgaben `728fd537` und `bc53c4e9` versetzt. Auch der gemeinsame Abschnitt E.2 wäre ungeeignet gewesen. Dort hätte die Bindung die Prüfung `296fdd9f` in die gesamte Einführungsphase verschoben. Diese Varianten wurden verworfen. Die Übertragung auf die übrigen Kursvarianten bleibt offen.

Die [Messung der Lernlandkarten](boards.actual.json) liest die Materialdateien beider Stände bei der Aufgabenplatzierung und bei der Darstellung. Sie vergleicht auch die Zuordnung der Kinder zu ihren Eltern. Die 350 Kurskombinationen haben dieselben Lernorte, 35.834 Teilansichten, 763 Rückwärtspfeile und 374 weitere Hinweise. Die [separate Kartenkastenprobe](course-cards.actual.json) bezieht sich auf 220 Profile ohne gespeicherte Leistungen. Es bleiben 276 Kombinationen von Karte und Profil mit sofortiger Freigabe und ausschließlich im anderen Kurs verorteten Ursprüngen. Jede davon braucht eine fachliche Entscheidung.

```bash
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts --pilot-exams
```

Der Vergleich verwendet die aktuelle Projektion für beide Datenstände. Er rekonstruiert keine historischen Sitzungen. Die Chat-Prüfung mit Pause nutzt den Claude-Adapter. Für ChatGPT ist die Darstellung des Zwecks im Kontext separat geprüft. Die Fälle simulieren Leistungen und sind keine Erprobung mit Lernenden.

## Welche Karte darf der Chat prüfen?

Im hessischen Physik-LK berechnet die Person zuerst die Einzelimpulse und den Gesamtimpuls zweier Gleiter. Dadurch wird genau eine Karte frei. Auch wenn nur diese eine Karte bereitliegt, muss der Coach beim Start der Einheitsprüfung das jüngste Angebot verwenden. Die Person muss dazu weder den Namen ihrer Einheit noch eine technische Kennung kennen.

Der [lokale Physikfall P3](../../../../../../backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java) stellt den Übergang nach dem Üben nach. Der ChatGPT-Adapter erhielt früher allein mit der Sitzung eine Kartenprüfung. Das umging die Prüfung des Lernstands aus [#230](https://github.com/enpasos/skillpilot/issues/230). Jetzt weist er die unvollständige Anfrage zurück. Dasselbe Angebot funktioniert danach mit der veröffentlichten Einheit und dem zugehörigen Stand. Die Person beantwortet die Frage, der Kartennachweis wird gespeichert und das Verständnisziel behält seinen bisherigen Stand.

Vor und nach der Kartenprüfung stehen dieselben beiden Ziele in derselben Reihenfolge zur Wahl. In [„Impuls und Stöße“](../../../composition-views/physik/de-he-sekii-lk.view.json) hat die mittlere resultierende Kraft ihren eigenen Lernort vor der Impulserhaltung. Beide setzen die erarbeiteten Einzelimpulse voraus. Die Reihenfolge im Angebot lässt offen, welches der beiden Ziele die Person wählt.

Der [Adaptertest](../../../../../../backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java) prüft fehlende Angaben, einen veralteten Stand und eine abweichende Einheit. Ein bereits aktives Lernkartenziel hat seine eigene Prüfung und kann weiterhin allein mit der Sitzung gestartet werden. Die Übergangsregel für ältere Claude-Clients bleibt bestehen. P3 läuft mit einem lokalen Backend. Die Bedienung in einem externen Client und die Erprobung mit Lernenden stehen aus.
