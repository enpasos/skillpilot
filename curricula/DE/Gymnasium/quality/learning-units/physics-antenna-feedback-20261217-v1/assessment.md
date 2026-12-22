# Nachrichtenübertragung · Warum sendet ein angeschlossener Dipol dauerhaft Radiowellen aus?

Die [Prüfsummen](assessments.actual.json) verbinden die Quelle mit dem Katalogeintrag. Nur `examData.reviewStatus` und `examData.reviewNote` ändern sich bei der Freigabe. Der [Prüfnachweis](review-bindings.actual.json) bindet beide Aufgabenblätter, Lösung, Bewertung, Vorübung und Bericht.

## b3b985df · [Vom Schwingkreis zur Sendeantenne](../../../assessments/physik/antenna-feedback-20261217-v1/author-assessment.json)

`591bc7b2` · Freie Erweiterung. Bestanden ab 17 von 20 Punkten.

Am 17. Dezember 2026 erhielten zwei unabhängige KI-Prüfer jeweils nur Titel und Aufgabe der Endfassung, einer auf Deutsch, einer auf Englisch. Beide erreichten 20 Punkte. Ein weiterer KI-Prüfer hatte im Entwurf die fehlende Bedingung für den Hertz’schen Dipol erkannt. Er prüfte die Korrektur und bewertete acht Fälle in beiden Sprachen. Die angeregte Antenne ist jetzt ausdrücklich kurz gegenüber der Wellenlänge. Die Aufgabe setzt keine Resonanz bei der ursprünglichen Eigenfrequenz voraus.

**Rückwärtsfrage und Deutung** · In A3 führt die konstante Amplitude trotz Verlusten auf die verdeckte Schalterstellung. B verlangt, die vorgelegte Differenz zu deuten und aus einer vorgegebenen Wellenenergie auf den nötigen Endvorrat zu schließen. Der zweite Sender zehrt allein von seinem Vorrat. B enthält weder den Ansatz für die Felder und die Phasen noch die Richtung, den Takt oder die Energiequelle der Impulse.

**Unabhängige Rechnung** · Beide Prüfer öffneten den LC-Kreis und erklärten die verteilte Kapazität und Induktivität. Sie begannen mit maximal positiver Ladung links und Strom null. Eine Viertelperiode später sind die Nettoladungen null, der Strom nach rechts ist maximal. Die beschleunigten Ladungen strahlen Energie ab (A1, `5da7d4d0`). Beide unterschieden die Quellen der Felder und erklärten über beide Wirbelaussagen die Ausbreitung ohne Leitungsstrom (A2a und A2b, `ffbbf243`). Bei X leisten die Impulse abwechselnd nach rechts und links positive Arbeit. Der Sensor gibt den Takt vor. Der Verstärker ersetzt aus seiner Versorgung pro Periode genau die Verluste (A3, `91f1838c`). In B bleiben von 6 nJ nach 4 nJ Wärme noch 2 nJ für die Welle. Für 6 nJ Wellenenergie wären am Ende 25 nJ übrig.

Die [Vorübung mit dem Metallband](../../../materials/physics/antenna-feedback.json) verbindet die Felder mit Ladung und Strom, auch ohne Spulenwindungen. Der LC-Kreis bereitet die Phasen und den Energieumsatz vor. B übt die Energiebilanz im Zusammenhang des Senders und begründet keine weitere Zielanerkennung.

**Kleiner Fehler** · Bei korrekter Bilanz kostet ein einzelner Rechenfehler 0,5 Punkte. Selbst je ein solches Versehen in allen fünf Kriterien lässt 17,5 Punkte. Belege zählen überall in der Abgabe, Folgefehler nur einmal.

**Fehlende Leistung** · Jeder fehlende Kern lässt höchstens 16 Punkte. In den folgenden Abgaben sind die übrigen Leistungen vollständig. Beide Sprachen führen zu denselben Teilpunkten.

| Beispielabgabe | A1 | A2a | A2b | A3 | B | Gesamt |
|---|---:|---:|---:|---:|---:|---:|
| Zwei entgegengesetzte Ladungsmaxima, beide mit Strom null | 4 | 4 | 4 | 4 | 4 | 20 |
| Nur Abstrahlung erklärt, Öffnung und beide Leiterfunktionen ausgelassen | 0 | 4 | 4 | 4 | 4 | 16 |
| Magnetische Einzelpole an beiden Enden behauptet | 4 | 0 | 4 | 4 | 4 | 16 |
| Im Vakuum magnetisches Wirbelfeld wegen fehlenden Leitungsstroms ausgeschlossen | 4 | 4 | 0 | 4 | 4 | 16 |
| X richtig, aber der Sensor soll die Energie liefern | 4 | 4 | 4 | 0 | 4 | 16 |
| Die 6 nJ ungeprüft als Wellenenergie übernommen | 4 | 4 | 4 | 4 | 0 | 16 |
| Bei richtiger Bilanz einmal 6 − 4 als 3 gerechnet und 25 nJ richtig begründet | 4 | 4 | 4 | 4 | 3,5 | 19,5 |
| Die Erklärungen zu A2 vollständig auf A1 und A3 verteilt | 4 | 4 | 4 | 4 | 4 | 20 |

Die Freigabe gilt für diese SkillPilot-Aufgabe. Der Vergleich mit tatsächlich gestellten Abituraufgaben, der vollständige Lernweg samt Karten und Coach-Chat, M9 und die Erprobung mit einer erwachsenen Person bleiben offen.
