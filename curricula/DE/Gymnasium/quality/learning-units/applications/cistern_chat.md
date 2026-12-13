# Vom Mehlsilo zur Zisterne im bayerischen Mathematikkurs

Im [Mehlsilo](../../../materials/mathematik/by-j12-balance.json) lesen Lernende in Jahrgang 12 nach vier Minuten wieder 12 kg ab. Trotzdem musste das Silo zwischendurch 16 kg fassen. Nach fünf Minuten sind nur noch 7 kg darin. Eine Nullbilanz sagt wenig darüber aus, was zwischen zwei Messungen passiert.

In Jahrgang 13 kehrt der [Akku](../../../materials/mathematik/by-j13-stored-energy.json) nach vier Stunden wieder zu 12 kWh zurück. Der größte Abstand zwischen den Leistungsgraphen liegt am Ende. Dort lädt der Akku mit 6 kW. Am schnellsten entlädt er sich schon nach einer Stunde mit 4 kW. Nach zwei Stunden und 15 Minuten sinkt der Vorrat bis auf 6,375 kWh. Wer nur zur vollen Stunde prüft, übersieht den Ausfall der Reserve von 6,5 kWh. Bei 12,125 kWh zu Beginn würde sie gerade reichen.

Die [Zisternenaufgabe](9cad015d-6dad-5658-bf0e-84529d49dab4.md) verlangt den Wechsel vom Mindestvorrat zur Kapazitätsgrenze. Zu- und Abfluss getrennt zu integrieren führt ebenso zum Ziel. Die größte Zunahme und den höchsten Wasserstand müssen Lernende unabhängig voneinander begründen. Es gelten weiterhin 17 von 20 Punkten und fünf unverzichtbare Leistungen.

Der [Kurstest](../../../../../../app/scripts/testCisternCourses.ts) prüft in beiden Sprachen den Zugriff auf die Übungen am zugehörigen Lernort und die unveränderte Reihenfolge. Die [Coach-Probe](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1SectionUnitWalkthroughIntegrationTest.java) legt nur das frühere Vorwissen an. Im Grund- und Leistungskurs der Sek II führt derselbe Lernende beide Abschnitte mit und ohne AutoPilot über die Werkzeuge des Claude-Coachs durch. Der Test unterbricht das Gespräch während beider Übungen und in der Prüfung. Die beiden Karten sind an ihre jeweiligen Ursprünge gebunden. Bei bereits laufender Prüfung folgt die zweite Karte nach der Prüfung.

Die Probe simuliert Antworten und Bewertungen. Sie prüft den Ablauf im Backend. Die Erprobung durch Lernende steht aus.
