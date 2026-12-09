# Mathematik · Aufgabenkanten ohne Prüfung (#437)

Stand vom 9. Dezember 2026. Ausgangsstand war `3afb98816b` (`main` nach #444). Mathematikkatalog, Mathematikansichten und Semantikledger der Mathematik sind dort byteweise gleich wie auf `8d6ba8ba89`, auf dem Überdeckung, Hüllen, Rollen und Aufgabenorte zuerst gerechnet wurden. Auf `3afb98816b` nachgerechnet: Wissenskontext, Rollen und Aufgabenorte sind gleich, die Seed-Prüfung läuft gegen `3afb98816b`. Danach ist `main` mit LK B1 (#453, `5c9616d304`) eingemischt. LK B1 ändert nur die Leistungskursaufgabe `68a262fc`, die keine der 27 Aufgaben ist und von keinem Ziel verlangt wird. Das Paket liegt jetzt auf LK B1: Sein [Änderungsbeleg](mathematik-katalogaenderung.actual.json) hat den Katalog mit LK B1 als Vorgänger. Überdeckung, Hüllen, Rollen, eigene Pflichten, Seeds und V9 sind auf dem vereinigten Stand nachgerechnet und gleich; es ändern sich nur die Gesamtzahlen der Kanten und Aufgaben und der Paketdigest (Abschnitt „Nach dem Merge mit `main`“ unter [Läufe](#läufe)).

27 Mathematikaufgaben der hessischen Ansichten setzten 79 Ziele direkt voraus, die keine ihrer Teilaufgaben prüft. Eine direkte `requires`-Kante einer Aufgabe ist eine Anrechnung: Wer die Aufgabe besteht, dem wird das Ziel angerechnet. Zwei unabhängige Lesungen (gpt-6.2-astra und gpt-6.2-sol) beurteilen alle 79 Kanten als „nicht geprüft“ (Issue #437). Die zehn Kanten, bei denen die Lesungen uneinig sind, gehören nicht zu diesem Paket und bleiben.

Dieses Paket nimmt 18 der 79 Kanten von 13 Aufgaben heraus (Variante A4): 17 direkte `requires`-Kanten samt ihrem Eintrag in `examData.coveredGoalIds` und eine Beziehung, die seit Fall 9 nur noch in `coveredGoalIds` stand (`2f8a3a90 → 68d4faef`). 61 Kanten bleiben als ausgewiesene Ausnahme: 56, weil sonst ein reguläres Ziel keinen direkten atomaren Weg zu einer Endaufgabe mehr hat, 2, weil die Ansichten sonst nicht lernbar gruppiert sind, und 3, weil sonst ein gespeicherter Plan veralten könnte (Abschnitt [Bleibt bis zur eigenen Aufgabe](#bleibt-bis-zur-eigenen-aufgabe)). Es kommt keine Kante hinzu, auch keine Ersatzkante (Abschnitt [Keine Ersatzkante](#keine-ersatzkante)). Elf weitere Ziele, die dadurch die Voraussetzungshülle ihrer Aufgabe verlassen und die keine Teilaufgabe prüft, verlassen `coveredGoalIds` (R3). Aufgabentext, Musterlösung, Bewertung und Punkte bleiben unverändert.

Die Entscheidung für Variante A traf der Koordinator (Claude) am 9. Dezember 2026, wie bei den Physikkanten von #428: Die Regel der Endaufgaben bleibt, und es geht die größte Teilmenge der 79 Kanten, mit der `validate:graph` die Regeln `GVR-012` und `CQR-102` besteht. Die Erweiterung zu A3 um die zwei Kanten der Ansichten und die drei Kanten der gespeicherten Pläne folgt derselben Regel für die Prüfung der Mathematikansichten und für die Auflage des Auftrags, dass kein gespeicherter Plan ungültig wird (Abschnitt [Auswahl](#auswahl-der-entfernten-kanten)). Beide Erweiterungen hat der ausführende Agent gewählt, und der Koordinator hat sie angenommen. Variante A3 setzte außerdem drei Ersatzkanten. Die unabhängige Prüfung (gpt-6.2-sol, nur lesend, 9. Dezember 2026) fand, dass keine Teilaufgabe deren Ziele vollständig prüft, und hielt das Paket deshalb für nicht mergefähig. Der Koordinator entschied am selben Tag, die Ersatzkanten zurückzunehmen; das ist Variante A4. Keine dieser Entscheidungen ist eine des Product Owners.

Alle abgeleiteten Dateien sind mit ihren Erzeugern neu erzeugt. Keine Ansicht ändert sich.

## Katalogänderung

| Aufgabe | entfernt (kein Teil prüft es) | Hülle vorher → jetzt |
|---|---|---:|
| `10a77422` Aufgabe 7 (Jahrgangsstufe 8, 6 BE) | `2f598bc7` Schnittpunkte zweier Geraden berechnen | 35 → 32 |
| `296fdd9f` Ableitungen am Graphen deuten | `0404f20e` Begriff der Stammfunktion verstehen | 48 → 45 |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `68d4faef` Abstand zweier Punkte im Raum berechnen, `79c4cd21` Lotfußpunktverfahren zur Punkt-Ebene-Abstandsbestimmung anwenden | 102 → 96 |
| `450a77d6` Extremwertprobleme modellieren | `c3c057a3` Ableitungen von $e^x$ und $a^x$ verwenden | 90 → 87 |
| `5886c6e8` Wachstums- und Bestandsmodelle vertiefen | `e7350739` Parameteruntersuchungen mit Exponentialfunktionen (LK), `93fcf49d` Stammfunktionen durch Ableiten nachweisen | 61 → 45 |
| `6420e4be` Integralmodelle in Sachkontexten anwenden | `3862890e` Bestimmtes Integral als Grenzwert von Ober- und Untersummen sowie als Bestandsänderung deuten | 58 → 57 |
| `81823f27` Lineare Abbildungen mit Matrizen beschreiben | `35558905` Zentrische Streckungen am Koordinatenursprung mit Matrizen darstellen | 37 → 36 |
| `9634bfe1` Exponentialfunktionen und Ableitungsregeln anwenden | `ccd47872` Eulersche Zahl e näherungsweise bestimmen | 84 → 83 |
| `99e45593` Hypothesentests durchführen und bewerten | `ae483d98` Hypothesentests bei verändertem Stichprobenumfang variieren | 50 → 49 |
| `a8525adc` Komplexe Zahlen sicher anwenden | `8e18154d` Einheitswurzeln komplexer Zahlen am Einheitskreis deuten (LK) | 67 → 66 |
| `bd2c5e29` Funktionsverknüpfungen und Transformationen untersuchen | `6517427b` Einfache gebrochen rationale und Wurzelfunktionen ableiten, `91311908` Eigenschaften von Funktionsverkettungen graphisch begründen (LK) | 85 → 55 |
| `c87597fd` Exponentielle Modelle auswerten | `3a5bf7e5` Besonderheit der natürlichen Exponentialfunktion erläutern, `ccd47872` Eulersche Zahl e näherungsweise bestimmen | 45 → 43 |
| `e7013f6e` Funktionen und Darstellungen analysieren | `8fa32a68` Eigenschaften exponentieller Funktionen der Form $a^x$ beschreiben, `56b4acb5` Schnittwinkel zwischen Funktionsgraphen deuten | 88 → 85 |

Die Hülle zählt alle atomaren Ziele, die die Aufgabe direkt oder über andere Ziele verlangt, über alle Gymnasialkataloge. Die Ziele, die eine Hülle verlassen, sind für alle 27 Aufgaben dieselben, die `knowledge-context --full` vorher und nachher unter „Gesichert“ verliert ([Wissenskontext](knowledge-context.actual.json)). Keine Aufgabe gewinnt ein Ziel. 14 der 27 Aufgaben sind unverändert, auch `3045f00d` und `e45a39e5` (Abschnitt [Auswahl](#auswahl-der-entfernten-kanten)).

`2f8a3a90 → 68d4faef` stand seit Fall 9 nur noch in `coveredGoalIds`; hier verlässt es diese Liste. `2f8a3a90 → 79c4cd21` geht, `2f8a3a90 → 36e0de23` aus Fall 9 bleibt; eine neue Ausgabe der Aufgabe gibt es nicht. `ccd47872` (Eulersche Zahl) verlassen zwei Aufgaben, `9634bfe1` und `c87597fd`: 18 entfernte Kanten führen auf 17 Ziele.

Der Mathematikkatalog hatte auf dem Ausgangsstand 1599 statt 1616 Kanten (17 aus `requires` entfernt, keine hinzu). LK B1 nimmt eine Kante hinzu (1617 auf `main`); auf dem vereinigten Stand sind es 1600, und `check:transitive-minimality` zählt im Mathematikkatalog 1600 Kanten und keinen Befund.

### Keine Ersatzkante

Variante A3 setzte drei direkte Ersatzkanten auf Ziele, die mit dem Entfernen aus der Hülle ihrer Aufgabe fielen und die eine Teilaufgabe braucht. Die unabhängige Prüfung las die Teilaufgaben gegen die Zieltexte. Für alle drei fand sie, dass die Aufgabe das Ziel nur zum Teil prüft:

| Aufgabe | zurückgenommene Ersatzkante | was die Teilaufgaben prüfen und was fehlt |
|---|---|---|
| `296fdd9f` Ableitungen am Graphen deuten | `845440ce` Zusammenhang von f und f′ am Graphen beschreiben | Nr. 2 bis 4 (`e_deriv_2` bis `e_deriv_4`) prüfen Ableitungsrechnung und Monotonie. Schlüsse vom Graphen von $f$ auf $f'$ und umgekehrt prüft keine Teilaufgabe. |
| `5886c6e8` Wachstums- und Bestandsmodelle vertiefen | `845440ce` Zusammenhang von f und f′ am Graphen beschreiben | Nr. 2 und 3 (`q1_log_2`, `q1_log_3`) prüfen Stillstand und Wachstum an einer gegebenen Differentialgleichung. Der Vergleich von Graphen und die umgekehrte Schlussrichtung fehlen. |
| `bd2c5e29` Funktionsverknüpfungen und Transformationen untersuchen | `a12bef54` Allgemeinen Transformationsterm interpretieren | Nr. 1 (`q2_fun_1`) deutet eine konkrete vertikale Streckung und Verschiebung an einem gegebenen Term. Stauchungen, Spiegelungen und der allgemeine Transformationsterm fehlen. Die Fassung A3 dieses Belegs schrieb fälschlich, der Term werde aufgestellt. |

Eine Ersatzkante hätte also wieder ein Ziel angerechnet, das die Aufgabe nicht prüft. Variante A4 nimmt die drei Kanten zurück und setzt keine andere. Ohne sie bestehen `GVR-012` und `CQR-102` unverändert, und keine Ansicht ändert sich. Die Hüllen der drei Aufgaben werden kleiner: `296fdd9f` 48 → 45, `5886c6e8` 61 → 45 und `bd2c5e29` 85 → 55, in A3 waren es 46, 47 und 76. Der Wissenskontext dieser Aufgaben führt damit den Zusammenhang von $f$ und $f'$ (`296fdd9f`, `5886c6e8`) und die Transformationen von Funktionsgraphen (`bd2c5e29`) nicht mehr als gesichert, obwohl die Teilaufgaben Teile davon benutzen. Ob eine erweiterte Bewertung oder eine eigene Aufgabe diese Ziele vollständig prüfen soll, gehört zum Folgepaket (Abschnitt [Pflichten danach](#pflichten-danach)).

### Deckungsangaben (R3)

Elf Ziele verlassen die Hülle ihrer Aufgabe, keine Teilaufgabe prüft sie, und sie standen ohne eigene Kante in `coveredGoalIds`. Sie verlassen diese Liste: `10a77422 → ae772695` Geradengleichungen linearer Funktionen aufstellen; `296fdd9f →` `01acfcc8` Von der Ableitung an einer Stelle zur Ableitungsfunktion übergehen, `845440ce` Zusammenhang von f und f′ am Graphen beschreiben; `bd2c5e29 →` `61686d85` Einfache gebrochen rationale Funktionen untersuchen, `62a1c6f2` Symmetrieeigenschaften verschobener Funktions- und Ableitungsgraphen begründen, `ebc41c8b` Eigenschaften von Funktionssummen graphisch begründen (LK), `0c5e2ed1` Eigenschaften von Funktionsprodukten graphisch begründen (LK), `dd6c5e08` Verschiebungen von Funktionsgraphen beschreiben, `772b11c9` Streckungen und Stauchungen von Funktionsgraphen beschreiben, `4c6369b0` Spiegelungen von Funktionsgraphen beschreiben, `a12bef54` Allgemeinen Transformationsterm interpretieren. `296fdd9f → 845440ce` und die vier Transformationsziele von `bd2c5e29` kommen in A4 hinzu, weil die Ersatzkanten fehlen. Mit den 18 entfernten Beziehungen verlassen 29 Einträge `coveredGoalIds`; keiner kommt hinzu.

## Auswahl der entfernten Kanten

**Regeln.** `CQR-102` und `GVR-012` verlangen für jedes reguläre Ziel einen direkten atomaren Weg von einer Endaufgabe; `GVR-012` ist für Mathematik Sek I und Sek II Pflicht. Mit allen 79 Entfernungen fiel `validate:graph` mit 204 Fehlern: 102 Ziele (101 der Sek II, eines der Sek I) unter beiden Regeln ([Überdeckung](terminal-path-cover.actual.json), `gateFailuresWithAllRemovals`).

**Exakte Überdeckung.** Für jede der 79 Kanten bestimmt der echte Code der Regeln (`app/scripts/lib/directAtomicRouteCoverage.ts`), welche der 102 Ziele allein diese Kante wieder an einen Weg anschließt. Gesucht ist die kleinste Menge von Kanten, die alle 102 Ziele anschließt. 56 Kanten sind für mindestens ein Ziel die einzige: Sie müssen bleiben, und sie schließen zusammen schon alle 102 Ziele an. Die kleinste Menge ist damit eindeutig; es gibt keine Alternative, und der vereinbarte Gleichstand (das thematisch nähere Ziel nach Abschnitt der hessischen LK-Ansicht oder Q-Phase) war nicht nötig. Mit den 23 übrigen Entfernungen besteht `validate:graph`.

**Ansichten.** Zwei dieser 23 Entfernungen bricht die Prüfung der Mathematikansichten (`scripts/normalize_mathematics_stage_views.py --check` in `check:math-duration-composition-views` und `test_all_live_mathematics_views_are_normalized`): Geschwister einer Gruppe müssen als zusammenhängende Einheiten lernbar sein.

- Ohne `3045f00d → f65ab452` ist in Thüringen `b9f2cf6b` Rotationskörper beschreiben und deuten der einzige frühe Verbraucher von `f65ab452` Zylindermantel aus dem Kreisumfang herleiten. Der Normalisierer legt das Zwischenziel dann zu seinem Verbraucher: aus den Grundlagen „Spätere Flächen-, Kreis- und Körpervorstellungen“ in die Gruppe „Oberflächeninhalte und Volumina von Kugeln deuten und anwenden“ der Jahrgänge 7/8. `b9f2cf6b` Rotationskörper beschreiben und deuten verlangt `f65ab452`, `bb227e31` Kugelvolumen verlangt `b9f2cf6b`: Die beiden Geschwister verlangen einander (sechs Konflikte in `de-th-gk`, `de-th-lk`, `de-th-seki`).
- Ohne `6420e4be → ece68088` hat `ece68088` Bestände aus Änderungsraten und Anfangsbestand rekonstruieren und deuten in Brandenburg und Berlin keinen Bedarf mehr in Q1 und rückt nach seiner Quellzuordnung nach Q2. Das teilt den Q1-Teilbaum `93ac7fc8` Einführung in die Integralrechnung; seine Kinder `460b3df5` Integralbegriff, Bestandsrekonstruktion und Hauptsatz und „Hauptsatz der Differential- und Integralrechnung nutzen“ verlangen einander (16 Konflikte in den acht GK-, LK- und Oberstufenansichten von BB und BE).

Mit beiden Kanten besteht die Prüfung ohne Konflikt; ohne eine von ihnen bleiben die Konflikte ihres Landes. Beide bleiben deshalb, bis eine geprüfte Reparatur der Gruppierung in diesen Ansichten vorliegt. `3045f00d` behält damit genau seinen Ausgangsstand; seine Ersatzkante `1dd0266c` aus Variante A entfällt.

**Gespeicherte Pläne.** Drei weitere Entfernungen nehmen Ziele aus jedem Lernumfang eines Landes und einer Stufe: `e45a39e5` Aussagen präzise begründen und prüfen → `4c6369b0` Spiegelungen von Funktionsgraphen beschreiben, → `772b11c9` Streckungen und Stauchungen von Funktionsgraphen beschreiben und → `dd1d9f9c` Beweislücken identifizieren (LK). Die Sek-I-Sichten von Baden-Württemberg und Rheinland-Pfalz (G8 und G9) führen `e45a39e5` als Ziel im Abschnitt „Sekundarstufe II › Qualifikationsphase › Übungen Prozesskompetenzen“, und die drei Ziele stehen dort nur als Vorbereitungen dieser Aufgabe. Ohne die Kanten fallen sie heraus: in `de-bw-seki` `4c6369b0` und `772b11c9`, in `de-rp-seki-g8` und `de-rp-seki-g9` alle drei (gemessen mit den erzeugten Ansichten der Variante A2). Das betrifft jede lernende Person dieser Bereiche, deren Kurs die Aufgabe anbietet, also ohne gespeicherten Kurs, mit LK oder mit beiden Kursen. Hat ihr gespeicherter Plan einen Block auf diesem Abschnitt oder einem Abschnitt darüber, hat er die Ziele erfasst. Regel E vom 7. Dezember 2026 liest ein erfasstes Ziel nur dann weg, wenn es im weitesten Umfang von Land und Stufe liegt; sonst liest sich der Plan als veraltet (`LearnerService.goalsOutsideLearningScope`). Der Auftrag verlangt, dass kein gespeicherter Plan ungültig wird. Die drei Kanten bleiben deshalb, bis die Sek-I-Sichten dieser Länder geprüft repariert sind oder der Product Owner das Veralten solcher Pläne annimmt. Mit ihnen ändert sich keine Ansicht: Auch die Verschiebung von `4c6369b0` und `772b11c9` aus der Einführungs- in die Qualifikationsphase von Niedersachsen, die A2 auslöste, entfällt. `e45a39e5` behält genau seinen Ausgangsstand.

## Bleibt bis zur eigenen Aufgabe

61 der 79 Kanten bleiben in `requires` und in `examData.coveredGoalIds`, wo sie vorher standen. Beide Lesungen beurteilen jede von ihnen als „nicht geprüft“; ihre Begründungen stehen je Kante im [Nachfolgebeleg](task-edge-successor.actual.json). Die Kanten bleiben also eine Anrechnung ohne Prüfung. Das ist der Fehler, den #437 behebt; hier bleibt er bewusst und ausgewiesen bestehen.

| Aufgabe | Ziel | Grund | wieder angeschlossen gegenüber dem Entfernen aller 79 Kanten (fett: nur durch diese Kante) |
|---|---|---|---|
| `1969d4dc` Funktionenscharen und Ortskurven untersuchen | `0e8417d7` Integrale bei verknüpften Exponential- und ganzrationalen Funktionen berechnen | einziger Weg | **`0e8417d7`**, **`93fcf49d`**, **`ccfd4e60`** |
| `1969d4dc` Funktionenscharen und Ortskurven untersuchen | `49f9059a` Exponential- und Potenzfunktionen asymptotisch vergleichen | einziger Weg | **`49f9059a`** |
| `1969d4dc` Funktionenscharen und Ortskurven untersuchen | `f1eee698` Bildungsgesetze zu Folgengliedern aufstellen (LK) | einziger Weg | **`10efb267`**, **`6a66b4f5`**, **`f1eee698`** |
| `1969d4dc` Funktionenscharen und Ortskurven untersuchen | `315093d4` Reihendarstellung der eulerschen Zahl angeben (LK) | einziger Weg | **`1b664036`**, **`315093d4`**, **`3773bd34`**, **`4d55ba50`**, **`565fcd3f`**, **`911f3200`**, **`b66d13c5`**, **`c66cb27b`**, **`ccd47872`** |
| `226e5c66` Integrationsmethoden gezielt auswählen | `649b673c` Intervalladditivität und Linearität von Integralen nutzen | einziger Weg | **`649b673c`** |
| `226e5c66` Integrationsmethoden gezielt auswählen | `bfc2bf06` Flächeninhalte mithilfe uneigentlicher Integrale ermitteln (LK) | einziger Weg | **`bfc2bf06`** |
| `296fdd9f` Ableitungen am Graphen deuten | `7e613c02` Lokale Differenzierbarkeit am Graphen beurteilen | einziger Weg | **`7e613c02`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `857c1c46` Schnittgerade zweier Ebenen bestimmen (LK) | einziger Weg | **`857c1c46`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `6481fc23` Geeignete Lösungsstrategien für lineare Gleichungssysteme auswählen | einziger Weg | **`6481fc23`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `58f613da` Besondere Lagen von Geraden zu Koordinatenachsen und Koordinatenebenen untersuchen | einziger Weg | **`58f613da`**, **`a9fde754`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `5f90df42` Parameterabhängige Winkel und Lagebeziehungen untersuchen | einziger Weg | **`5f90df42`**, **`bda6a659`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `7bb3c312` Vektorprodukt für Normalenvektoren und Flächeninhalte anwenden (LK) | einziger Weg | **`7bb3c312`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `edaf0bb4` Geradenscharen untersuchen (LK) | einziger Weg | **`edaf0bb4`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `fd4b7145` Ebenenscharen in Koordinatengleichung untersuchen (LK) | einziger Weg | **`fd4b7145`** |
| `2f8a3a90` Geraden, Ebenen und Schnittfiguren analysieren | `eb112b6f` Parabelbahnen mithilfe von Parametern darstellen (LK) | einziger Weg | **`492463cf`**, **`eb112b6f`** |
| `3045f00d` Aufgabe 5 (Jahrgangsstufe 8, 7 BE) | `f65ab452` Zylindermantel aus dem Kreisumfang herleiten | Ansichten | – (siehe unten) |
| `450a77d6` Extremwertprobleme modellieren | `250daae6` Einfache Parametertransformationen in Funktionsuntersuchungen nutzen | einziger Weg | **`250daae6`** |
| `450a77d6` Extremwertprobleme modellieren | `4b16fce6` Anschlussbedingungen ohne Sprung und Knick modellieren | einziger Weg | **`4b16fce6`**, **`6947245e`**, **`8e1b0d9c`**, **`b88cbf71`**, **`d4f2d4e2`**, **`d78946f9`**, `e9c401b1` |
| `4c319dfd` Formale Verfahren und Werkzeuge reflektiert einsetzen | `97b03cce` RSA-Verfahren mathematisch erläutern und anwenden (LK) | einziger Weg | `16767f5e`, **`474fe553`**, `701b3942`, **`97b03cce`**, `a7c2aa01`, `c1f08d89`, `c371b3f0`, `d8cbf2bd`, `dd1d9f9c`, `e4eaff7f` |
| `4c319dfd` Formale Verfahren und Werkzeuge reflektiert einsetzen | `1c1754b7` Faktorisierungsverfahren erläutern (LK) | einziger Weg | `16767f5e`, **`1c1754b7`**, `701b3942`, `a7c2aa01`, `c1f08d89`, `c371b3f0`, **`d32f599e`**, `d8cbf2bd`, `dd1d9f9c`, `e4eaff7f` |
| `6420e4be` Integralmodelle in Sachkontexten anwenden | `647888d2` Integrationsgrenzen und Parameter bestimmen | einziger Weg | **`647888d2`** |
| `6420e4be` Integralmodelle in Sachkontexten anwenden | `f4935b24` Uneigentliche Integrale berechnen (LK) | einziger Weg | **`f4935b24`** |
| `6420e4be` Integralmodelle in Sachkontexten anwenden | `ece68088` Bestände aus Änderungsraten und Anfangsbestand rekonstruieren und deuten | Ansichten | – (siehe unten) |
| `7337049a` Darstellungen sicher wechseln und bewerten | `7c4e8d59` Handrechnung mit digitaler Kontrolle kombinieren | einziger Weg | **`56f9632d`**, **`7c4e8d59`** |
| `77940875` Zufallsexperimente und Modelle vergleichen | `3e974075` Datenaussagen mit bedingten Wahrscheinlichkeiten kritisch prüfen | einziger Weg | **`3e974075`** |
| `81823f27` Lineare Abbildungen mit Matrizen beschreiben | `803d910d` Parallelprojektionen auf Ursprungsebenen mit Matrizen darstellen (LK) | einziger Weg | **`803d910d`** |
| `97fb270f` Differenzialgleichungen im Kontext interpretieren | `58fda9b4` Differenzialgleichungen zweiter Ordnung untersuchen (LK) | einziger Weg | **`28cdee95`**, **`58fda9b4`** |
| `99b3435a` Problemlösestrategien reflektiert wählen | `86022c15` Spezial- und Extremfälle nutzen | einziger Weg | **`86022c15`** |
| `99b3435a` Problemlösestrategien reflektiert wählen | `909d8b16` Modell gezielt anpassen | einziger Weg | **`909d8b16`**, **`e02b994f`** |
| `99e45593` Hypothesentests durchführen und bewerten | `03357e70` Tests vergleichen und bewerten (LK) | einziger Weg | **`03357e70`** |
| `9cf020ee` Verteilungen in Kontexten nutzen | `42d300e3` Einfluss von n und p auf Binomialverteilungen analysieren | einziger Weg | **`42d300e3`** |
| `9cf020ee` Verteilungen in Kontexten nutzen | `5b54f272` Relative Streuung binomialverteilter Zufallsgrößen berechnen (LK) | einziger Weg | **`5b54f272`** |
| `9cf020ee` Verteilungen in Kontexten nutzen | `d81bc960` Binomialkoeffizienten kombinatorisch deuten und in einfachen Fällen berechnen | einziger Weg | **`d81bc960`** |
| `9cf020ee` Verteilungen in Kontexten nutzen | `5927ca6a` Zufallsgrößen beschreiben und Wahrscheinlichkeitsverteilungen in Tabellen und Diagrammen nutzen | einziger Weg | **`5927ca6a`** |
| `9cf020ee` Verteilungen in Kontexten nutzen | `b431148b` Annähernd normalverteilte Zufallsgrößen in Situationen erkennen | einziger Weg | **`b431148b`** |
| `a8525adc` Komplexe Zahlen sicher anwenden | `5ba7b5aa` Komplexe Zahlen algebraisch dividieren | einziger Weg | **`5ba7b5aa`** |
| `b9a501c4` Mathematische Ergebnisse adressatengerecht kommunizieren | `fc2cf102` Kooperativ Ergebnisse erarbeiten | einziger Weg | **`ded082ed`**, **`fc2cf102`** |
| `c83dc2d1` Statistische Daten und Verteilungen abgleichen | `aeb947a2` Experimentdaten mit Kenngrößen auswerten | einziger Weg | `616c72a4`, `83a5546e`, **`aeb947a2`** |
| `c83dc2d1` Statistische Daten und Verteilungen abgleichen | `1cefd1ad` Herleitung der Poisson-Verteilung als Grenzfall (LK) | einziger Weg | **`1cefd1ad`** |
| `c83dc2d1` Statistische Daten und Verteilungen abgleichen | `5dbf149c` Normalverteilung zur Modellierung von Messdaten verwenden (LK) | einziger Weg | **`5dbf149c`** |
| `c83dc2d1` Statistische Daten und Verteilungen abgleichen | `455ef29a` Weitere stetige Verteilungen exemplarisch nutzen (LK) | einziger Weg | **`44dba16e`**, **`455ef29a`** |
| `c83dc2d1` Statistische Daten und Verteilungen abgleichen | `7d9c565c` Normalverteilungsdichte über μ, σ und Grapheneigenschaften beschreiben (LK) | einziger Weg | **`7d9c565c`** |
| `c83dc2d1` Statistische Daten und Verteilungen abgleichen | `18293a33` Statistische Erhebungen exemplarisch planen und dokumentieren | einziger Weg | **`18293a33`** |
| `c83dc2d1` Statistische Daten und Verteilungen abgleichen | `75efcc7c` Veröffentlichte Erhebungen kritisch beurteilen | einziger Weg | `616c72a4`, **`75efcc7c`**, `83a5546e` |
| `e45a39e5` Aussagen präzise begründen und prüfen | `81527aac` Beweis durch Kontraposition | einziger Weg | **`740ab443`**, **`81527aac`** |
| `e45a39e5` Aussagen präzise begründen und prüfen | `9ea981ed` Beweis mit Fallunterscheidung | einziger Weg | **`9ea981ed`** |
| `e45a39e5` Aussagen präzise begründen und prüfen | `772b11c9` Streckungen und Stauchungen von Funktionsgraphen beschreiben | gespeicherte Pläne | – (siehe unten) |
| `e45a39e5` Aussagen präzise begründen und prüfen | `4c6369b0` Spiegelungen von Funktionsgraphen beschreiben | gespeicherte Pläne | – (siehe unten) |
| `e45a39e5` Aussagen präzise begründen und prüfen | `dd1d9f9c` Beweislücken identifizieren (LK) | gespeicherte Pläne | – (siehe unten) |
| `e7013f6e` Funktionen und Darstellungen analysieren | `0b47fec8` Verhalten ganzrationaler Funktionen im Unendlichen beschreiben | einziger Weg | **`0b47fec8`** |
| `e7013f6e` Funktionen und Darstellungen analysieren | `1801c759` Funktionsgleichungen aus Graphen bestimmen | einziger Weg | **`1801c759`** |
| `e7013f6e` Funktionen und Darstellungen analysieren | `71f62cfa` Vielfachheiten und Graphverhalten aus Linearfaktoren deuten | einziger Weg | **`46166788`**, **`51e80e7b`**, **`71f62cfa`** |
| `e96bc8e4` Aufgabe 4 (Jahrgangsstufe 8, 6 BE) | `647ec09d` Formale Schreibweisen situationsgerecht nutzen | einziger Weg | **`647ec09d`** |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `08b80080` Funktionsklassen argumentativ vergleichen | einziger Weg | **`08b80080`**, `e9c401b1` |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `1675fdde` Anzahl von Graph-Schnittpunkten anschaulich begründen | einziger Weg | **`1675fdde`**, **`56b4acb5`** |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `27bdc580` Heuristischen Stetigkeitsbegriff zum Argumentieren nutzen | einziger Weg | **`27bdc580`** |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `e75ec65a` Besondere Lagen von Geraden und Ebenen begründen | einziger Weg | **`e75ec65a`** |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `f2a12269` Teilungsverhältnisse bei Volumina untersuchen | einziger Weg | **`5d9c156b`**, **`9f9c7ece`**, **`f2a12269`** |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `d8305a49` Wahrscheinlichkeiten anhand von Termen vergleichen | einziger Weg | **`d8305a49`** |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `21fa0c22` Zufallsexperimente und Ereignisse aus Termen formulieren | einziger Weg | **`21fa0c22`**, **`71d1fd4d`** |
| `f77b9b40` Problemlösestrategien und Argumente entwickeln | `ae3483e3` Entscheidungsregel oder Stichprobenumfang aus Gütefunktionsgraphen bestimmen (LK) | einziger Weg | **`ae3483e3`**, **`ae483d98`** |

„einziger Weg“: Die letzte Spalte nennt die Ziele, die diese Kante allein wieder an einen direkten atomaren Weg von einer Endaufgabe anschließt, gemessen am Entfernen aller 79 Kanten (`covers` im [Überdeckungsbeleg](terminal-path-cover.actual.json)). Fett sind die Ziele, die keine andere der 79 Kanten wieder anschließt. Jede der 56 Kanten hat mindestens eines und muss deshalb bleiben. Fällt eine dieser Kanten allein weg, verlieren nur ihre fetten Ziele den Weg: ohne `4c319dfd → 97b03cce` etwa nur `97b03cce` und `474fe553`. „Ansichten“ und „gespeicherte Pläne“: siehe [Auswahl](#auswahl-der-entfernten-kanten).

**Wie es weitergeht.** Das Folgepaket K437b baut für die 102 Ziele, die heute nur über eine dieser 56 Kanten einen Weg haben (101 der Sek II und `647ec09d` Formale Schreibweisen situationsgerecht nutzen der Sek I), eigene Aufgaben und nimmt danach die Kanten heraus. Für die zwei Kanten der Ansichten braucht es vorher eine geprüfte Reparatur der Gruppierung in Thüringen und in Brandenburg und Berlin, für die drei Kanten von `e45a39e5` eine geprüfte Reparatur der Sek-I-Sichten von Baden-Württemberg und Rheinland-Pfalz oder die Annahme des Product Owners, dass dort ein gespeicherter Plan veralten darf. K437b ist nicht Teil dieses Pakets.

## Drei Aufgaben im Grundkurs

`97fb270f`, `99e45593` und `c83dc2d1` bietet der Grundkurs weiter nicht an. Jede verlangt nach wie vor ein Ziel nur des Leistungskurses über eine Kante, die bleibt: `97fb270f → 58fda9b4`, `99e45593 → 03357e70`, `c83dc2d1 → 1cefd1ad`, `5dbf149c`, `455ef29a`, `7d9c565c`. Die Kursregel ändert in keiner Ansicht ein Angebot.

Die eigenen Tags (`GK`, `LK`) von `97fb270f` und `c83dc2d1` stimmen mit dem hessischen Kerncurriculum 2024 überein (Q1.5 b01/b02 und Q3.5 b01/b03, beide Kurse). Bei `99e45593` Hypothesentests durchführen und bewerten verlangt Nr. 2 eine Entscheidungsregel mit der Normalapproximation. Das Kerncurriculum weist diese dem Leistungskurs zu: `he-math-sekii-q3-5-b04-a01-15df6f28` (LK), die Normalverteilung Q3.2 b04/b05 (LK); Hypothesentests in Q3.3 b01 (beide Kurse) verlangen digitale Werkzeuge (`curricula/DE/Gymnasium/input/HE/upper-secondary/source-extraction/DE_HE_MATHEMATIK_SEKII_KC2024.source-extraction.json`). Das ist dieselbe Lage wie bei `b585ff81` in #428. Dieses Paket ändert die Tags nicht, weil die Kante `99e45593 → 03357e70` bleibt und die Aufgabe im Grundkurs deshalb nicht angeboten wird. Bevor K437b diese Kante herausnimmt, müssen die Tags von `99e45593` den Leistungskurs allein nennen.

## Ansichten

Keine Mathematikansicht ändert sich ([Ansichtsänderungen](view-changes.actual.json)). Die Erzeuger der Daueransichten, der Sek-I-Auszüge und der Stufenansichten bilden jede Ansicht byteweise gleich ab (`npm --prefix app run check:math-duration-composition-views`). Der Erzeuger der Daueransichten spielt die Katalogänderung rückwärts ab wie Fall 9 (`app/scripts/generateMathDurationCompositionViews.ts`, gebunden an den [Änderungsbeleg](mathematik-katalogaenderung.actual.json), dessen Vorgänger der Katalog mit LK B1 ist). Die Kette ist linear: zuerst #437, dann LK B1, dann Fall 9 und die früheren Pakete; die Bindung `inputs.canonical.sha256` der Platzierungsregel bleibt.

**Aufgabenorte in Hessen.** In den hessischen Ansichten ändert die Regel „eine Aufgabe gehört zur Einheit dessen, was sie prüft“ vier Orte; die Ansichten selbst bleiben gleich:

- `450a77d6` Extremwertprobleme modellieren schließt in den sechs Ansichten mit beiden Stufen nicht mehr die ganze Einführungsphase, sondern rückt an das Ende von E.3 Anwendungen des Ableitungsbegriffs (ohne `c3c057a3` liegt alles, was sie prüft, in E.3).
- `5886c6e8` Wachstums- und Bestandsmodelle vertiefen rückt in den vier LK-Ansichten vom Ende von Q1.3 an das Ende seines Kinds „Wachstums- und Zerfallsprozesse modellieren“ (ohne `e7350739` und `93fcf49d` liegt alles, was sie aus Q1.3 prüft, dort). Im Grundkurs wird sie wie vorher nicht angeboten.
- `bd2c5e29` Funktionsverknüpfungen und Transformationen untersuchen rückt in den vier LK-Ansichten vom Ende von Q2.1 an das Ende seines Kinds „Parameter und zusammengesetzte Funktionen“ (ohne `6517427b` und `91311908` prüft sie aus Q2.1 nur noch Verknüpfungen dieses Kinds).
- `a8525adc` Komplexe Zahlen sicher anwenden rückt in den vier LK-Ansichten von Q4.3 in dessen Kind „Komplexe Zahlen: Formen, Rechnen und Gleichungen“ (ohne `8e18154d`).

Die vier LK-Ansichten sind `de-he-lk`, `de-he-lk-g8`, `de-he-lk-g9` und `de-he-sekii-lk`. `app/scripts/testTaskUnitPlacement.ts` hält die LK-Orte von `5886c6e8`, `bd2c5e29` und `a8525adc` fest.

## Rollen und Kursregel

Ziele und Vorbereitungen jeder Mathematikansicht, mit der Kursregel vom 5. Dezember 2026 ([Rollen](role-changes.actual.json)):

- Die regulären Ziele sind in allen 100 Ansichten unverändert. Die Kursregel nimmt in jeder Ansicht dieselben Aufgaben heraus wie vorher.
- Die Vorbereitungen sind in allen 100 Ansichten unverändert.
- Eigene Pflichten nach der Regel vom 3. Dezember 2026 (ein reguläres Ziel, das keine Aufgabe und kein Kartendeck deckt, wird selbst bestanden): In 80 Ansichten kommen 2 bis 7 hinzu, zusammen 286 Paare aus Ansicht und Ziel (11 482 → 11 768). Es sind acht Ziele: `ccd47872` Eulersche Zahl e näherungsweise bestimmen, `56b4acb5` Schnittwinkel zwischen Funktionsgraphen deuten, `61686d85` Einfache gebrochen rationale Funktionen untersuchen, `6517427b` Einfache gebrochen rationale und Wurzelfunktionen ableiten, `93fcf49d` Stammfunktionen durch Ableiten nachweisen, `35558905` Zentrische Streckungen am Koordinatenursprung mit Matrizen darstellen, `ae483d98` Hypothesentests bei verändertem Stichprobenumfang variieren und `8e18154d` Einheitswurzeln komplexer Zahlen am Einheitskreis deuten (LK). Bisher rechnete eine Aufgabe sie an, die sie nicht prüft; jetzt besteht die lernende Person sie selbst. Gegenüber Variante A3 ändert sich daran nichts: Die Ziele, die ohne die Ersatzkanten aus den Hüllen fallen, deckt in jeder Ansicht, in der sie reguläre Ziele sind, eine andere Aufgabe oder ein Kartendeck.
- Die Lernbasis (Ziele und Vorbereitungen) jeder Ansicht bleibt gleich, ebenso ihre Vereinigung über die Kurse in jeder der 60 Gruppen aus Land und Stufe (Hülle über alle Ziele aller Kurse der Gruppe, ohne Kursregel).

Die Seeds und Lernmengen der 128 Bereiche, die `LearnerControllerIntegrationTest` festhält, sind unverändert (Algorithmus von Fall 9 auf Ausgangsstand und jetzt, [Seed-Prüfung](seed-successor-check.actual.json)). Gegen `main` mit LK B1 (`5c9616d304`) nachgerechnet, findet dieselbe Prüfung ebenfalls keine Abweichung. Ein Nachfolger der Seed-Belege ist nicht nötig.

## Abgeleitete Belege

- **Semantikarten:** Die Fingerabdrücke der 13 geänderten Aufgaben in `curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json` sind erneuert; die Entscheidungen bleiben.
- **K4:** Der Beleg des aktuellen Angebots bindet den Mathematikkatalog. Er steht neu in [k4-current-offer.successor.actual.json](k4-current-offer.successor.actual.json); `scripts/config/physics-arrow-current-receipts.json` zeigt darauf statt auf den Beleg von LK B1 (`../mathematics-lk-b1-edges-2026-12-09/`). Er unterscheidet sich von diesem nur im SHA-256 des Mathematikkatalogs. Die Pfeilverbraucher sind unverändert; ihr Zeiger bleibt auf dem Beleg von KK3 a (`../physics-course-boundary-kk3a-2026-12-09/`).
- **Einheiten der Kataloge:** `validate:learning-units` zählt in der Konfiguration `catalog:mathematik` weiter 246 Einheiten, aber zwei mit Aufgabe mehr (100 statt 98): `450a77d6` rückt in „Ableitungen zur Funktionsuntersuchung und Optimierung nutzen“ (unter „Differentialrechnung, Untersuchung und Optimierung“), statt die Einheit „Grundlagen der Analysis und mathematische Modelle“ zu schließen; beide neuen Einheiten halten damit eine Aufgabe. Über alle Fächer sind es auf dem vereinigten Stand 934 Einheiten, 259 mit Aufgabe und 75 nicht gezeigte Abschnitte (vorher 934, 257 und 75); von 1060 Aufgaben bleiben 32, 198 schließen die Einheit darüber, 813 rücken und 17 bleiben ohne geprüftes Ziel (vorher, auf `main` mit LK B1, 32, 199, 812 und 17). Auf dem Ausgangsstand `3afb98816b` waren es 1059 Aufgaben, und #437 änderte dieselben Zahlen: 199 → 198 schließen ab, 810 → 811 rücken. `AGENTS.md` und `CLAUDE.md` nennen die neuen Zahlen. Der Bericht führt die Mathematik in der Spalte „reached“ mit „never“: Keine Kombination von Land und Stufe erreicht diese Konfiguration.
- **Paket:** Die Mathematik v1.3 hat auf dem vereinigten Stand den Inhaltsdigest `sha256:604aa9048ce496fee46b7e47967d4d7fffc1f65a73e6579c8fb1cbea4e2bb190` (LK B1: `sha256:30e6e86b…`; dieses Paket vor dem Merge: `sha256:bcc9b6b9…`). Das neue Weitergabeprotokoll `de-gymnasium-mathematik-v1.3-437-20261209.review.json` hat das Protokoll von LK B1 (`de-gymnasium-mathematik-v1.3-lk-b1-20261209.review.json`) als Vorgänger und unterscheidet sich von ihm nur in `contentDigest` und `sourceReleaseModel.buildInputsSha256`. Das Protokoll von LK B1 ist jetzt als Vorgänger gesperrt, das aus Fall 9 bleibt gesperrt. Digest und Pfad stehen im Konformitätsskript, im Erzeuger des Vollpakets und in `ProvisionedCurriculumPackageConformanceTest`.
- **Quellbegründungen:** Der Abdeckungsbericht `docs/qa-ci/status/goal-source-rationale-coverage.json` und `.md` zählt 1600 statt 1617 `requires`-Relationen (alle noch ohne Begründungstext; vor dem Merge 1599 statt 1616). Er ist mit `npm run quality:goal-source-rationale-coverage` neu erzeugt; `check:goal-source-rationale-coverage` meldete ihn vorher als veraltet.
- **Reifestatus:** `npm run quality:curriculum-status` schreibt die Statusseiten neu. Keine geschützte Reife fällt, und die Mathematik bleibt M7. Es ändern sich nur die Liste der V9-Bindungen (die acht Aufgaben unter [V9](#v9) verlassen sie) und die Zahl der Kanten: alle Fächer 11 546 statt 11 563, die Mathematik 1600 statt 1617 (vor dem Merge 11 544 statt 11 561 und 1599 statt 1616). `check:curriculum-maturity-floors -- --base-ref origin/main` besteht für 21 Kataloge und 12 Bereiche. Der Bericht `quality:memory-card-review:report:all` bleibt unverändert.

## V9

Das eingefrorene Register `curricula/DE/Gymnasium/provenance/prerequisite-reduction-proof-registry.json` bleibt byteweise gleich (`sha256:a48b52ca0449ff75dce93e93a3ade8982210d32a03f9a585a03b935ebed052b7`). Von den 27 Aufgaben haben 17 eine Übertragung im Register; 16 waren auf dem Ausgangsstand aktiv (`2f8a3a90` schon seit Fall 9 nicht). Acht geänderte Aufgaben verlieren ihre aktive Übertragung: `10a77422`, `296fdd9f`, `450a77d6`, `6420e4be`, `9634bfe1`, `a8525adc`, `bd2c5e29`, `e7013f6e`. Für sie gilt die strenge Prüfung des aktuellen Stands; `check:transitive-minimality` besteht ([V9-Bindung](v9-current-binding.actual.json)). Aktiv sind damit 413 statt 421 der 520 Übertragungen der Mathematik, auf dem Ausgangsstand wie auf dem vereinigten Stand mit LK B1.

## Gespeicherte Pläne

Kein gespeicherter Plan wird ungültig. Reguläre Ziele, Vorbereitungen und die Aufgaben, die die Kursregel herausnimmt, sind in allen 100 Mathematikansichten gleich, und die Seeds und Lernmengen der 128 Bereiche sind unverändert (Abschnitt [Rollen und Kursregel](#rollen-und-kursregel)). Die Wiedergabetests spielen Planblöcke nach, die vor den Zuschnitten der Mathematik gespeichert wurden (`HessianMathUpperStagePlanReplayIntegrationTest`, `HessianMathLowerStagePlanReplayIntegrationTest`). Nach der Anpassung von `hessianMathQ4CutKeepsHistoricalPlanSelections` (unten) bestehen alle Fälle; ein Plan veraltet nur dort, wo die Tests es schon vorher erwarteten, weil vom Block nichts bleibt.

Eine Lesart ändert sich, ohne dass ein Plan veraltet. Im Grundkurs brachte bisher nur `a8525adc` Komplexe Zahlen sicher anwenden das Leistungskursziel `8e18154d` Einheitswurzeln komplexer Zahlen am Einheitskreis deuten (LK) in die Lernbasis, und die Kursregel nahm es mit der Aufgabe heraus. Jetzt verlangt `a8525adc` es nicht mehr, und es steht gar nicht mehr in der Lernbasis des Grundkurses. Ein gespeicherter Grundkursblock, der es erfasst hat (Q4, Q4.2 und Q4.3 in den Ansichten mit der Oberstufe), liest es nach Regel E vom 7. Dezember 2026 weg, weil es im weitesten Umfang von Land und Stufe liegt (im Leistungskurs). Der Plan bleibt gültig; Block und Quittungen bleiben gespeichert wie vorher. `hessianMathQ4CutKeepsHistoricalPlanSelections` erwartete das Ziel unter den Einträgen, die die Kursregel verbirgt, und scheiterte deshalb in 21 Fällen des Grundkurses: an der neuen Auswahl desselben Abschnitts und am Fortschrittszähler des Plans. Der Test führt `8e18154d` jetzt als Ziel außerhalb der Grundkursbasis und prüft, dass der Plan es innerhalb des weitesten Umfangs wegliest (`backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/HessianMathUpperStagePlanReplayIntegrationTest.java`). In allen anderen Fällen der Wiedergabetests gelten die Erwartungen unverändert.

Die drei Kanten von `e45a39e5` bleiben, damit in den Sek-I-Sichten von Baden-Württemberg und Rheinland-Pfalz kein Plan veraltet (Abschnitt [Auswahl](#auswahl-der-entfernten-kanten)).

## Läufe

Alle Läufe am 9. Dezember 2026 im schlanken Arbeitsbaum `tmp/worktrees/mathe-kanten-437` auf diesem Paket über `3afb98816b`, mit Node 20 und Java 25.0.2 (Corretto). Die Tabelle nennt die Läufe auf Variante A4. Gradle lief ohne Daemon, unter einer Sperre und erst nach allen Node-Schritten.

| Lauf | Dauer | Ergebnis |
|---|---:|---|
| `validate:graph` | 9 s | bestanden: 549 Landschaften, 0 Fehler (`GVR-012`, `CQR-102`) |
| `check:transitive-minimality` | 1 s | bestanden: Mathematik 1599 Kanten, 0 Befunde |
| `test:transitive-minimality` | 213 s | bestanden |
| `check:math-duration-composition-views`, dazu `normalize_mathematics_stage_views.py --check` und `test_mathematics_stage_views.py` einzeln | 81 s, 17 s, 43 s | bestanden, keine Ansicht geändert |
| `check:he-math-duration-projection` | 1 s | bestanden |
| `validate:composition-views` | 638 s | bestanden: 387 Ansichten, 0 Fehler, 2576 Warnungen |
| `validate:learning-units`, `test:learning-unit-contracts`, `testTaskUnitPlacement.ts` | 65 s, 79 s, 6 s | bestanden, 0 Befunde der Stufe 1 |
| `test:hessen-math-q24-q25-scope`, `testHessenMathQ21Scope.ts` | 38 s, 8 s | bestanden |
| `test:composition-projection-roles`, `test:stage-plan-contracts`, `test:stage-plan-learning-flow`, `validate:view-filters` | 12 s, 19 s, 0 s, 9 s | bestanden |
| `test:knowledge-context`, `check:learning-unit-assessments`, `test:memory-card-origins`, `check:memory-deck-origins`, `quality:memory-card-review:check:all` | je höchstens 5 s | bestanden |
| `test:graph-gate-contracts`, `test:curriculum-maturity-floors` | 44 s, 1 s | bestanden |
| `testSourceCoverageScopeNative.ts`, `quality:source-coverage-evidence:test`, `quality:source-coverage-audit:check`, `check:canonical-math-scope-coverage` | 12 s, 40 s, 54 s, 1 s | bestanden |
| `check:math-duration-policy-readiness`, `check:gymnasium-duration-offerings` | 2 s, 0 s | bestanden |
| Quellbegründungen: `check:goal-source-rationales:math-public`, `:math-all-relevant`, `check:goal-source-rationale-coverage`, `-gap-issues`, `-mapping-batch-01`, `test:goal-source-rationale-deployment-smoke` | je höchstens 1 s | bestanden, nachdem der Abdeckungsbericht neu erzeugt war |
| `test:math-distance-reflection-structure`, `test:math-pythagoras-structure` (Zielbuchmodell der Mathematik) | 70 s | bestanden |
| `test:physics-assessment-projection`, `test:physics-goal-book-inputs`, `test:physics-source-method-routes`, `test:deep-understanding-rollout` | 684 s, 405 s, 363 s, 151 s | bestanden; W1 liest 670, 1140 und 852 Zeilen mit Beleg (Physik, Mathematik, Ledger) |
| `generate_hessen_physics_stage_views.py --check` (mit und ohne `--duration-views`), `generate_laender_physics_stage_views.py --check`, `test_generate_laender_physics_stage_views.py` | 4 s, 2 s, 239 s, 27 s | bestanden |
| `generate_curriculum_package_v13_contracts.py --check`, `validate_schemas.py`, `check_exam_pass_marks.py`, `validate_goal_ids_uuid.py` | 1 s, 64 s, 1 s, 1 s | bestanden |
| Paketverträge: `validate_curriculum_package_contracts.py`, `validate_curriculum_runtime_catalog_contract.py`, `validate_curriculum_schema_catalog_contract.py`, `generate_curriculum_package_learning_unit_contracts.py --check`, `test_learning_unit_package.py`, `test:full-standalone-package-builder` | 1 s, 1 s, 13 s, 0 s, 2 s, 27 s | bestanden |
| `npm run lint` | 55 s | bestanden |
| `compile_curriculum_release_model.py`, `generate_curriculum_package_redistribution_review.py --generate` und `--check` | 134 s | bestanden; das neue Weitergabeprotokoll ist aktuell |
| `run_curriculum_release_model_conformance.sh` mit `SKILLPILOT_FULL_PACKAGE_CONFORMANCE=true` | 1183 s | Bis auf eine Prüfung bestanden: Modellprüfung, zwei bytegleiche Modellbauten, Weitergabeprotokoll mit Selbsttest, Quellprüfung, Vollpaketprüfung mit dem Inhaltsdigest `sha256:bcc9b6b9…`, Bereitstellung und der echte Backend-Pakettest `ProvisionedCurriculumPackageConformanceTest` (1 Test, keiner übersprungen). Nur der hermetische Verbrauchertest lief nicht, weil hier `bwrap` fehlt; die CI installiert bubblewrap. Der Lauf hielt die Gradle-Sperre. Protokoll sha256 `ccaebffa93c4167f967bde46c4264cf5753ec63c1befed2ec9576c843af353f5` |
| `quality:goal-source-rationale-coverage`, `quality:curriculum-status`, `quality:memory-card-review:report:all` | 1 s, 254 s, 5 s | erzeugt; die Statusänderung steht unter [Abgeleitete Belege](#abgeleitete-belege) |
| `check:curriculum-maturity-floors -- --base-ref origin/main`, `quality:curriculum-status:check`, `check:goal-source-rationale-coverage` | 0 s, 242 s, 1 s | bestanden: 21 Kataloge, 12 Bereiche; Status und Abdeckungsbericht sind aktuell |
| Wissenskontext (`knowledge-context --full`, 27 Aufgaben), Rollen (100 Ansichten), Seed-Prüfung (Algorithmus von Fall 9, 128 Bereiche), V9-Bindung | je höchstens 12 s | wie oben beschrieben; die Seed-Prüfung findet 0 Abweichungen ([Seed-Prüfung](seed-successor-check.actual.json)) |
| Gradle, 28 Klassen (unten) | 52 min | bestanden: 1370 Tests, 1366 bestanden, keiner gescheitert, 4 übersprungen. Übersprungen sind zwei Messmethoden, der echte Neustart und das echte Paket, das der Konformitätslauf prüft. `hessianMathQ4CutKeepsHistoricalPlanSelections` besteht in allen Fällen (Abschnitt [Gespeicherte Pläne](#gespeicherte-pläne)). Protokoll sha256 `1f10c82140d3141a0076f9dd347a397e22ab0c0a5a991261ee87eeca9bc1b2df` |

Die 28 Klassen mit der Zahl ihrer Tests: `HessianMathUpperStagePlanReplayIntegrationTest` 640, `HessianMathLowerStagePlanReplayIntegrationTest` 126, `CourseTaskScopeIntegrationTest` 26, `LearningPlanCompatibilityCacheIntegrationTest` 10 (1 übersprungen), `LearnerControllerIntegrationTest` 39, `LearnerServiceTest` 150, `RegularTargetCreditIntegrationTest` 7, `AutomaticCompletionIntegrationTest` 8, `LearnerPlanningScopeServiceTest` 14, `GoalMappingRepositoryFixtureTest` 87, `CourseProfileCompositionViewMergerTest` 29, `CatalogUnitsByRuleTest` 5, `CompletionCatalogTest` 14, `CanonicalRequiredLearningGateTest` 3, `ProjectionRoleLearnerServiceTest` 55, `PackageCompositionViewStateTest` 21, `TaskUnitPlacementCatalogTest` 4 (1 übersprungen), `TaskUnitPlacementTest` 15, `TaskUnitPlacementFixtureTest` 2, `ClaudeV1TaskUnitPlacementIntegrationTest` 50, `ClaudeV1CatalogUnitWalkthroughIntegrationTest` 21, `ClaudeV1CatalogUnitReviewFindingsIntegrationTest` 9, `ClaudeV1ChildUnitNavigationIntegrationTest` 18, `InlineExamImageProjectionTest` 7, `RepositoryCurriculumQualitySnapshotProviderTest` 7 und `CurriculaServiceQualitySnapshotSourceTest` 1 auf dem neu erzeugten Status; `ProvisionedCurriculumPackageConformanceTest` und `AssessmentCompletionRestartIntegrationTest` übersprungen.

Auf Variante A3 liefen außerdem die Schritte von `run_ci.sh curriculum` ohne Installationen (48 min). 82 von 93 ausgeführten Schritten bestanden. Elf scheiterten nur im schlanken Baum, weil Dateien fehlen, die dieses Paket nicht berührt: Dokumentationsquellen, gebaute Laufzeitdateien, archivierte Originalbilder, `bwrap` und Audiodateien. Auf A4 liefen davon die Schritte erneut, die den Mathematikkatalog, die Ansichten, die Statusseiten oder das Paket lesen (oben). Auf A3 lief ein Gradle-Lauf versehentlich gleichzeitig mit dem Gradle-Test des Konformitätslaufs, ein anderer neben den Curriculum-Schritten. `test:stage-plan-materialization` legt kurz eine Datei in `curricula/DE/Gymnasium/composition-views` an, und der Katalog der Abschlussprofile ist danach für die laufende JVM nicht mehr verfügbar. Auf A4 hielt der Konformitätslauf die Gradle-Sperre selbst, und Gradle lief erst nach allen Node-Schritten.

### Nach dem Merge mit `main` (LK B1)

`main` mit LK B1 (#453, `5c9616d304`), KK3 a (#450) und den OpenAI-Änderungen (#449, #452) ist mit einem Merge-Commit eingemischt. Konflikte gab es in den Bindungen, die LK B1 und dieses Paket beide auf Fall 9 verkettet hatten, in erzeugten Dateien, im K4-Zeiger, in `AGENTS.md`, `CLAUDE.md` und in der Management Summary. Der Mathematikkatalog ließ sich ohne Konflikt vereinigen: LK B1 ändert nur `68a262fc`, dieses Paket nur seine 13 Aufgaben. Die Kette ist jetzt linear, Fall 9 → LK B1 → #437:

- Der [Änderungsbeleg](mathematik-katalogaenderung.actual.json) hat den Katalog mit LK B1 als Vorgänger (roh `668e4a70…`, ohne Lerneinheiten `794cefc7…`) und bindet den vereinigten Katalog (roh `d0fd7560…`, ohne Lerneinheiten `e2bf7f17…`). Die 13 Änderungen sind dieselben.
- Der Erzeuger der Stufenansichten spielt zuerst #437, dann LK B1, dann Fall 9 und die früheren Pakete zurück.
- Das Weitergabeprotokoll hat das Protokoll von LK B1 als gesperrten Vorgänger. Der Inhaltsdigest ist `sha256:604aa9048ce496fee46b7e47967d4d7fffc1f65a73e6579c8fb1cbea4e2bb190`.
- Der K4-Beleg unterscheidet sich von dem von LK B1 nur im Hash des Mathematikkatalogs. Der Zeiger der Pfeilverbraucher bleibt beim Beleg von KK3 a.

Auf dem vereinigten Stand nachgerechnet, mit den Werkzeugen der Variante A4 (außerhalb des Repositorys):

| Größe | Ergebnis |
|---|---|
| Überdeckung | gleich: Ohne alle 79 Kanten fehlt 102 Zielen der Weg (101 der Sek II, eines der Sek I). Jede der 79 Kanten schließt dieselben Ziele wieder an wie auf `8d6ba8ba89`. Die 56 Kanten bleiben erzwungen. |
| Hüllen der 27 Aufgaben | gleich; kein Ziel verlangt LK B1 |
| Rollen und eigene Pflichten | gleich: Ziele, Vorbereitungen und die Aufgaben, die die Kursregel herausnimmt, in allen 100 Ansichten; 286 Paare in 80 Ansichten (11 482 → 11 768 gegenüber `main` mit LK B1) |
| Seeds und Lernmengen | 128 Bereiche, 0 Abweichungen gegen `5c9616d304` |
| V9 | 413 statt 421 von 520 Übertragungen der Mathematik aktiv |
| Kanten | Mathematik 1600 statt 1617, Wurzel „Gymnasium (DE)“ 11 546 statt 11 563 |
| Einheiten nach Regel | 934 Einheiten, 259 mit Aufgabe; von 1060 Aufgaben bleiben 32, 198 schließen ab, 813 wandern, 17 ohne geprüftes Ziel |

Läufe im schlanken Arbeitsbaum auf dem Merge, mit Node 20 und Java 25.0.2 (Corretto):

| Lauf | Dauer | Ergebnis |
|---|---:|---|
| `validate:graph` | 8 s | bestanden: 549 Landschaften |
| `check:transitive-minimality` | 1 s | bestanden: Mathematik 1600 Kanten, 0 Befunde |
| `check:math-duration-composition-views` | 67 s | bestanden, keine Ansicht geändert; die verkettete Rückspielung läuft durch |
| `validate:composition-views` | 467 s | bestanden: 387 Ansichten, 0 Fehler, 2576 Warnungen |
| `validate:learning-units`, `testTaskUnitPlacement.ts`, `test:learning-unit-contracts` | 49 s, 5 s, 70 s | bestanden, 0 Befunde der Stufe 1 |
| `check:goal-source-rationale-coverage`, `quality:curriculum-status:check` | 1 s, 253 s | bestanden: 21 Kataloge, 12 Bereiche |
| CI-Schritt „Verify committed curriculum quality status“ | 285 s | bestanden: `quality:curriculum-status` erzeugt den eingecheckten Stand bytegleich, `check:curriculum-maturity-floors -- --base-ref origin/main` besteht, keine unverfolgte Statusdatei |
| `validate_schemas.py` | 59 s | bestanden: 54 048 Dateien |
| Weitergabeprotokoll `--check`, `generate_curriculum_package_v13_contracts.py --check`, `check_exam_pass_marks.py`, `validate_goal_ids_uuid.py` | je höchstens 3 s | bestanden |
| `check:he-math-duration-projection`, `test:knowledge-context`, `check:learning-unit-assessments`, `check:memory-deck-origins`, `quality:memory-card-review:check:all` | je höchstens 5 s | bestanden |
| `run_curriculum_release_model_conformance.sh` mit `SKILLPILOT_FULL_PACKAGE_CONFORMANCE=true` | 2196 s | Bis auf eine Prüfung bestanden, wie vor dem Merge: Modellprüfung, Weitergabeprotokoll mit Selbsttest, Quellprüfung, Vollpaketprüfung mit dem Inhaltsdigest `sha256:604aa904…`, Bereitstellung und `ProvisionedCurriculumPackageConformanceTest` (1 Test, keiner übersprungen). Nur der hermetische Verbrauchertest lief nicht, weil hier `bwrap` fehlt. Die Dauer enthält die Wartezeit auf die Gradle-Sperre eines anderen Arbeitsbaums. Protokoll sha256 `e6cb21955e4a1841d3fc58f4c8ffa1f7a0ac096e2d3f3ee5b846a5f721b65acd` |
| Gradle, 29 Klassen (die 28 von oben und `OpenAiDeCoachConnectionServiceTest` aus LK B1) | 54 min | bestanden: 1396 Tests, 1392 bestanden, keiner gescheitert, 4 übersprungen (dieselben wie vor dem Merge). `HessianMathUpperStagePlanReplayIntegrationTest` 640, `HessianMathLowerStagePlanReplayIntegrationTest` 126, `CourseTaskScopeIntegrationTest` 26, `LearningPlanCompatibilityCacheIntegrationTest` 10, `LearnerControllerIntegrationTest` 39, die Klassen der Aufgabenorte und Katalogeinheiten und die beiden Statusklassen auf dem neu erzeugten Status. Gradle lief ohne Daemon, unter der Sperre und nach allen Node-Schritten. Protokoll sha256 `eb790c6e3cbe93b19adabf2ded19c8422bf809725afdba5dc5654f1c5c753d0f` |

Im schlanken Arbeitsbaum scheitern `check:terminology`, `check:docs-indexes`, `check:generated-doc-notices` und `check:generated-status-registry`, weil Dateien fehlen, die dieses Paket nicht berührt (`docs/quickstart/`, `docs/whitepaper/`, ältere Belege unter `goal-evidence/`).

## Pflichten danach

- K437b: eigene Aufgaben für die 102 Ziele, danach die 56 Kanten heraus (Abschnitt [Bleibt bis zur eigenen Aufgabe](#bleibt-bis-zur-eigenen-aufgabe)).
- Geprüfte Reparatur der Gruppierung in Thüringen (`f65ab452` neben Rotationskörpern und Kugeln) und in Brandenburg und Berlin (Q1-Teilbaum `93ac7fc8`), danach `3045f00d → f65ab452` und `6420e4be → ece68088` heraus.
- Geprüfte Reparatur der Sek-I-Sichten von Baden-Württemberg und Rheinland-Pfalz (Abschnitt „Sekundarstufe II › Qualifikationsphase › Übungen Prozesskompetenzen“ mit `e45a39e5`) oder die Annahme des Product Owners, dass dort ein gespeicherter Plan veralten darf; danach `e45a39e5 → 4c6369b0`, `772b11c9` und `dd1d9f9c` heraus.
- Die Tags von `99e45593` vor dem Entfernen von `99e45593 → 03357e70` auf den Leistungskurs allein setzen.
- Entscheiden, ob eine erweiterte Bewertung von `296fdd9f`, `5886c6e8` und `bd2c5e29` oder eine eigene Aufgabe `845440ce` und `a12bef54` vollständig prüfen soll (Vorschlag der unabhängigen Prüfung, Abschnitt [Keine Ersatzkante](#keine-ersatzkante)).
