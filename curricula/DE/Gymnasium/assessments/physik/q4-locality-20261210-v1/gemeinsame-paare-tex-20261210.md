# Gemeinsame Ergebnisse aus vier Einstellungspaaren auswerten

## Aufgabe

Von einer Quelle gelangen Paare zu zwei räumlich getrennten Stationen A und B. In jeder Runde werden die beiden Einstellungen mit voneinander unabhängigen Zufallswahlen festgelegt. Das Einstellungspaar ist insgesamt unabhängig vom Zustand der Quelle. Jede Station registriert ein Zeichen. Zwischen der Wahl und der Registrierung tauschen die Stationen keine Signale aus. Alle Paare werden registriert. Die Tabelle gibt exakte Modellwahrscheinlichkeiten in Einheiten von $\frac{1}{20}$ an. Die Spalten nennen zuerst das Zeichen an A, dann an B.

| $(A,B)$ | $(+,+)$ | $(+,-)$ | $(-,+)$ | $(-,-)$ |
|---|---:|---:|---:|---:|
| $(a_0,b_0)$ | 8 | 2 | 2 | 8 |
| $(a_0,b_1)$ | 8 | 2 | 2 | 8 |
| $(a_1,b_0)$ | 8 | 2 | 2 | 8 |
| $(a_1,b_1)$ | 2 | 8 | 8 | 2 |

1. Bestimme für jedes Einstellungspaar die Anteile gleicher und verschiedener Zeichen sowie ihre Differenz $E=P(\text{gleich})-P(\text{verschieden})$. Zeige an mindestens einer Zeile, welche Ergebnisse du für jeden der beiden Anteile zusammenfasst. (10 BE)
2. In der betrachteten lokalen Modellfamilie kann eine gemeinsame Ursache an der Quelle die Ergebnisse beider Seiten beeinflussen. Bei gegebener gemeinsamer Ursache hängt die Ergebnisregel jeder Station nur von ihrer eigenen Einstellung ab; zusätzliche lokale Zufallseinflüsse sind voneinander unabhängig. Unter den Versuchsbedingungen gilt für diese Modelle $S=\lvert E_{00}+E_{01}+E_{10}-E_{11}\rvert\le 2$. Die Indizes bezeichnen die beiden Einstellungen. Berechne $S$ und entscheide mit Begründung, was das Ergebnis über die Modellfamilie aussagt. (10 BE)
3. Ein zweiter Versuch verwendet nur ein festes Einstellungspaar. Die Zeichen sind in jeder Runde entgegengesetzt. Beschreibe eine lokale Vorbereitung, die das leistet. Welche Aussage über lokale Modelle erlaubt diese eine Beobachtung? (10 BE)

## Musterlösung

Gleich sind $(+,+)$ und $(-,-)$, verschieden sind $(+,-)$ und $(-,+)$. In den ersten drei Zeilen sind $\frac{16}{20}$ gleich und $\frac{4}{20}$ verschieden, also ist $E=0{,}6$. In der letzten Zeile sind $\frac{4}{20}$ gleich und $\frac{16}{20}$ verschieden, also ist $E=-0{,}6$. Es folgt $S=\lvert 0{,}6+0{,}6+0{,}6-(-0{,}6)\rvert=2{,}4$. Das überschreitet die Grenze 2. Kein Modell der angegebenen Familie reproduziert die vier exakten Verteilungen zugleich. Für das einzige Einstellungspaar im zweiten Versuch kann die Quelle eine Münze werfen und A das zugehörige Zeichen, B in derselben Runde das entgegengesetzte Zeichen mitgeben. Dazu genügt die gemeinsame Vorbereitung. Perfekte Antikorrelation bei einer Einstellungskombination allein schließt die lokalen Modelle nicht aus.

## Bewertung

A (10). 5 BE für die vollständige Partition der vier Zeichenpaare und die daraus bestimmten beiden Anteile für die vier Einstellungszeilen. Die Anteile einer Zeile ergänzen sich zu eins. 5 BE für den aus den Daten bestimmten vorzeichenrichtigen Kontrast gleich minus verschieden für alle vier Zeilen. Eine durchgehaltene falsche Gruppierung oder Normierung erbringt die erste Leistung nicht, eine ausdrücklich umgekehrte Definition erbringt die zweite nicht. Eine zutreffende Produktrechnung ist gleichwertig.

B (10). 5 BE für Einsetzen, Betrag und Vergleich mit der angegebenen Schranke. 5 BE für das physikalische Urteil über die gleichzeitige Vereinbarkeit aller vier Verteilungen mit der genannten Modellfamilie. Bei einem Rechenfehler gilt das richtig begründete Folgeurteil zum eigenen Wert: Für $S\le 2$ wird die Familie durch diesen Test nicht ausgeschlossen, für $S>2$ ist sie ausgeschlossen.

C (10). 5 BE für eine lokal ausführbare gemeinsame Vorbereitung und 5 BE für die Erklärung, weshalb Antikorrelation bei einem festen Einstellungspaar mit diesem Modell verträglich ist. Auch eine feste Vorbereitung entgegengesetzter Zeichen ist zulässig.

Bestanden ab 25,5 von 30 BE. Bei nachgewiesener Grundidee sind Teilpunkte für unvollständige Ausführungen möglich. Eine vollständig ausgelassene oder durchgehend fachlich falsch dargestellte der sechs Leistungen erhält 0 ihrer 5 BE. Je kleiner Rechen-, Vorzeichen- oder Schreibfehler höchstens 0,5 BE Abzug, einmal an der Fehlerstelle. Gleichwertige Begründungen gelten.

# Analyse joint outcomes for four pairs of settings

## Task

A source sends pairs to two separated stations A and B. On each round independent random choices determine the two settings. The pair of settings is jointly independent of the state of the source. Each station records a sign. The stations exchange no signals between choosing the settings and recording the outcomes. Every pair is recorded. The table gives exact model probabilities in units of $\frac{1}{20}$. Column labels give the sign at A first and the sign at B second.

| $(A,B)$ | $(+,+)$ | $(+,-)$ | $(-,+)$ | $(-,-)$ |
|---|---:|---:|---:|---:|
| $(a_0,b_0)$ | 8 | 2 | 2 | 8 |
| $(a_0,b_1)$ | 8 | 2 | 2 | 8 |
| $(a_1,b_0)$ | 8 | 2 | 2 | 8 |
| $(a_1,b_1)$ | 2 | 8 | 8 | 2 |

1. For each pair of settings find the fractions of matching and differing signs and their difference $E=P(\text{match})-P(\text{differ})$. Show for at least one row which outcomes you group together for each fraction. (10 points)
2. In the family of local models considered here, a common cause at the source may affect the outcomes on both sides. Given the common cause, the outcome rule at each station depends only on its own setting, and any additional local randomness is independent across the stations. Under the conditions of this experiment these models obey $S=\lvert E_{00}+E_{01}+E_{10}-E_{11}\rvert\le 2$. The subscripts identify the settings. Calculate $S$ and explain what the result implies about this family of models. (10 points)
3. A second experiment uses a single fixed pair of settings. The signs are opposite on every round. Describe a local preparation that produces this result. What conclusion about local models does this observation alone support? (10 points)

## Model solution

The matching outcomes are $(+,+)$ and $(-,-)$, and the differing outcomes are $(+,-)$ and $(-,+)$. In the first three rows, $\frac{16}{20}$ match and $\frac{4}{20}$ differ, giving $E=0.6$. In the last row, $\frac{4}{20}$ match and $\frac{16}{20}$ differ, giving $E=-0.6$. Thus $S=\lvert 0.6+0.6+0.6-(-0.6)\rvert=2.4$, above the bound of 2. No model in the specified family can reproduce all four exact distributions at once. In the experiment with one pair of settings the source can toss a coin, send the corresponding sign to A and send the opposite sign to B on that round. This common preparation suffices. Perfect anticorrelation for one pair of settings alone does not rule out the local models.

## Marking

A (10). Award 5 for partitioning all four sign pairs and determining the two fractions for the four settings. Each row’s fractions sum to one. Award 5 for determining the signed contrast match minus difference for the four rows. A sustained incorrect grouping or normalisation does not demonstrate the first performance; an explicitly reversed definition does not demonstrate the second. An equivalent correct calculation using products is accepted.

B (10). Award 5 for substitution, absolute value and comparison with the bound. Award 5 for deciding, with reasons, whether the stated family can account for all four distributions together. After a numerical slip, credit the conclusion justified by the learner’s own value: the test does not rule the family out for $S\le 2$ and rules it out for $S>2$.

C (10). Award 5 for a common preparation that can be implemented locally and 5 for explaining why anticorrelation for a fixed pair of settings is compatible with this model. A fixed preparation of opposite signs also works.

Pass at 25.5 out of 30. Award partial credit for incomplete work demonstrating the underlying idea. A performance omitted entirely or based throughout on a misconception earns none of its 5 points. Deduct at most 0.5 for each minor arithmetic, sign or transcription slip, once where it occurs. Accept equivalent reasoning.
