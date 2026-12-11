# Lokal verfügbare Daten auf ein Signal prüfen

## Aufgabe

Zwei Stationen A und B erhalten in jeder Runde je ein Zeichen. Bei festen Einstellungen sind die Runden voneinander unabhängig. Eine Versuchsleitung konnte nachher die Aufzeichnungen beider Stationen zusammenführen. Sie gibt die folgenden exakten Modellwahrscheinlichkeiten pro Runde an. Jeder lokale Ausgang ist entweder + oder −. Die Stationen selbst kennen während einer Messung nur die eigene Einstellung und das eigene Zeichen.

| A/B | ++ | +− | −+ | −− |
|---|---:|---:|---:|---:|
| a0/b0 | 7/16 | 3/16 | 1/16 | 5/16 |
| a0/b1 | 7/16 | 3/16 | 5/16 | 1/16 |
| a1/b0 | 2/16 | 4/16 | 6/16 | 4/16 |
| a1/b1 | 4/16 | 2/16 | 8/16 | 2/16 |

1. Bestimme aus den vier Zeilen die lokalen Wahrscheinlichkeiten für + und − an A und an B. Zeige für jede Station, welche Spalten du zusammenfasst. Vergleiche an jeder Station bei fester eigener Einstellung, was sich mit der entfernten Einstellung ändert. (10 BE)
2. B will in einem langen Block mit b0 eine Null oder mit b1 eine Eins senden. A hält a0 fest. Kann A das Bit aus dem eigenen Messbuch erschließen? Begründe. Welche Aufzeichnungen braucht A für die spätere Auswertung der gemeinsamen Zeichen je Einstellungspaar? (10 BE)
3. Auch beim folgenden hypothetischen Gerät sind die Runden bei fester Einstellung unabhängig. Die bedingte Modellwahrscheinlichkeit für ein Plus an A bei a0 ist mit b0 gleich 0,8 und mit b1 gleich 0,2. A bleibt für alle diese Runden bei a0. Die Versuchsleitung verwendet die beiden B-Einstellungen gleich oft, gemessen an der Zahl der Runden. Bestimme den erwarteten Plusanteil ohne Trennung der Blöcke. Könnte A Bobs Wahl bei vielen Wiederholungen mit einer festen, zunächst unbekannten B-Einstellung statistisch unterscheiden? Begründe und erläutere, was A aus einem einzelnen Zeichen folgern kann. (10 BE)

## Musterlösung

Für A addiert man die ersten beiden Spalten für +, für B die erste und dritte. Die restlichen Spalten ergeben jeweils −. An A ist die Pluswahrscheinlichkeit bei a0 jeweils 10/16, bei a1 jeweils 6/16. An B ist sie bei b0 jeweils 8/16 und bei b1 jeweils 12/16. Die Minuswahrscheinlichkeiten sind die jeweiligen Ergänzungen zu eins. Bei festem a0 und a1 bleibt die Verteilung an A unter Wechsel von b gleich, bei festem b0 und b1 ebenso die Verteilung an B unter Wechsel von a. Wegen der identischen lokalen Wahrscheinlichkeiten und der unabhängigen Runden sind die gesamten lokalen Zeichenfolgen von A unter b0 und b1 gleich verteilt. Das Bit lässt sich daraus auch in langen Blöcken nicht erschließen. Für gemeinsame Ergebnisse muss B später Einstellungen und Zeichen mit passenden Rundenkennungen mitteilen. Beim anderen Gerät ergibt die gleichgewichtete Mischung 0,5. Innerhalb eines langen gleich eingestellten Blocks sind ungefähr 0,8 bzw. 0,2 zu erwarten. Die Wahl ist so statistisch unterscheidbar. Ein einzelnes Plus spricht eher für b0, ein Minus eher für b1. Beide Zeichen sind unter beiden Einstellungen möglich.

## Bewertung

A (10). Je 5 BE pro Station für die Auswertung ihrer lokalen Zeichen. Für die eigene Station die richtigen Spalten zusammenfassen (auch über Gegenereignisse), beide Vorzeichen angeben und bei beiden festen eigenen Einstellungen vergleichen. Für die 5 BE muss der Vergleich die entfernte Einstellung bei gleicher eigener Einstellung variieren. Wer gemeinsame statt lokaler Ereignisse verwendet oder die Wirkung der eigenen Einstellungsänderung fälschlich der Gegenseite als Signal zuschreibt, verfehlt die Leistung dieser Station. Richtig addierte Werte allein zeigen den Vergleich nicht.

B (10). 5 BE für die begründete Ununterscheidbarkeit in unabhängigen Wiederholungen und 5 BE für die Erklärung, wie sich die gemeinsamen Zeichen aus beiden Protokollen mit Einstellungen, Zeichen und eindeutiger Paarung der Messrunden auswerten lassen. Wer behauptet, die gemeinsame Zeichenverteilung folge schon aus einem lokalen Protokoll, erbringt die zweite Leistung nicht.

C (10). 5 BE für die Gegenüberstellung des gemischten Anteils mit den bedingten Blockverteilungen und die damit begründete statistische Unterscheidbarkeit in langen Blöcken. 5 BE für die Deutung eines einzelnen Zeichens: Es stützt eine Einstellung stärker, beide bleiben möglich. Wer aus der Mischung auf gleiche Blöcke schließt, erbringt die erste Leistung nicht. Die zweite Leistung verlangt, dass die Beobachtung die relative Plausibilität verändert, ohne eine Wahl auszuschließen. Wer das Zeichen für sicher entscheidend oder für gänzlich uninformativ hält, erhält für diese Deutung 0 von 5 BE.

Bestanden ab 25,5 von 30 BE. Bei nachgewiesener Grundidee sind Teilpunkte für unvollständige Ausführungen möglich. Eine vollständig ausgelassene oder durchgehend fachlich falsch dargestellte der sechs Leistungen erhält 0 ihrer 5 BE. Je kleiner Rechen-, Vorzeichen- oder Schreibfehler höchstens 0,5 BE Abzug, einmal an der Fehlerstelle. Gleichwertige Begründungen gelten.

# Test whether local observations carry a signal

## Task

Two stations A and B each record one sign on every round. For fixed settings, rounds are independent. Afterwards an investigator brought together the records from both stations. The table gives the exact model probabilities per round. Each local outcome is either + or −. During the experiment the stations know only their own settings and their own signs.

| A/B | ++ | +− | −+ | −− |
|---|---:|---:|---:|---:|
| a0/b0 | 7/16 | 3/16 | 1/16 | 5/16 |
| a0/b1 | 7/16 | 3/16 | 5/16 | 1/16 |
| a1/b0 | 2/16 | 4/16 | 6/16 | 4/16 |
| a1/b1 | 4/16 | 2/16 | 8/16 | 2/16 |

1. Use the four rows to find the local probabilities of + and − at each station. Show which columns you group together for each station. At each station, hold its own setting fixed and compare what happens when the remote setting changes. (10 points)
2. Throughout a long block B chooses b0 to send a zero or b1 to send a one. A keeps a0 fixed. Can A infer the bit from its own log? Explain. What records does A need later to analyse the joint signs for each pair of settings? (10 points)
3. For a second, hypothetical device, rounds are also independent at fixed settings. With a0, the conditional model probability of + at A is 0.8 for b0 and 0.2 for b1. A remains at a0 throughout these rounds. The investigator uses the two B settings for equal numbers of rounds. Find the expected plus fraction when all blocks are pooled. Could A statistically distinguish B’s choice over many repetitions with a fixed but initially unknown B setting? Explain, including what A can infer from a single sign. (10 points)

## Model solution

For + at A add the first two columns, and for + at B add the first and third. The remaining columns in each case give −. At A the plus probability is 10/16 for a0 and 6/16 for a1. At B it is 8/16 for b0 and 12/16 for b1. Each minus probability is the complement of the corresponding plus probability. At fixed a0 or a1 the distribution at A is the same under either choice at B. At fixed b0 or b1 the corresponding statement holds for B. Because the local probabilities agree and rounds are independent, the entire local sequence at A has the same distribution for b0 as for b1. No block of local outcomes reveals the bit. To find the joint outcomes B must later communicate settings and signs with matching round identifiers. For the other device the equally weighted mixture is 0.5. Within a long block using a fixed setting, fractions near 0.8 or 0.2 are expected. They are statistically distinguishable, and one plus favours b0 while one minus favours b1. Either sign remains possible under either setting.

## Marking

A (10). Award 5 per station for analysing its local outcomes. Group the appropriate columns (complementary events are equally valid), give both sign probabilities and compare both fixed local settings. To demonstrate this performance, compare remote settings at the same local setting. Using joint events in place of local events, or claiming that a change due to the station’s own setting is a signal from the other station, earns none of the 5 points for that station. Correct sums alone do not demonstrate the comparison.

B (10). Award 5 for explaining indistinguishability over independent repetitions and 5 for explaining how to analyse joint outcomes by combining the settings, signs and matching round identifiers of both logs. Claiming that one local log alone determines the joint outcomes earns none of the second 5 points.

C (10). Award 5 for contrasting the pooled fraction with the conditional block distributions to explain statistical distinguishability over long blocks. Award 5 for interpreting a single sign: it favours one setting, but both remain possible. Using the pooled fraction to assert identical blocks does not demonstrate the first performance. The second performance distinguishes a change in relative likelihood from certainty. Treating a sign as conclusive or as entirely uninformative earns none of the 5 points for this interpretation.

Pass at 25.5 out of 30. Award partial credit for incomplete work demonstrating the underlying idea. A performance omitted entirely or based throughout on a misconception earns none of its 5 points. Deduct at most 0.5 for each minor arithmetic, sign or transcription slip, once where it occurs. Accept equivalent reasoning.
