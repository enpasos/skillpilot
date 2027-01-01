# Planck's Radiation Law: does the course fit the lecture?

Date: 31 December 2026. Reader: Claude Opus 5.6, an AI reader that took no part in writing the course or the lecture. No human learner was involved in this reading.

The reader got the complete German text of the [lecture](../lecture/lecture.de.md) and of the course and worked without tools. The order named what is intended: the course teaches in small steps, uses no integrals, leaves out the general statistics of quantum particles, adds examples and checks, and says more about sunlight and the eye. The answer follows unedited. The decisions on its findings stand at the end.

## Chapter by chapter

| Lecture | Place in the course | Verdict |
|---|---|---|
| 1 Wie heiß ist die Sonne? | Course opening; "Was ein Spektrum zeigt", goal 1 | fits with a remark (semiconductors) |
| 2 Drei Faktoren | "Was ein Spektrum zeigt", goals 2–4 | fits |
| 3 Moden zählen | "Faktor 1", goals 1–2 | fits |
| 4 Wellenlänge zur Frequenz | "Faktor 1", goals 1–3 | fits with a remark (place of r = 2Lf/c) |
| 5 Photon | "Faktor 2" | fits |
| 6 Besetzung | "Faktor 3", goal 1 | fits |
| 7 Mittelwert | "Faktor 3", goal 2; table in "Das Gesetz aus drei Faktoren" | fits with a remark (place of the table) |
| 8 Das Gesetz | "Das Gesetz aus drei Faktoren" | fits with a remark (place of the check) |
| 9 Ofen zur Sonne | "Vom Ofen zur Sonne", goals 1–3 | fits with a remark (name of the data) |
| A Klassische Physik | Equipartition in Part I; "Faktor 2", goals 1–2 | fits with a remark (factor 4 and factor 8) |
| B Maximum | "Vom Ofen zur Sonne", goals 1 and 4 | fits |
| C Stimulierte Emission | "Einsteins Weg", goals 1–2 | fits |
| D Verstärkung | "Einsteins Weg", goal 3 | fits |
| E Sehen | "Vom Sonnenlicht zum Sehen" | fits with a remark (sodium, ultraviolet) |
| Boltzmann-Faktor | "Zwei Zustände im Vergleich" | fits |
| Erster Weg, both parts | "Warum exponentiell?"; "Woher die Temperatur kommt", goals 1–2 | fits with a remark (reason for the exponential) |
| Zweiter Weg, Entropie | "Woher die Temperatur kommt", goal 3 | fits |
| Gaußkurve | "Was Wärme bewegt" | fits |
| Tempo | "Teil I verbinden" | fits |

## Findings

**contradiction** – None. I recomputed these shared numbers:

- The shell gives π·1100²·200 = 7.60·10⁸ modes. The difference of the spheres gives 7.62·10⁸. Both texts agree.
- The band from 50 to 60 THz at 1000 K gives 2.82·10¹⁶ · 3.64·10⁻²⁰ J · 0.0769 = 79 µJ. The lecture reads 80 µJ from the drawing. The course explains this itself: "Rundest du die Höhe auf $8$, kommst du auf $80\,\mathrm{\mu J}$".
- The doubling table gives 1, 2.67, 4.27 and 2.01 in both.
- The solar peak gives 325/58.8 · 1000 K = 5527 K, so 5500 K in both. The course's 24.9 W and 24.8 W match the lecture's "$0{,}4\,\%$".
- The course's power and radius of the Sun give 5.77·10³ K. This matches 5772 K.
- At 5800 K, both have peaks at 341 THz (880 nm) and at 500 nm.
- The most probable speeds are 424 and 849 m/s in both.

**name** – One small point, a matter of taste. The lecture speaks of the "Referenzspektrum der Sonne außerhalb der Erdatmosphäre". The course speaks of "der Tabelle ASTM G173-03" and its column "extraterrestrial". These are the same data. The lecture shows the name ASTM G173 only in a link address, so a learner may think of two sources. Half a sentence in the course would settle it. The central letters and terms agree: $u_f$, $g(f)$, $E_{\mathrm{Ph}}$, $\bar n$, $q$, $x$, $r$, $w(E)$, $\beta$, $\Omega$, $A$, $B_{12}$, $B_{21}$, Mode, Modendichte and mittlere Besetzung.

**order** – Three small shifts. None breaks the argument, and all are matters of taste.

- The lecture counts modes with $r$ first and brings in the frequency in chapter 4. The course writes "$r=\frac{2L}\lambda=\frac{2L}c\,f$" before it counts. A learner who reads chapter 3 beside the first goal meets the frequency early. The mode density is still derived afterwards, as in the lecture.
- The lecture's doubling table stands in chapter 7, before the law. The course shows it after the law. It announces this: "siehst du im nächsten Baustein an einer Tabelle". The reason is visible, because the table there explains the peak.
- The lecture makes the check at small frequencies before it writes down the law: "Die Probe geht auf." The course makes the full check after the law. It already gives the short form with the mean photon number: "Mal $hf$ sind das $k_BT$ je Mode, also der klassische Wert."

**gap** – None that concerns the understanding of the law.

**note** – Five points. The first two are useful for a learner, but neither misleads. The others are minor.

- *Factor 4 and factor 8.* The lecture says in supplement A: "Bei jeder Verdopplung der Frequenz enthält ein gleich breites Band viermal so viele Moden." The course says of ranges that each reach twice as far: "Er enthält also achtmal so viel Energie wie der vorige." A quick reader may see a conflict. There is none, because the lecture keeps the band width fixed and the course doubles it. The course resolves it: "Die größere Höhe allein brächte nur den Faktor vier, die doppelte Breite bringt noch einmal den Faktor zwei." The course argument is also the more complete proof that the sum diverges.
- *Sodium lines.* The lecture explains the two sodium lines by "höhere, kühlere Schichten", which "strahlen schwächer". The course gives the same explanation for lines in general. It then limits the temperature calculation for the centre of very strong lines "wie der des Natriums": "Nur verrät seine Helligkeit nicht mehr zuverlässig, wie warm es dort ist." This is a refinement and not a conflict. The course keeps the main statement that this light also comes from higher layers. A learner who reads both should notice that sodium is the lecture's main example and the course's exception.
- *Ultraviolet.* The lecture says: "Ozon absorbiert einen großen Teil der Ultraviolettstrahlung." The course says that ozone removes "den kurzwelligen Teil des Ultravioletten fast ganz", and that scattering also weakens the long-wave part. In the course table, 16.6 W are missing from 280 to 315 nm and 40.1 W from 315 to 400 nm. The course is more precise here, and the two statements can stand side by side.
- *Reason for the exponential.* The lecture argues with "Die einzige stetige Kurve mit dieser Eigenschaft". The course argues that a reservoir "behält nie einen größeren Anteil, wenn er mehr Energie abgibt". Both arguments are valid and lead to the same function. This is a matter of taste.
- *Semiconductors.* The lecture mentions "wie Halbleiter in Solarzellen und Computern funktionieren". The course treats the laser but not semiconductors. The lecture only names them as an outlook, so nothing is lost for the law.

## Judgement

The course fits the lecture well. It follows the same line of three questions, three factors, product, limiting cases, Sun and Einstein, and it uses the same symbols, key examples and numbers. I found no contradiction and no missing step that the law needs. The remaining points are small shifts in order, one source name and some refinements, and none of them would mislead a learner who reads both.

Result: fits

## Decisions on the findings

Course and lecture stay as they are.

- **The name of the solar data.** Both texts use the reference spectrum ASTM G173-03. The lecture links it, and the [description of the lecture](../lecture/README.md) names it.
- **The three shifts in the order.** The frequency enters one lesson earlier, and the doubling table and the full check at small frequencies follow the law. The course announces the table and gives the check in a short form before the law. The argument keeps the order of the lecture.
- **The notes.** About the band widths, the sodium lines and the ultraviolet light the course goes further than the lecture, and both statements hold side by side. The outlook on semiconductors belongs to the lecture alone.
