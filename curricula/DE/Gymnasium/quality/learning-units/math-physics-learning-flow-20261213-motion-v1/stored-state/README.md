# Was aus einer bestandenen Messaufgabe wird

**Ergebnis vom 13. Dezember 2026.** Nach dem zweiten Import und dem Wechsel von Land und Kurs zählt die Messung weiter als bestanden. Die neue Geschwindigkeitsaufgabe und die Flächenaufgabe bleiben offen. Der alte Beleg nennt weiter 20 von 20 Punkten mit der damaligen Bestehensgrenze von 20. Es gibt genau einen Beleg, keine zusätzliche persönliche Kompetenz und keinen Planungskredit.

| Sek II in der geprüften Reihenfolge | Messung `cd182a3c` | Geschwindigkeit `74cc92a7` | Fläche `092df3f3` | Momentangeschwindigkeit `235a6d5f` |
|---|---|---|---|---|
| Hessen G9 GK | bestanden | offen | offen | offen |
| Sachsen GK | bestanden | offen | offen | offen |
| Brandenburg GK | bestanden | offen | offen | entfällt |
| Bayern GK | entfällt | entfällt | entfällt | entfällt |
| Hessen G9 LK und zurück in den GK | bestanden | offen | offen | offen |

„Entfällt“ bedeutet, dass der Kurs die Prüfung in diesem Profil nicht anbietet. Beim Wechsel nach Bayern bleibt der Beleg gespeichert. Nach der Rückkehr zählt er wieder.

Die beiden Läufe von `MotionStoredStateTest` mit vorhandenen kompilierten Klassen und getrennten JVMs haben je einen Test bestanden. Das hier angegebene Gradle-Verfahren dient der Wiederholung in vollständigen Arbeitsbäumen.

## Wiederholen

Zwei vollständige Arbeitsbäume mit dem Backend und den Kursdaten bereitstellen. `ALT` bezeichnet den Stand `604cefa02bc1e0968c5a91f3276dd3959053d558`, `NEU` den Stand dieser Lieferung. Im Verzeichnis dieser Datei mit Python 3, Bash und dem Java-Toolchain-Setup des Backends starten.

```sh
python3 replay.py "$ALT" "$NEU"
```

Der Aufruf führt [denselben JUnit-Test](MotionStoredStateTest.java) erst auf dem alten und dann auf dem neuen Stand aus. Jeder Lauf startet eine frische H2-Testdatenbank mit dem automatischen Abschlussprofil und aktivem Pilot für Einheitsprüfungen. Ein zufällig erzeugter Schlüssel gilt für beide Prozesse. Das signierte Testarchiv liegt nur im temporären Verzeichnis. Ein erfolgreicher Ablauf liefert `PASS old` und `PASS split`.

Der erste Lauf trägt genau eine bestandene Messung über die Backend-Dienste ein und exportiert sie. Der zweite liest das Archiv für dieselbe synthetische Person zweimal ein. Der Test prüft die Materialrevision, die persönlichen Ergebnisse, den unveränderten Beleg und die offenen Prüfungen bei jeder Auswahl. Für die beobachteten Ziele vergleicht er auch die Entlastung im persönlichen Kurs und in der Planberechnung.

Dies ist ein gezielter Java-Integrationstest mit gespeicherten Testzuständen. Er prüft weder eine vorhandene datierte Planung noch einen Chatdurchlauf oder eine Erprobung mit Lernenden.
