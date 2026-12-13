# Zisterne · Fachliche Zweitprüfung der Fassung 2

**Fachlich abgenommen für die beiden Bestandsziele im vorliegenden Sachkontext.** Die [deutsche und englische Fassung](../../../assessments/mathematik/cistern-20261213-v1/author-assessment.json) einschließlich Lösung, Bewertung und Deckung hat SHA-256 `e9aed9be5ad3b91beec8252aee1df74d3ecb1209f20e74ff90ee436f800c3e74`. Die frühere Fassung ließ in C die genaue Höchstmenge offen. Jetzt sind die Höchstmenge und beide Integralbilanzen ausdrücklich verlangt. Der Zieltext in E beschränkt sich auf die Wirkung des Anfangsvorrats. Die strenge Bestehensregel ist sichtbar. Es gibt keine verdeckte Zusatzanforderung.

**Eigene Gegenrechnung.** Die stündlichen Nettoraten sind 2, 8, 4, 2, −2, −4 und −10 m³/h. Zwischenwerte liegen jeweils zwischen den Randwerten. Die stärkste Zunahme tritt nach 1 h auf. Nach 3,5 h wechselt die Rate von positiv zu negativ. Die getrennten Bilanzen ergeben dann 18 + 34,75 − 20,25 = 32,5 m³ und am Ende 18 + 51 − 47 = 22 m³. Es fehlen 0,5 m³ Kapazität. Trotz des Rückgangs um 10,5 m³ wächst der Vorrat insgesamt um 4 m³.

## Auslassungen bei sonst voller Leistung

Jede Probe setzt voraus, dass der Beleg in der gesamten Abgabe fehlt. Die Reihenfolge der Punkte ist A bis E. Die Schwelle beträgt 17/20.

| Einzelne Auslassung oder bleibende Fehlvorstellung | Punkte | Summe |
|---|---|---|
| A · Die beiden Abstände bei 2 und 5 h als gleichgerichtete Zunahme lesen | 0 / 4 / 4 / 4 / 4 | 16 |
| B · Nur ganze Stunden vergleichen, ohne die Zwischenwerte zu begründen, oder die Koordinaten nicht deuten | 4 / 0 / 4 / 4 / 4 | 16 |
| C · Zeitpunkt ohne Verlaufsbegründung, genaue Höchstmenge fehlt oder keine Kapazitätsentscheidung | 4 / 4 / 0 / 4 / 4 | 16 |
| D · Änderung und Endmenge verwechseln, den Verlust positiv addieren oder nur einen der beiden Zeiträume mit einem Integral belegen | 4 / 4 / 4 / 0 / 4 | 16 |
| E · Verschiebung, Erhalt eines der beiden Zeitpunkte oder gleiche Gesamtänderung ohne Begründung | 4 / 4 / 4 / 4 / 0 | 16 |

**Alternative Antworten und Fairness.** 32 m³ nach 3 h und anschließender Anstieg beweisen bereits, dass die Zisterne zu klein ist. C fragt jetzt ausdrücklich auch nach der Höchstmenge. Rückwärts vom Endbestand mit 22 + 10,5 = 32,5 m³ ist ebenso gültig wie die Vorwärtsrechnung. In D genügt der gemeinsame Ansatz $V(t)=18+\int_0^t(z(u)-e(u))\,\mathrm du$ an einer Stelle der Abgabe. Gleichwertige getrennte oder aufgeteilte Integrale zählen voll. Fehlt nur der zweite Integralbeleg, entfällt allein D. Ein kleiner Rechenfehler in D mit schlüssiger Weiterrechnung in E ergibt 4 / 4 / 4 / 3,5 / 4, also 19,5/20.

Weil beide Raten unverändert bleiben, ist die Änderung bis zu jedem Zeitpunkt dieselbe. Die Verschiebung um $C-18$ erklärt damit alle Wassermengen, die unveränderten Zeitpunkte und die gleiche Gesamtänderung. Das genügt in E für volle Punkte. Weder eine neue Kapazitätsgrenze noch eine erneute Auflistung von Höchst- und Endmenge ist gefordert. Fehlt allein die genaue Verschiebungsweite bei richtiger qualitativer Begründung, bleiben 19,5/20.

**Reichweite.** Geprüft sind die Rekonstruktion aus Anfangsbestand und Raten (`ece68088`) und die begründete Integralbilanz samt absolutem Endbestand (`23c8b5f9`). Die Integralform ist vorgegeben. Die Probe belegt weder freie Methodenwahl noch Transfer auf andere Kontexte, Produktsummen oder vollständiges GK- bzw. LK-Abiturniveau. Die unabhängige KI-Prüfung verwendet konstruierte Musterabgaben. Technische Freigabe und Lernversuch bleiben gesondert.
