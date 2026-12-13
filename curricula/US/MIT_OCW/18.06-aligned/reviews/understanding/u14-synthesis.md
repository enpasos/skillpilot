# U14 · Darstellung einer Abbildung, Signalkompression und Pseudoinverse

Eine Matrix kann dieselbe Abbildung bezüglich verschiedener Basen beschreiben. Bei der Signalkompression kann dagegen schon das Festhalten an ursprünglich gespeicherten Koeffizienten zu einer anderen Näherung führen als die neue Projektion auf denselben Unterraum. Die beiden U14-Prüfungen verlangen zu diesen Entscheidungen konkrete Rechnungen. [Geprüfte Kursausgabe](https://github.com/enpasos/skillpilot/commit/484741ee45355b24bce35dc16c02edd70d6c9ef3)

| Verständnisziel | Selbstständige Leistung |
|---|---|
| Linearität prüfen | Eine Identität für beliebige Eingaben begründet Linearität. Ein durchgerechneter Widerspruch genügt zur Widerlegung. Bilder einer Basis bestimmen die ganze Abbildung. Bei zusätzlichen Messungen muss die berechnete Abbildung auch den neuen Wert ergeben. |
| Darstellungsmatrix konstruieren | Jede Spalte enthält die Koordinaten eines Bildes in der Ausgabebasis. Beim Verketten zweier Geräte muss die Zwischenbasis passen. Bei einem Endomorphismus in ein und derselben gewechselten Basis ergibt sich die Ähnlichkeitstransformation. |
| Mit gespeicherten Koeffizienten annähern | Erlaubte Rekonstruktionen werden über den tatsächlichen quadratischen Fehler verglichen. In einer orthogonalen Basis addieren sich die Energien ausgelassener Beiträge. In einer schiefen Basis treten Kreuzterme auf. Darf man die Koeffizienten neu wählen, kann der Fehler weiter sinken. |
| Die Pseudoinverse verwenden | Das Lot auf den Bildraum liefert die bestmögliche Vorhersage. Zu ihr gehören sämtliche Urbilder, die sich um Kernvektoren unterscheiden. Das senkrecht zum Kern liegende Urbild ist eindeutig das kürzeste. |

## Lernweg

Das erste Verständnisziel verwendet Matrixräume. Seine Projektionsabbildung lässt sich als Multiplikation mit einer festen Matrix prüfen. Eine vorab abgeschlossene Einheit zur orthogonalen Geradenprojektion war dafür entbehrlich. Der Vorher-Nachher-Versuch im Coach-Chat prüfte die fehlenden Matrixräume, den neuen Einstieg mit Matrixräumen und die späteren Verwendungen. Von den 211 Kursknoten ändert sich nur für diesen Einstieg die Menge der transitiven Voraussetzungen. Der Teil-III-Vergleich der möglichen Basen benötigt weiterhin die Pseudoinverse. Der separate Vergleich von Eigen- und Singulärwerten benötigt weiterhin die Spektralverschiebung. [Unabhängige Lesung und fünf Lernwegproben](u14-review-a.md)

## Was das Bestehen zeigt

Im ersten Bogen bleiben bei unzureichend begründeter Rückkonstruktion der vollständigen Abbildung selbst mit allen anderen Punkten höchstens 16,75 von 20. Dasselbe gilt für die Darstellung der Matrixabbildung in der verlangten Zielbasis und für den konkreten Basiswechsel des ebenen Operators. Die Bestehensgrenze liegt bei 17. Ein Ansatz über die Bilder oder über ein Gleichungssystem und eine für alle Eingaben hergeleitete Formel können dieselbe Leistung zeigen.

Der zweite Bogen unterscheidet beim Rang-eins-Operator die allgemeine Umkehrung auf dem Bildraum und die Rechnung für eine bestimmte Messung. Ohne die konkrete Messrechnung samt Vergleichsurteil waren in der früheren Ausgabe 18,5 von 20 erreichbar. Nun bleiben 16. Eine mathematisch begründete Projektion mit der Geometrie der beiden Unterräume ist ebenso gültig wie eine Rechnung mit den singulären Richtungen oder den Normalgleichungen. Auf dem Kompressionsteil kann eine einzelne ausgelassene Auswahl kompensiert werden. Ohne den gesamten Kompressionsteil sind höchstens 14 Punkte möglich. Das Bestehen allein gibt noch keine Auskunft über jedes einzelne Nebenresultat. [Beide Bögen und ihre Bewertungsgrenzen](u14-review-b.md)

## Transfer und Abruf

Zwei Fälle pro Ziel wechseln die Darstellung oder die Richtung der Rechnung. Beim Gerätebeispiel erzwingen verschiedene Zwischenbasen eine Koordinatenumrechnung. Beim Kompressionsbeispiel mit höchstens einem gespeicherten Koeffizienten ist sogar der leere Beitrag besser als jede einzelne übernommene Komponente. Bei zwei vorgegebenen Projektoren bestimmt erst eine zusätzliche Messung die Verstärkung und das Vorzeichen des Rang-eins-Operators. Die acht Fälle sind auf E1/G1 an beide Buchausgaben gebunden. Die sechs bisherigen U14-Karten behalten die geprüften Ergebnisse und Wiederholungstermine. [Aufgaben mit Erwartungen](u14.jsonl) · [Unabhängige Gegenrechnung](u14-transfer-reading.md) · [Kartenentscheidungen](../recall/README.md)
