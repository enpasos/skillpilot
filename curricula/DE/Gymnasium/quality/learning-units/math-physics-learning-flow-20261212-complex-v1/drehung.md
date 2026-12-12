# Kann man den Drehsinn an der Höhe erkennen?

Diese Transferaufgabe verbindet die Polarform mit dem Modell einer periodischen Bewegung. Wer den Punkt zu einem festen Zeitpunkt berechnet, hat eine Zahl umgerechnet. Wie sich diese Zahl über die Zeit verändert, braucht eine eigene Begründung.

## Einordnung

[Hessen, Q4.3, S. 52](../../../input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf#page=52) nennt die Darstellung mit $\omega t$. [Bayern, Vertiefungskurs M12, Modul 1](../../../input/BY/raw/Gymnasium_Mathematik_Jgst_12_Vertiefungskurs.pdf#page=1) verlangt einen begründeten Wechsel der Darstellung. [Berlin, Zusatzkurs ma-Z8, S. 34](../../../input/BE/upper-secondary/rahmenlehrplan-mathematik_go-teil-c.pdf#page=36) nennt ausdrücklich die Zeitentwicklung mit beliebigem Anfangswert. Dieser Zusatzkurs liegt außerhalb der gemeinsamen GK- und LK-Standards. Seine frühere Teilzuordnung begründet keine allgemeine Pflicht.

**Voraussetzungen.** Der Darstellungswechsel (`4f64f771`), die geometrische Multiplikation (`a7fb1a7a`) und die Deutung periodischer Modelle (`56fba457`) sind vor der Aufgabe zu prüfen. Sind sie noch offen, kann der Coach jeweils dort ansetzen. Die folgende Probe ist ein Entwurf für den Chat. Sie ist keine neue Katalogprüfung und überträgt keinen Lernstand.

## Aufgabe für Lernende

Ein Sensor beobachtet einen Leuchtpunkt. Die waagerechte Koordinate ist der Realteil, die Höhe der Imaginärteil. Die positive reelle Achse zeigt nach rechts. Für die Zeit $t$ in Sekunden gilt

$$
z(t)=2i\,e^{-i\pi t/3}.
$$

1. Wo startet der Punkt? Wo ist er nach einer Sekunde und nach anderthalb Sekunden? Wähle eine Darstellung, mit der du die Orte begründen kannst.
2. In welche Richtung läuft er? Nach welcher Zeit erreicht er zum ersten Mal wieder den Startpunkt? Begründe beides aus dem Modell.
3. Ein zweites Modell hat denselben Anfangswert und das entgegengesetzte Vorzeichen im Exponenten. Der Sensor zeichnet nur die Höhe auf. Kann er entscheiden, welches Modell vorliegt? Begründe deine Antwort für den gesamten Verlauf. Gib eine zusätzliche Messung an, die die Modelle unterscheidet.

Bei einer Pause nach Aufgabe 2 hält der Coach fest, welche Begründung schon vorliegt. Beim Wiedereinstieg nennt er die noch offene Frage und das Modell. Die Antwort auf die Sensorfrage bleibt bei den Lernenden.

## Nur für die Auswertung

| Leistung | Woran sie erkennbar ist |
| --- | --- |
| Lage | $2i$ hat Betrag 2 und Anfangswinkel $\pi/2$. Für die Winkel $\pi/2-\pi t/3$ ergeben sich $2i$, $\sqrt{3}+i$ und $2$. Eine Rechnung mit Sinus und Kosinus ist gleichwertig. |
| Verlauf | Bei jedem Schritt von einer Sekunde nimmt der Winkel um $\pi/3$ ab. Die Bewegung läuft im Uhrzeigersinn. Der erste volle Umlauf dauert $2\pi/(\pi/3)=6$ Sekunden. |
| Messgrenze | Für beide Vorzeichen gilt $\operatorname{Im}(2i\,e^{\pm i\pi t/3})=2\cos(\pi t/3)$. Gleiche Höhen zu einzelnen Zeitpunkten genügen als Begründung noch nicht. Die waagerechten Koordinaten nach einer Sekunde sind $\sqrt{3}$ und $-\sqrt{3}$. |

Die drei Leistungen getrennt festhalten. Die selbstständige Übertragung ist erst sichtbar, wenn die Person beide Höhenverläufe begründet vergleicht und eine trennende Messung angibt. Ein Hinweis oder eine bereits gezeigte Lösung zählt für diesen Versuch als Hilfe.

**Neue Gegenprobe nach Hilfe.** Der Punkt startet bei $3$ und bewegt sich nach $3e^{\pm i\pi t/4}$. Diesmal misst der Sensor nur die waagerechte Koordinate. Die Person soll selbst entscheiden, ob sie den Drehsinn bestimmen kann und welche Messung helfen würde. Hier stimmt $3\cos(\pi t/4)$ in beiden Modellen überein. Nach zwei Sekunden sind die Höhen $3$ und $-3$. Das bloße Wiederholen der früheren Zusatzmessung würde scheitern.

**Grenze des Modells.** Der Vergleich betrifft zwei vorgegebene Drehraten. Selbst vollständige Punktmessungen im Sekundentakt bestimmen eine beliebige unbekannte Drehrate nicht eindeutig. Bei $-\pi/3$ und $5\pi/3$ rad/s unterscheiden sich die Winkel nach jeder ganzen Sekunde um ganze Umläufe.
