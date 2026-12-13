# U13 · Ähnliche Matrizen, Jordanform und Singulärwertzerlegung

Auf der [geprüften Kursausgabe](https://github.com/enpasos/skillpilot/commit/25e58313c4ef62c8b9ceca1f5bf87ee0fba58520) haben die vier Verständnisziele zwei fachliche Zugänge. Beim Basiswechsel für einen Operator muss die Verbindungsmatrix invertierbar sein. Bei einer SVD können Eingabe und Ausgabe sogar verschiedene Dimensionen haben. Deshalb braucht die Einheit für die SVD eine eigene orthonormale Basis auf jeder Seite.

## Vom Unterricht zur eigenen Rechnung

| Handlung | Woran die Rechnung erkennbar ist |
|---|---|
| Ähnlichkeit entscheiden | Aus der Verbindungsgleichung lassen sich zunächst auch singuläre Lösungen gewinnen. Erst eine invertierbare Lösung vermittelt den Basiswechsel. Der Eigenvektor muss dabei in die richtige Richtung transportiert werden. Bei gleichen Spektraldaten können die Eigenraumdimensionen trotzdem verschieden sein. |
| Jordanform bestimmen | Bei den kleinen reellen Matrizen zeigen Kerne und Ränge die Blockgrößen. Für den defekten zweidimensionalen Fall liefern ein selbst gewähltes $z$ und $v=(G-\lambda I)z\ne 0$ eine Basis. Die beiden Spaltengleichungen prüfen ihre Wirkung. Zu $z$ darf ein Eigenvektor addiert werden. Die dreidimensionalen Aufgaben prüfen die Blockstruktur. |
| Singulärrichtungen berechnen | Aus einer orthonormalen Eigenbasis der rechten oder linken Gram-Matrix folgen die Streckungen und jeweils die Partner auf der anderen Seite. Die Rechnung $Av_i=\sigma_i u_i$ kontrolliert das relative Vorzeichen. Bei gleichem positiven Singulärwert lassen sich die zugehörigen Basen auf beiden Seiten gemeinsam drehen. |
| Vier Unterräume und volle SVD bestimmen | Bei einer rechteckigen Matrix ergänzen konkrete orthonormale Basen der beiden Kerne die positiven Paare. Nach dem Streichen der Nullzeilen und Nullspalten bleiben die reduzierte SVD und ihre Rang-eins-Summanden. Das Ausmultiplizieren oder die Anwendung auf Basisvektoren prüft die Darstellung. |

Für die Singulärrichtungen setzt die Einheit jetzt unmittelbar den Spektralsatz voraus. Die Gleichung für das Bild des Einheitskreises folgt im Unterricht aus den beiden Singulärkoordinaten. Die frühere Voraussetzung über die Hauptachsen einer quadratischen Form sperrte diesen Einstieg auch für Lernende, die die Gram-Matrix bereits diagonalisierten. Der spätere Vergleich in Teil III benötigt dagegen wirklich die Wirkung einer Verschiebung um ein Vielfaches der Identität. Er verlangt das Verschiebungsziel dort beim ersten Gebrauch. Die Überprüfung mit dem Lernbackend verglich die erreichten Angebote vor und nach dem Wechsel. [Unterricht, Kanten und Beobachtungen](u13-review-a.md)

## Was das Bestehen belegt

Auf beiden bisherigen Bögen waren bei zwölf benötigten Punkten drei ganze Kriterien kompensierbar. Der erste konnte ohne eigene Kette für die vorgegebene Matrix, ohne deren Produktprüfung und ohne das neu zu konstruierende Beispiel bestanden werden. Beim zweiten waren beide rückwärts zu konstruierenden Matrizen und die Erklärung der freien Spalte gemeinsam auslassbar.

Auf dem ersten neuen Bogen braucht es eine konkrete invertierbare Verbindung sowie einen an den Daten begründeten Zusammenhang zwischen den Rang- oder Kerninformationen und den Blockgrößen. Ein bloßer Ansatz für die Kette mit isolierten Angaben zur Prüfung lässt höchstens 11,75/15 zu. Fehlt der gesamte Kettenfall, bleiben 11,25. Eine vollständig begründete Kette darf zugleich die Produktprüfung tragen. Das eigene zusätzliche Beispiel zum Eigenwert sieben ist für sich genommen kompensierbar (14/15).

Auf dem zweiten Bogen sind die numerische Faktorisierung der quadratischen Matrix, die volle rechteckige SVD mit ihren beiden Ergänzungen und die inverse Konstruktion einer räumlichen Matrix einzeln entscheidend. Eine bloße Formel oder der Ansatz ohne begründete Konstruktion der letzten Matrix lässt höchstens 11,75/15 zu. Ohne diesen ganzen Abschnitt bleiben 11. Die vier Unterraumdimensionen und die Transpositionsfrage sind zusammen kompensierbar (14,5/15). Eine isolierte fehlerhafte Zahl bei richtigem Verfahren kostet nach der übergreifenden Regel höchstens einen halben Punkt; konsistente Folgerechnungen werden gewertet. [Bewertungsgrenzen und Alternativen für beide Bögen](u13-review-b.md)

## Unabhängige Gegenrechnung

Für jedes Ziel wurden zwei neue Aufgaben in beiden Sprachen nachgerechnet. Die drei Lesungen stimmen bei den wesentlichen Ergebnissen überein. Beispielsweise sind für die beobachteten Nullitäten der dreidimensionalen Familie genau die Parameter null und eins möglich. Beide Matrizen haben dieselbe Jordanform, lassen sich aber durch das Bild eines geeigneten einzelnen Vektors unterscheiden. Beim Rang-eins-Beispiel ergeben verschiedene Orthonormalbasen des rechten Kerns dieselbe vollständige Zerlegung bis auf die freie Wahl dieser Basis. Diese acht Fälle und ihre Erwartungshorizonte sind als KI-Kandidaten E1/G1 an die Lernziele und die Buchausgaben gebunden. [Transferaufgaben mit Erwartungen](u13.jsonl) · [Unabhängige Lösungen](u13-transfer-reading.md)
