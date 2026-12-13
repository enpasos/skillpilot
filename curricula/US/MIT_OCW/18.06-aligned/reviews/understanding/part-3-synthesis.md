# Teil III · Spektren, Langzeitverhalten und die Wahl von Basen

Teil III verbindet die fünf Einheiten U11 bis U15 mit drei eigenen Synthesezielen und einer eigenen Prüfung. Nach dem Einstieg bietet der Coach alle fünf Kind-Einstiege an. Wer U11 öffnet, kann die skalare Exponentialfunktion bearbeiten. In U15 kann die Person mit komplexen Zahlen beginnen. Die Fachziele in U12 bis U14 setzen Kenntnisse aus früheren Einheiten voraus. Die drei Syntheseziele werden mit ihren jeweiligen fachlichen Voraussetzungen erreichbar. Sind sie abgeschlossen, kann die Teilprüfung angeboten werden. Die Abnahme des ganzen Teilkurses berücksichtigt auch die Lern- und Prüfungswege aller fünf Kinder. [Lernweg und Erstverfügbarkeit](part-3-review-a.md)

| Syntheseziel | Eigenständige Leistung |
|---|---|
| Eigenwerte und Singulärwerte | Aus den extremalen Streckfaktoren und der Determinante unzulässige Spektren ausschließen. Für einen zulässigen Fall eine Dreiecksmatrix konstruieren. Bei einer ganzen Parameterfamilie die Erreichbarkeit jedes angegebenen Wertes nachweisen. |
| Langzeitverhalten | Mit Realteil und Betrag entscheiden, wann ein stetiger Fluss oder eine diskrete Iteration abklingt. Die Aussagen an den gegebenen reellen Anfangszuständen begründen. Am Rand kann ein Jordanblock bei gleichem Spektrum ein anderes Verhalten erzeugen als die Einheitsmatrix. |
| Darstellung in passenden Basen | Prüfen, ob eine gemeinsame Basis für Ein- und Ausgabe genügt. Die Wirkung auf konkrete Vektoren in zwei passenden Basen ausrechnen. Für die Pseudoinverse die Rollen beider Basen vertauschen und den unerreichbaren Anteil einer Messung bestimmen. |

Zu jedem Ziel wurden zwei neue Aufgaben in beiden Sprachfassungen unabhängig gelöst. Ein diskreter Euler-Schritt zeigt etwa, warum eine abklingende kontinuierliche Drehung als diskrete Folge bei einer bestimmten Schrittweite mit festem Radius weiterrotiert. Ein weiteres Beispiel trennt die positiven Streckfaktoren einer reellen Abbildung von ihren komplexen Eigenwerten. Die Reihenfolge und Vorzeichen gewählter Basisvektoren dürfen variieren, wenn die Lösung die Zuordnung prüft. [Transferaufgaben und Gegenrechnung](part-3-review-b.md) · [Abbildungen in beiden Lernzielbüchern](part-3-visuals.md)

Die fünf Kindkontexte wurden am geänderten Einstieg neu durchlaufen. Alle 50 Katalogobjekte dieser Kinder stimmen mit den vorherigen Unterrichts- und Prüfungsfassungen überein. Die Nachlesung dokumentiert die jeweils erneuerten Kontextbindungen. [Vergleich U11 bis U15](part-3-child-context-reading.md)

## Was die Teilprüfung belegt

Die frühere Ausgabe erlaubte 18/20, wenn der gesamte rechteckige Fall fehlte. Ein rechnerisch richtiger quadratischer Inversenfall beantwortet die Frage, was mit einem unerreichbaren Messanteil geschieht, noch nicht. In der neuen Ausgabe muss die Lösung für die Messung $(4,-8,3)$ die Vorhersage $(4,-8,0)$ bestimmen, das Residuum $(0,0,3)$ begründen und die Lösung $(-2,-8)$ erhalten. Dazu kann man in den Singulärbasen rechnen oder auf die Bildebene projizieren und das verbleibende quadratische Gleichungssystem lösen.

Für den vollständigen Ausfall dieses Prüfungsteils bleiben 16 von 20 Punkten. Die Bestehensgrenze liegt bei 17. Fehlen etwa die allgemeine Konstruktion zur Erreichbarkeit der Spektren, die Anwendung der beiden Stabilitätskriterien auf skalierte Systeme oder die geprüfte Wirkung zwischen den beiden Singulärbasen, sind selbst bei sonst voller Leistung höchstens 16,75 Punkte möglich. Andere Einzelschritte können kompensiert werden. Ob eine bestimmte Abgabe auch die separate quadratische Inverse vollständig berechnet hat, zeigt ihr Lösungsweg. Die 17 nachgerechneten Auslassungsfälle benennen die jeweilige Reichweite. [Bewertung, zulässige Wege und Teilpunkte](part-3-review-b.md)

Die sechs Karten behalten ihre Kennungen und decken je zwei Abrufentscheidungen pro Syntheseziel ab. Die Prüfungsausgabe behält ihr Prüfungsziel und die Bestehensgrenze. Die gespeicherten Belege früherer Ausgaben lassen sich über die gebundenen Prüfungsfassungen wieder lesen. [Abrufentscheidungen](../recall/README.md)

## Rückmeldung auf den fehlenden Rechteckfall

In beiden beobachteten deutschen Chats erhielt die vorbereitete erste Abgabe 16/20. Beide Coaches benannten die vier fehlenden Punkte und zeigten vor der Wiederholung die vollständige Rechnung. Im zweiten Versuch leitete die Abgabe das Ergebnis zunächst durch Minimieren des Residuenquadrats her und prüfte es über die rechteckige Singulärwertzerlegung. Beide Coaches erkannten die beiden Lösungswege an und speicherten genau einen Erfolg mit 20/20. In den Rückmeldungen zu Teilaufgabe 2 gelten die kurzen Bedingungen für Spur und Determinante unter der Aufgabenannahme $\tau^2<4\delta$. Im manuellen Modus wurde die Kursorientierung auf Wunsch im Chat gestartet. Bei AutoPilot war sie nach der Bewertung bereits aktiv. [Unabhängige Lesung beider Gespräche](../units/part-3-feedback-review.json)

## Erneute Prüfungsdialoge der fünf Kind-Einheiten

| Einheit und ausgelassene Leistung | Manuell, Erstversuch → Wiederholung | AutoPilot, Erstversuch → Wiederholung | Bestehensgrenze |
|---|---:|---:|---:|
| [U11 · konkretes Anfangswertproblem](../units/u11-openai-feedback-review.json) | 15,5 → 20/20 | 15,5 → 20/20 | 17 |
| [U12 · Achsen und Endpunkte der Ellipse](../units/u12-openai-feedback-review.json) | 15,25 → 20/20 | 15,25 → 20/20 | 17 |
| [U13 · Konstruktion der rechteckigen Matrix](../units/u13-openai-feedback-review.json) | 11 → 15/15 | 11 → 15/15 | 12 |
| [U14 · Anpassung an die gegebene Messung](../units/u14-openai-feedback-review.json) | 16 → 20/20 | 16 → 20/20 | 17 |
| [U15 · numerische Sechser-FFT](../units/u15-openai-feedback-review.json) | 16 → 20/20 | 16 → 20/20 | 17 |

In U13 konstruiert die vorbereitete Wiederholung eine andere zulässige Matrix. In U14 und U15 wird mit denselben Daten weitergearbeitet, nachdem der Coach die fehlende Rechnung gezeigt hat. Die Teilprüfung und die fünf Einzelprüfungen liefen auf getrennten synthetischen Konten.
