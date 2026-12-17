# Kann ich die Fahrt schon in Klasse 6 erklären?

In Sachsen-Anhalt soll ein Kind einen Wagen hinfahren, anhalten und zurückfahren lassen. Wer Zeit und Ort aufzeichnet, kann die Pause und den Richtungswechsel im Diagramm erklären. Dafür reichen die Achsen und Skalen aus Klasse 5/6. Für die spätere Vorhersage braucht man zusätzlich lineare Funktionen.

| Wann? | Was können die Lernenden zeigen? | Woran prüfen wir das? |
| --- | --- | --- |
| Klasse 5/6 | Die Achsen erklären und Größen mit der richtigen Einheit ablesen. | [Mathematik](../applications/axes_st.md). Die Lernkarte zeigt die Aufgabe zu Wasserstand und Budget beim Achsenlesen. |
| Klasse 6 | Eine eigene Fahrt messen und im Diagramm erklären. | [Physik](../applications/motion_st.md). Der Abschluss verlangt die Messung. Die Übung vergleicht zusätzlich Durchschnittstempo und Tachoanzeige. |
| Klasse 7/8 bis 9 | Einen Zeitpunkt einsetzen, eine gleichförmige Fahrt prüfen und nach einer Umkehr Ort und Strecke unterscheiden. | [Modell und Flächen](../applications/motion_st.md#klasse-9--modell-und-vorhersage). Ein eigener Beschleunigungsversuch bleibt eine weitere Leistung. |

**Korrektur vom 15. Dezember 2026.** Die Angabe 7/8 im ursprünglichen [Prüfbericht](../applications/axes_st.md) gilt für die Zuordnung in der Mathematikdatei. Die [Lernkarte](../../../../../../app/src/utils/taskUnitPlacement.ts) ordnet die Aufgabe dem geprüften Ziel zu. In der reinen Sekundarstufe I und in allen vier Kombinationen aus Grund- und Leistungskurs stehen damit beide in 5/6. Wer in Physik die Fahrt messen will, braucht das Achsenlesen. Die Mathematikprüfung ist dafür keine Voraussetzung.

## Warum der Blick auf beide Fächer zählt

In allen vier Kombinationen aus Grund- und Leistungskurs verwies die Beschleunigung in Klasse 9 auf Funktionswerte in 11/12. Im reinen Sek-I-Kurs lag der Überblick vor dem Funktionsbegriff ebenfalls in der Oberstufe. Außerdem kam das Achsenlesen erst in 7/8. Diese Lücke blieb auf der Karte unsichtbar, weil beide Jahrgänge zur Sek I gehören.

Der [Test der gemeinsamen Lernkarte](../../../../../../app/scripts/testMotionLearningFlow.ts) verfolgt die jeweils benötigte Fähigkeit bis zur Anwendung. Auf die Flächen aus Klasse 5/6 folgt das Einsetzen in Terme in 7/8. Wer allein in Physik lernt, kann die Rechnung dort vorbereiten. Im Gesamtkurs bleibt der Funktionsbegriff in der Mathematik erhalten. Die [Mathematikansichten](../../../../../../scripts/test_mathematics_stage_views.py) behalten ihre Abschnitts-IDs, Lernziele und Prüfpflichten.

## Was die technischen Proben zeigen

Die [Coach-Simulation](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1SectionUnitWalkthroughIntegrationTest.java) verwendet für beide Abschnitte dasselbe Lernkonto. Sie setzt das Wissen außerhalb der beiden Abschnitte jeweils vor dem betreffenden Abschnitt voraus. Für die Übung prüft sie die übermittelte Aufgabe. Antworten, Punktzahlen und Kartenabrufe sind simuliert. Ob Kinder das Diagramm selbst digital erstellen und die Rechnung erklären können, bleibt in der Erprobung zu prüfen.

Der Einstieg mit dem Wagen ist eine didaktische Entscheidung. Sein Wortlaut und das Bild bleiben gleich. Für die Einstiegsfrage braucht man weiterhin keinen Vektorpfeil. Die [aktuelle Bindung](arrow-consumers.successor.actual.json) hält den geprüften Umfang fest. Die [Angebotsprüfung](k4-current-offer.successor.actual.json) belegt, dass die bestehende Zuordnung der Aufgabe K4 erhalten bleibt.

## Wofür gilt das Ergebnis?

Die [vier Befunde](review-seki.json) gehören zusammen. Sie gelten für die Projektion von S1.06 in Sachsen-Anhalt, Sek I. Das Lernversprechen umfasst den eigenen Versuch und die Vorhersage. Die [grafische Übung](../../../materials/physics/motion-tangent.json) bereitet auf die Beschleunigung vor. Dort ist eine Tangente vorgegeben. Wer die Übung bearbeitet, muss sie noch nicht selbst konstruieren.

Der automatische Test vergleicht den [Ablauf im Chat](chat-seki.json) einmal mit und einmal ohne AutoPilot. Nach jeder Pause muss dieselbe Aufgabe wieder erscheinen. Zum fehlenden Teil C prüft der Test das Bewertungskriterium und die Anweisung, den Abzug zu erläutern. 8 und 9,5 Punkte lassen die Aufgabe offen, 10 reichen. Nach dem Kartenabruf startet die Vorbereitung. Die [Beispiele für Rückfragen](../applications/motion_st.md#wie-geht-es-nach-einem-fehler-weiter) zeigen, wie ein Coach auf die Fehler eingehen kann. Ob er diese Hilfe im Gespräch tatsächlich gibt, bleibt offen.

Die Gesamtkurse haben eine zusätzliche Prüfung. Sie brauchen eine eigene Abnahme. Für die reinen Oberstufenkurse fehlt noch der passende Einstieg. So bleibt die Einheit über alle Angebote hinweg offen.
