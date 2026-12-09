**nicht einbaufertig**

Die Aufgabe ist didaktisch gut angelegt, hat aber wesentliche Mängel bei der Prüfung der Zielkompetenz, der Punkteverteilung und der physikalischen Konsistenz.

## Sicher festgestellte Fehler

### Schwerwiegend

1. **R1 – Experimentelle Untersuchung nicht vollständig nachgewiesen.**  
   `aufgabe.md`, Z. 77–101: Die Lernenden werten vollständig vorgegebene Protokolle aus. Sie wählen keine Versuchsparameter selbst und gewinnen keine eigenen Messdaten. Die optionale häusliche Beobachtung umfasst zudem keinen Doppelspalt.  
   **Korrektur:** Eigenständige Messentscheidungen, kontrollierte Parameteränderungen und Dokumentation für alle drei Blendenarten verlangen, beispielsweise anhand eines interaktiven virtuellen Experiments. Kein häuslicher Laserversuch.

2. **R3 – Fachsprachliche Dokumentation lässt sich umgehen.**  
   `aufgabe.md`, Z. 133, 146: Wer durchgehend Alltagswörter verwendet und sämtliche Fachbegriffe vermeidet, verliert lediglich 1,5 BE und besteht mit 14,5 BE. Gerade die Fachsprache steht ausdrücklich im Zieltext.  
   **Korrektur:** Mindestens 3,5 BE an eigenständige, fachsprachlich korrekte Dokumentationsleistungen binden.

3. **R3 – Versuchsaufbau und Messverfahren sind nicht geschützt.**  
   `aufgabe.md`, Z. 86, 145: Ohne Teil A sind 14 BE erreichbar. Entgegen `README.md`, Z. 176–179, verlangen C und D nicht erneut die Beschreibung des Aufbaus und Messverfahrens. Auch die vollständige Dokumentation eines einzelnen Musters in B kann entfallen.  
   **Korrektur:** Punkteverteilung insgesamt überarbeiten, sodass jede unverzichtbare Kompetenz bei vollständigem Fehlen mindestens 3,5 BE kostet. Die Grenze von 13 BE beibehalten.

4. **R4 – Doppelspaltmaxima sind physikalisch falsch positioniert.**  
   `protokolle.md`, Z. 26–28, 61–87: Bei endlicher Spaltbreite ergeben sich die tatsächlichen Intensitätsmaxima aus dem Produkt von Einzelspalt-Einhüllender und Interferenzfaktor. Die angegebenen Orte sind nur die Maxima des Interferenzfaktors.

   | Protokoll | Angegebene Modellorte in mm | Tatsächliche Maxima des Modells in mm |
   |---|---|---|
   | D1 | 3,90; 7,80; 11,70; 15,60 | 3,85; 7,69; 11,50; 15,21 |
   | D2 | 7,80; 15,60 | 7,37; 14,37 |

   Besonders bei D2 überschreitet die Abweichung die angegebene Ablesegenauigkeit deutlich.  
   **Korrektur:** Schmalere Doppelspalte modellieren und sämtliche Daten neu berechnen oder die tatsächlichen Intensitätsmaxima verwenden und B, C sowie Material 2 entsprechend anpassen.

### Weitere sachliche und bewertungsrelevante Fehler

5. **R4 – Rundungsfehler.** `protokolle.md`, Z. 70; `aufgabe.md`, Z. 46: Auch im vereinfachten Modell wird −11,7 mm auf −11,5 mm gerundet, nicht auf −12,0 mm.

6. **R4/R8 – Unvollständiger Variablenvergleich.** `aufgabe.md`, Z. 107, 127, 145, 148: Zwischen D2 und G ändert sich laut internem Modell auch die Spaltbreite von 0,10 auf 0,010 mm.  
   **Korrektur:** „Mindestens zwei bekannte Größen ändern sich; die Spaltbreite des Gitters ist nicht angegeben.“ Keine eindeutige Kausalzuordnung verlangen.

7. **R4 – Material 2 überinterpretiert die Daten.** `aufgabe.md`, Z. 123: Nicht zwei Größen unterscheiden sich nachweislich. Nur der unterschiedliche Schirmabstand ist bekannt; der Spaltabstand ist unbekannt. Die Interpolation bei 3,00 m setzt zudem einen proportionalen Zusammenhang voraus.  
   **Korrektur:** Beides ausdrücklich formulieren.

8. **R8 – Bewertungsmaßstab und Aufgabenstellung weichen voneinander ab.** `aufgabe.md`, Z. 88, 146: Bei G werden mehrere Messabstände verlangt, die Bewertung fordert das nicht ausdrücklich. Bei E1 genügt für die Nebenmaxima eine unbelegte Breitenrelation.  
   **Korrektur:** Die geforderten Herleitungen ausdrücklich bewerten.

9. **R8 – Unklare Bewertung der Eigenbeobachtung.** `aufgabe.md`, Z. 139, 147: Abweichende Beobachtungen sind zulässig, gleichzeitig verlangen die Kriterien konkrete Muster.  
   **Korrektur:** Einen nachvollziehbar dokumentierten Nullbefund mit Beobachtungsbedingungen und begründetem Vergleich ausdrücklich zulassen.

10. **R8 – Unklare Arbeitsaufträge.** `aufgabe.md`, Z. 86, 90–95: „Alle Protokolle“ auf E1–G beschränken. Die Forderung nach Zahlenwerten und Faktoren ausdrücklich nur auf C(a)–(c) beziehen, da H keine Messwerte enthält.

11. **R4 – Unzutreffende Begrenzung der Musterbeschreibung.** `aufgabe.md`, Z. 109, 111: Die genannten Anzahlen der Maxima gelten nur im vermessenen Bereich. Weitere Maxima sind ausdrücklich beobachtet worden. Entsprechend ergänzen.

12. **R7 – Kleiner Formfehler.** `aufgabe.md`, Z. 6: Prozentangabe im Autorenkopf als `$81.25\,\%$` setzen.

## Bestätigte Prüfergebnisse

- **R2:** Keine gesicherte Überschreitung der Voraussetzungshülle. Strahlenmodell, Symmetrie, Größenrechnung und Proportionalität sind abgedeckt. Beugungsformeln werden nicht verlangt.
- **R3:** 13/16 entsprechen 81,25 %. Der Spielraum von sechs kleinen Fehlern zu je 0,5 BE ist angemessen.
- **R4:** $\lambda L=1{,}95\,\mathrm{mm^2}$. Einzelspaltminima, zentrale Breiten von 19,5 und 39,0 mm sowie Nebenmaximabreiten stimmen.
- **R4:** Gitterkonstante 0,025 mm korrekt. Gittermaxima bei 78,026; 156,211 und 234,715 mm korrekt.
- **R4:** Material 2 liefert im vereinfachten Modell korrekt 2,6; 3,9 und 5,2 mm. Nach Korrektur des Doppelspaltmodells erneut berechnen.
- **R5/R6:** Häusliche Beobachtung sicher konzipiert; keine Laseranwendung und keine gerichteten Größenpfeile.
- **R7:** Deutsche und englische Fassung stimmen inhaltlich überein; JSON und Markdown sind konsistent.

## Modellannahmen und Geschmacksfragen

- Die Gitterfleckenbreite von etwa 3 mm ist plausibel, aber die angenommene Strahlbreite **an der Blende** und Kollimation sollten im Datenmodell ausdrücklich festgelegt werden.
- Titel, Aufgabenstruktur und Schwierigkeitsniveau passen zu den Geschwisteraufgaben in `de-he-sekii-lk.view.json`, Z. 4248 ff. Der abweichende Dateiname im Prüfauftrag ist kein Aufgabenmangel.

Alle Änderungen wären synchron in JSON, Markdown und englischer Fassung vorzunehmen. Die Prüfung erfolgte ausschließlich lesend.

