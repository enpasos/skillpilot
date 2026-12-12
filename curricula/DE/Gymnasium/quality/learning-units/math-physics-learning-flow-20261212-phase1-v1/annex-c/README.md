# Welche Übergänge in Physik brauchen eine feste Voraussetzung?

**Prüfstand vom 12. Dezember 2026.** Zu allen 38 Vorschlägen in [Anhang C, Fassung 1.6](https://github.com/enpasos/skillpilot/blob/ab0440ba2c0263612b077db51e518724b5b82c88/docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#uebergaenge) liegt eine fachliche Entscheidung vor. Die folgenden Proben ändern weder den Katalog noch Lernstände. Sie begründen den nächsten Umbau. Die Erprobung mit Lernenden steht aus.

Vier der 30 vorgeschlagenen Zielpaare kommen für eine direkte Voraussetzung in Betracht. An der Waage braucht man Einheiten (C2), für Keplers Flächensatz die Drehimpulserhaltung (C6), für die Leiterkraft die Stromstärke (C14) und für die Farbzerlegung die Brechung (C17). Vor einer Übernahme sind die tatsächlichen Lernorte zu klären. Bei den astronomischen Beobachtungen läuft sogar die vorgeschlagene Reihenfolge der Einheiten den vorhandenen Voraussetzungen entgegen (C34).

## Was die Gegenproben entscheiden

Jede Zeile prüft, welchen Schritt die lernende Person selbst leisten muss. Beispiele mit einer Aufgaben-ID lassen sich im [Physikkatalog](../../../../canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json) nachlesen. Variationen und selbst gewählte Zahlen dienen der Gegenprobe. Die Belege aus den Lehrplänen stehen [unten](#quellen).

| Entscheidung | Bedeutung für den nächsten Schritt |
| --- | --- |
| Reihenfolge (`order`) | Eine vorherige Begegnung kann helfen. Daraus entsteht keine Voraussetzung. |
| Vor Ort (`local`) | Ein eng begrenzter Inhalt wird beim Ziel eingeführt oder im Material gegeben. Das vorgeschlagene Ziel geht darüber hinaus. |
| Kandidat (`candidate`) | Die Leistung rechtfertigt das Zielpaar fachlich. Die Prüfung von Lernort, Kurs und Bewertung bleibt nötig. |
| Zurückstellen (`defer`) | Die vorgeschlagene Kante bleibt aus. Ein anderer Zuschnitt oder eine konkrete Teilanforderung braucht eine eigene Prüfung. |
| Umkehren (`reverse`) | Bei unverändertem Zuschnitt müssen die beiden Einheiten in umgekehrter Folge stehen. |

### Messen, Mechanik und Wärme

| Fall | Entscheidung | Entscheidender Aufgabenschritt und Grenze |
| --- | --- | --- |
| C1 | Reihenfolge | Zeigt die unbelastete Waage stets +2 g, bleibt der Versatz auch nach zehn Messungen erhalten. Fehlerarten und sinnvolle Stellen in der Messreihe einführen. `0521c3ce` gibt eine Rundungsregel vor. Weder Quellenarbeit noch Videokalibrierung ist dafür erforderlich. BY 241. |
| C2 | Kandidat | Eine Angabe wie 78,0 g braucht die passende Einheit. Das SI-Ziel `3ed3279e` sichert sie vor `af0e2efb`. Ob die Waage geeignet ist, hängt auch von Messbereich und Auflösung ab. Der Ersatzfall von `d304cfd0` prüft die Auswahl. Eine eigene Gerätehandhabung bleibt dabei unbeobachtet. HE G9 7.4. |
| C3 | Vor Ort | Im Erde-Mond-Vergleich von `d8bad724` sind Masse und Ortsfaktoren gegeben. 2 kg bleiben 2 kg, die Gewichtskraft wechselt zwischen 19,6 N und 3,2 N. Das verlangt die Abgrenzung von kg und N. Die Auswahl der Waage würde in 40 Sichten zusätzliche Vorbereitung einführen. HE G9 7.4. |
| C4 | Zurückstellen | Für die gleichförmige Kreisbewegung vergleicht man zwei gleich lange Geschwindigkeitspfeile in einem kurzen Zeitintervall. Ähnliche Dreiecke liefern $\lVert\Delta v\rVert/\lVert\Delta r\rVert=v/r$ für die Sehne. Erst der Grenzübergang liefert $a=v^2/r$. `0fee53f2` verlangt einen Wurf mit Auftreffwinkel. `b1808b4c` prüft die Anwendung, die geometrische Herleitung braucht eine eigene Gegenprobe. BY 1325. |
| C5 | Zurückstellen | Bei einer Punktmasse vervierfacht der doppelte Radius bei fester Winkelgeschwindigkeit den Beitrag zum Trägheitsmoment und zur Rotationsenergie. Für diesen Vergleich in `642aebd7` reicht der Zusammenhang mit dem Trägheitsmoment. Die vorgeschlagene Vorbereitung über die Translationsenergie würde zwölf weitere Ziele mitbringen. HE E.7, RP 54. |
| C6 | Kandidat | Im LK verbindet die Flächenrate $\mathrm dA/\mathrm dt=r\,v_\mathrm{t}/2=\lVert L\rVert/(2m)$ bei tangentialem Geschwindigkeitsbetrag $v_\mathrm{t}$ die Drehimpulserhaltung mit dem Flächensatz. Auch wer in `8a1d4093` die 27 km/s im Aphel berechnet, kann das Flächenargument schuldig bleiben. Teile 2–4 liefern bereits 18/30 Punkte und damit ein Bestehen. Den Flächenschritt selbst bewerten. Im GK bei der Anwendung bleiben. HE E.5 behandelt Kepler, E.7 den Drehimpuls. |
| C7 | Reihenfolge | In `e1794352` steigt die Temperatur des idealen Gases bei konstanter Teilchenzahl und festem Volumen von 300 K auf 450 K. Druck und mittlere kinetische Energie der Translation steigen jeweils um den Faktor 1,5. Die Geschwindigkeiten bleiben verteilt. Eine Klimabilanz ist entbehrlich. BY 689, 722–733. |

**Frühe Messungen in S1.02.** `ae67bcf1` lässt sich am vorliegenden Weg-Zeit-Diagramm beginnen. `d61ea362` und `677a192d` verlangen bereits direkt `13b338eb`. Bei 0,2 m in 0,1 s ergibt sich eine mittlere Geschwindigkeit von 2 m/s. Für die Beschleunigung braucht man zusätzlich den Abstand der Zeitpunkte, denen die Geschwindigkeiten zugeordnet sind. In 79 Sichten gehört die Rate zum fachlichen Vorwissen, in keiner zu den regulären Zielen. Die beiden Messaufträge sind in je sechs Sichten regulär. Die Rate vor den beiden Messaufträgen platzieren und in M0.03 um die Messunsicherheit ergänzen. Das erhält den frühen Einstieg.

### Elektrizität und Magnetismus

| Fall | Entscheidung | Entscheidender Aufgabenschritt und Grenze |
| --- | --- | --- |
| C8 | Vor Ort | Bei `119cb138` verschieben sich Elektronen zwischen Körpern. Aus der beobachteten Wirkung gemeinsam das Ladungsmodell entwickeln. Eine vorgeschaltete allgemeine Modellprüfung ist entbehrlich. HB 50–51, 56. |
| C9 | Zurückstellen | Beim Umdrehen eines Magneten wechselt Anziehung zu Abstoßung. Beim Motor `e6a89922` müssen die entgegengesetzten Leiterkräfte gemeinsam eine Drehung erklären. `0f6b798b` für die Feldrichtung erhalten. Die Richtungsregel am Motor einführen und dort `5ea765ac` als Vorbereitung prüfen. Die Polbeschreibung `f778a659` allein reicht dafür nicht. BY 927–938. |
| C10 | Vor Ort | In `716acf20` wirken +2,7 µN und −2,7 µN auf verschiedene Körper. Die Symmetrie des Kraftbetrags und die Richtungen auf der Verbindungslinie erklären das Gegenpaar. `a0aaedcb` würde weitere 28 Ziele voraussetzen. Bei einer eigenständigen Newton-Begründung den Anspruch der Aufgabe neu prüfen. HE Q1.1. |
| C11 | Zurückstellen | Erhält ein Streifen −6 nC, bleiben beim anfangs neutralen Paar +6 nC für das Tuch. Für `9fe94c34` genügt eine Ladungsbilanz. Eine Verzweigung mit stationärem Strom kommt nicht vor. Den Kraftbegriff vor `a6e48b88` prüfen und die Erhaltung von der mikroskopischen Erklärung der Umverteilung trennen. HE Q1.1. |
| C12 | Zurückstellen | `a2a7d916` gibt die Maßstäbe für den Schirm vor. `d044ffb0` verlangt dagegen $F=qE$ und die Verknüpfung mit der Energie. Aus 2 nC bei 2 000 N/C folgen 4 µN. Für `741774ef` Felddefinition und kinetische Energie sichern. Das Coulomb-Ziel bringt eine zusätzliche Punktladungsrechnung mit. Den Wurfvergleich an den Kurs binden. HE Q1.1 führt ihn im LK. |
| C13 | Vor Ort | Beim Stabmagneten außen von Nord nach Süd und innen zurück zeichnen. Die Liniendichte erlaubt relative Vergleiche innerhalb eines Bildes. Die Erklärung mit Elementarmagneten aus `f778a659` ist ein zusätzlicher Anspruch. `b4175564` umfasst auch Leiter und Spule. BY 927. |
| C14 | Kandidat | Bei `d9d0fc38` ergibt sich in der senkrechten Anordnung aus 0,048 N/A geteilt durch 0,120 m eine Flussdichte von 0,400 T. Die Erklärung mit bewegten Ladungen braucht die Stromstärke `bbee4c52`. Auch die Kraftwirkung `5ea765ac` prüfen. Für die Richtung die Handregel angeben, solange kein Kreuzprodukt gesichert ist. HE Q1.2. |
| C15 | Vor Ort | Bei `11c964ff` werden aus 12 V bei einer Übersetzung von 10 zu 1 sekundär 1,2 V. Aus 0,60 A auf der Sekundärseite folgen ideal 0,060 A auf der Primärseite. Für $P=UI$ bei Wechselstrom Effektivwerte und ohmsche Last angeben. `cbb26ed2` behandelt qualitative Energieumwandlungen und sichert die Rechnung nicht. BY 971. |

### Optik, Schwingungen und Wellen

| Fall | Entscheidung | Entscheidender Aufgabenschritt und Grenze |
| --- | --- | --- |
| C16 | Vor Ort | Für einen Schattenrand den Randstrahl im homogenen Medium geradlinig fortsetzen. Die Reichweite des Modells am Beispiel entwickeln. `44985d9f` verlangt eine eigene Modellkritik. HE G9 7.1. |
| C17 | Kandidat | Ein Prisma trennt Farben durch wellenlängenabhängige Brechung. Beim rotierenden Farbkreis verschmelzen zeitlich wechselnde Eindrücke bei passenden Anteilen zu annähernd Weiß. Brechung `6a4c6042` vor `a4681378` sichern. Bei `2c195204` bleiben ohne diesen Teil 11/17 Punkte bei Bestehen ab 10. HE G9 7.1 nennt Brechung und Prisma. Erst das fakultative Thema 8.3c führt Prisma und Farbkreis gemeinsam. |
| C18 | Reihenfolge | Auch ein Dreieckssignal hat regelmäßig wiederkehrende Maxima. Dieses Merkmal allein belegt kein harmonisches Schwingen. Das Modell beim Pendel `1659e056` eigenständig begründen lassen. Akustik kann motivieren. HE Q2.1. |
| C19 | Reihenfolge | Auf dem Band bewegt sich die Störung weiter, die Markierung schwingt am Ort. Eine Resonanzkurve ist dafür entbehrlich. Die Schallausbreitung `3c82510a` ist bereits vor `bf559969` gesichert. HE Q2.3. |
| C20 | Vor Ort | Bei `c2a6ce42` ändert sich das Vorzeichen des 500-Hz-Anteils zum Grundton von 250 Hz. Das Amplitudenspektrum bleibt gleich, der Zeitverlauf ändert sich. Der Umweg über Saitenmoden würde 72 zusätzliche Ziele voraussetzen. BY 2147. |

### Atome, Quanten und Relativität

| Fall | Entscheidung | Entscheidender Aufgabenschritt und Grenze |
| --- | --- | --- |
| C21 | Vor Ort | Bei `2a6703e0` die Ladungen in Kern und Hülle benennen und die Größenordnungen der Durchmesser vergleichen. Ein Größenverhältnis erklärt für sich weder die Ladungen noch die elektrostatische Aufladung. HE G9 10.2. |
| C22 | Vor Ort | `422dcfaa` liefert die Winkelbeziehung. Im Einzelstreumodell ändern mehr einfallende Photonen bei festem Winkel die erwartete Ereigniszahl, die Lage der verschobenen Linie bleibt gleich. Der eindimensionale elastische Stoß ist dazu entbehrlich. Im GK folgt daraus auch keine verbindliche Reihenfolge für den Fotoeffekt. HE Q3.2. |
| C23 | Zurückstellen | Bei einem gegebenen Kern-Hülle-Bild verlangt ein Übergang von −6 nach −2 eV ein Photon von 4 eV. Die Quantelung steht im Mittelpunkt. Das volle Ziel `2a6703e0` samt Größenvergleich bringt 16 weitere Ziele mit und verändert die Kontexte von 14 Prüfungen. HE Q3.3, HE G9 10.2. |
| C24 | Vor Ort | Im ideal balancierten Zwei-Wege-Aufbau vertauscht ein Phasensprung um π die Nachweiswahrscheinlichkeiten. Bei vollständiger Weginformation fehlt die Phasenabhängigkeit. `52b6722a` gibt Aufbau und Zeigerregel. Eine klassische Weglängenmessung wäre ein weitergehender Anspruch. HE Q3.1 und Q4.1, SH 61. |
| C25 | Vor Ort | Bei Ortsamplituden $+a$ und $-a$ sind die Dichten gleich. Bei unterschiedlich langen Intervallen konstanter Dichte entscheidet die Fläche. Ein Interferenzversuch ist dafür entbehrlich. Für Antikoinzidenzen zusätzlich Zeitfenster, Untergrund und Vergleichsraten sichern. HE Q4.1. |
| C26 | Vor Ort | In `c61b2a69` verkleinert die Durchlasspolung die Barriere. Die Sperrschicht muss dabei nicht verschwinden. Das Modell erklärt den Effekt, das bloße Lesen einer Kennlinie ersetzt keine eigene Messung. HE Q4.5, BY 1215 und 1226. |
| C27 | Vor Ort | In `71e8936b` mithilfe der gegebenen Besetzungsregel einen leeren erlaubten Zustand von einer Bandlücke unterscheiden. Die Herleitung aus Atomorbitalen geht weiter. Das qualitative Bändermodell im GK braucht einen gesonderten Nachweis neben der LK-Aufgabe. HE Q4.5. |
| C28 | Reihenfolge | Bei gleicher Kernzahl verändert eine kürzere Halbwertszeit die Rate. Die Energieaufteilung bei der Vernichtung eines ruhenden Elektron-Positron-Paars bleibt gleich. PET ist ein möglicher Zusammenhang, daraus folgt keine feste Reihenfolge. HE Q4.1. |
| C29 | Zurückstellen | Im Schwerpunktsystem haben die beiden entgegengesetzten Photonen gleich viel Energie. Sind 511 keV je Teilchen gegeben, braucht man zur Aufteilung keine Zeitdilatation. Erst die Deutung über die invariante Masse begründet `bfea7a23`. Dabei die direkte Bindung der Q4-Aufgabe `4a58df57` mitprüfen. `48e3d6c2` behandelt die Vernichtung. Ein Nachweis für Paarbildung fehlt damit weiterhin. HE Q4.1 und Q4.3. |
| C30 | Vor Ort | Eine vorhergesagte Verschiebung von 0,40 Streifen liegt außerhalb von 0,00 ± 0,02. Der Nullbefund widerspricht dieser Ätherwindvorhersage. Er beweist für sich keine Relativitätspostulate. Aufbau und Ablesung bei `512f81af` erläutern. HE Q4.4. |
| C31 | Zurückstellen | Bei gleichem Tempo und anderer Bewegungsrichtung bleibt der Impulsbetrag gleich. Zur historischen Definition $m_\mathrm{rel}=E/c^2=\gamma m_0$ braucht es den Bezug zur Ruhemasse und die Formel für den Einzelimpuls. `839ecc8f` greift bis zur Impulserhaltung aus. Die Rechnung mit dem Einzelimpuls und die Herleitung im LK separat absichern. HE Q4.4. |

### Astronomie

| Fall | Entscheidung | Entscheidender Aufgabenschritt und Grenze |
| --- | --- | --- |
| C32 | Vor Ort | Bei einem räumlich unaufgelösten Doppelstern können verschobene Linien zwei Komponenten erkennen lassen. Die Strahlengänge zweier Linsen lösen diesen Fall nicht. Spektroskopie wie in `57a03b38` am Material erläutern und den Teleskopvergleich eigenständig erhalten. BY 3610. |
| C33 | Reihenfolge | Für Gezeiten zählt der Unterschied der Gravitationswirkung zwischen zwei Orten. Das Kraftgesetz reicht für den Einstieg. Den Aufbau des Sonnensystems kann man ohne Berechnung des Gravitationspotenzials erschließen. HE Q4.6. |
| C34 | Umkehren | `6e1cd027` und `44766569` brauchen `af5dfdbc`, `d024aa45` und `0b8a4215` brauchen `7c986fca`. Bei gleichem Zuschnitt zuerst S7.02, dann S7.01. Eine erste Betrachtung des Nachthimmels kann trotzdem vorangehen. BY 3366. |
| C35 | Vor Ort | Beim thermischen Wellenlängenspektrum bedeutet halbe Maximumswellenlänge doppelte Temperatur. Für den anderen Zugang Leistung und Radius verwenden. Die Angabe einer Messunsicherheit sichert noch keine Intervallrechnung. Der Treibhauseffekt `5a3716dd` ist entbehrlich. BY 3487 und 3538. |
| C36 | Zurückstellen | Die vollständige solare Bilanz einschließlich Positronenvernichtung liefert für 0,0287 u rund 26,7 MeV einschließlich Neutrinoenergie. Für vier Protonen hin zu Heliumkern, zwei Positronen und Neutrinos vor der Vernichtung sind es rund 24,7 MeV. Fusion und Massenbilanz getrennt von Zerfallskurven und Quellenkritik zum Weltraumwetter prüfen. HE Q4.6, BY 3476. |
| C37 | Vor Ort | Ein rotierender achsensymmetrischer Körper kann eine zeitlich konstante Massenverteilung haben. Beim umlaufenden Paar ändert sich das Massenquadrupolmoment. Diese Unterscheidung braucht keine Prognose der Stern-Endstadien wie in `6c87a996`. BY 3560 und 3571. |
| C38 | Reihenfolge | Bei einer Kreisbahn im kugelsymmetrischen Modell folgt aus der Gravitationskraft als Zentripetalkraft $M(<r)=rv^2/G$. Der Schluss ist bei einer Scheibe modellabhängig. Das Modell angeben oder die eigene Herleitung ausdrücklich bewerten. Eine vorausgehende Sternentwicklung ersetzt diesen Schritt nicht. BY 3621. |

## Welche Reihenfolgen kippen?

Die Probe prüft für jedes Einheitenpaar, ob ein Ziel einer Einheit bereits zum gesicherten Vorwissen eines Ziels der jeweils anderen gehört. Drei Übergänge enthalten einen Pfad entgegen der vorgeschlagenen Folge.

- **C13** hat einen Rückweg über den Motor. `eb30189c` in S3.06 braucht direkt das Feldlinienbild `0f6b798b` aus S3.11. Ein frühes Experiment mit Polen bleibt sinnvoll. Den Motor nach der Einführung der Feldrichtung einordnen und die Leiterkraft am Aufbau erklären lassen.
- **C25** hat einen Rückweg über die Koinzidenzmessung. `aef1e312` in S5.05 setzt über die Orts-Impuls-Unbestimmtheit `9e881b3b` bereits die Wahrscheinlichkeitsdeutung `51bc5513` aus S5.06 voraus. Diesen Messauftrag später anordnen oder mit einer Materialaufgabe testen, ob die bisherige Abhängigkeit fachlich nötig ist. Die Interferenz einzelner Photonen allein erklärt keine unterdrückten gleichzeitigen Nachweise.
- **C34** hat vier Rückwege bei 13 Zielen und keinen in der vorgeschlagenen Richtung. Zwei gehen direkt von den Größenordnungen zur Navigation und vom Sonnensystem zu den Konstellationen. Die beiden anderen reichen über diese Ziele bis zur Sichtbarkeit und zu den Schleifenbahnen. Damit lässt sich die Reihenfolge der beiden Einheiten begründet umkehren.

## Was eine einzelne Kante auslösen würde

Bei keinem der 30 Paare sichert der Katalog die vorgeschlagene Vorbereitung bereits vor dem betreffenden Ziel. **17 Einzeländerungen erzeugen redundante Pfade**, 14 vergrößern die fachliche Vorbereitung in mindestens einer Sicht. Über alle getrennten Versuche ändern sich die Wissenskontexte von 402 verschiedenen Zielen, darunter 149 Prüfungen. Ein Ziel mit mehreren Treffern zählt hier einmal. Diese Vereinigungsmenge beschreibt keinen gemeinsamen Umbau und keine neue Prüfungsabdeckung.

Auch wo die neue Voraussetzung bereits zum Kurs gehört, kann sie im Lernbaum weiter hinten stehen. Für alle vier Kandidaten tritt das auf. Der Nenner umfasst nur die Sichten, in denen beide Ziele regulär vorkommen.

| Kandidat | Vorbereitung steht später | Geänderte Wissenskontexte, davon Prüfungen | Was beim Einbau zu beachten ist |
| --- | ---: | ---: | --- |
| C2 · SI-Einheiten | 6 von 50 | 7, davon 3 | Der Orientierungseinstieg `5c44b9ba` bleibt über das SI-Ziel erhalten. Den direkten Verweis von `af0e2efb` kürzen. |
| C6 · Drehimpuls | 10 von 32 | 3, davon 1 | Drehimpuls vor der Herleitung anordnen. Eine frühere Anwendung von Keplers Gesetzen kann bestehen bleiben. |
| C14 · Stromstärke | 6 von 68 | 8, davon 5 | Neben der Deutung des Stroms die Kraftwirkung am Leiter absichern. |
| C17 · Brechung | 13 von 53 | 8, davon 3 | `dd7cdcea` bleibt über Brechung erreichbar. Die alte Sammelaufgabe `3631c8f7` erreicht Brechung dann über das Farbziel. Beide direkten Verweise gemeinsam kürzen. |

Bei C6 und C17 nennt die jeweilige Aufgabe das Ziel bereits in `examData.coveredGoalIds`. Die Gegenbeispiele zeigen, weshalb das Bestehen bei der derzeitigen Gewichtung die betreffende Leistung nicht verlässlich belegt.

**Kursgrenzen.** Das LK-Ziel `d1e26b52` steht in 34 verfassten GK-Sichten. Nach dem Kursfilter hat es dort keinen regulären Lernplatz. C24 würde es in 32 GK-Sichten zur Vorbereitung machen, C30 in 34. Auch die Quellen unterscheiden sich. SH 61 nennt ein Interferometer, HH 33 ein Messverfahren mit LIGO. Beide Stellen für sich belegen keine Einzelphotonenprüfung. `69280706` trägt GK und die Zuordnung DE-BY. Regulär erscheint es in vier GK-Sichten, zwei bayerischen und zwei bundesweiten. C37 würde das Ziel in weiteren 30 GK- und 34 LK-Sichten voraussetzen. Weder Kurskennzeichen noch Landesbezug werden mit dieser Analyse geändert.

**Engere Alternativen.** Jede Zeile beginnt wieder beim Ausgangskatalog. Alle vier Proben erhalten das vorab gesicherte fachliche Wissen und bestehen die Prüfung auf transitive Minimalität (G17).

| Probe | Konkret versuchte Änderung | Größere Wissenskontexte | Darunter Prüfungen |
| --- | --- | ---: | ---: |
| `narrow` | Vier Kandidaten, Kraft beim Motor und bei Ladungsphänomenen, Feldkraft und Energie bei der Teilchenbewegung, Kraftwirkung beim Leiter. Vier direkte Verweise werden durch indirekte Wege ersetzt. | 41 | 19 |
| C29 | Ruheenergie vor der Paarvernichtung, den jetzt indirekt gesicherten Verweis der Q4-Aufgabe kürzen. | 1 | 0 |
| C36 | Fusion und Differenz der Ruhemassensummen vor der solaren Energiefreisetzung. Den dadurch indirekt erreichten Mathematikverweis kürzen. | 2 | 0 |
| C38 | Kreisbahnbedingung und Messunsicherheit vor der Massenabschätzung. | 2 | 0 |

Im engeren Entwurf `narrow` entstehen insgesamt 137 zusätzliche Wissenseinträge. In keiner der 90 Sichten wächst dadurch die fachliche Vorbereitungsmenge. Lernorte und Baumreihenfolge bleiben gleich, auch die bereits bestehenden Reihenfolgeprobleme. C29 bringt mit der Ruheenergie drei Ziele bis hin zur Zeitdilatation mit. C36 verlangt je 27 weitere Ziele für die Energiefreisetzung und für `4e823349`, das die Verlässlichkeit von Informationen zum Weltraumwetter behandelt. Für den LK der Sekundarstufe II in Baden-Württemberg kommt `7d78da7f` als Vorbereitung hinzu. Die unveränderten Vorbereitungslisten der Einheiten allein würden diese Änderung übersehen. C38 erweitert das Vorwissen für die Massenabschätzung und die Deutung der Rotationskurve jeweils um 45 Ziele. Diese Folgewirkungen sprechen dafür, die eigenständige Leistung an jedem betroffenen Ziel zuerst einzugrenzen.

## Prüfung wiederholen

Der Aufruf erfolgt im Repository-Stamm mit den installierten App-Abhängigkeiten.

```sh
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/annex-c/check.mts
```

[Der Prüfer](check.mts) liest den [Auszug aus Fassung 1.6](dossier-1.6.json), prüft die Vollständigkeit der [Entscheidungen](decisions.json) und vergleicht seine Berechnung mit [den Messwerten](transitions.actual.json). Der Auszug enthält die Tabelle mit Paaren und Kursangaben, die beteiligten Einheiten und S1.02 sowie den SHA-256-Wert des vollständigen Dossiers. Für den Lauf ist keine Git-Historie erforderlich. Mit `--print` gibt der Prüfer die neue Messung auf der Standardausgabe aus. Beide Aufrufe lassen die Dateien unangetastet.

- `forward` und `reverse` zeigen gesicherte Wege zwischen den vorgeschlagenen Einheiten. `a>b` bezeichnet die Vorbereitung a für das Ziel b. `-a>b` entfernt einen direkten Verweis im Versuch. `redundantPaths` folgt der umgekehrten Leserichtung der Katalogverweise vom Ziel zu seiner Voraussetzung.
- `contexts` enthält alle atomaren Ziele mit gewachsenem Wissenskontext, `assessments` die Prüfungen darin. `gains` nennt die einzelnen Zuwächse am unmittelbar ergänzten Ziel. `addedEntries` zählt sie über alle betroffenen Ziele einschließlich der Folgeziele. Grundlage ist `KnowledgeContextIndex.securedKeys`. Seine fachliche Menge lässt Orientierung, Prüfungen und Karteikartendecks als Wissensinhalte aus.
- `authored` unter `roles` bezeichnet explizite Zielverweise im verfassten Baum. `target` bezeichnet die regulären Ziele im Lernbaum. `onlyInBasis` erfasst fachlich vorausgesetzte Ziele ohne eigenen Zielstatus. `position.later` nennt die Sichten, in denen beide Ziele regulär vorkommen und die Vorbereitung in der bestehenden Baumfolge später steht. Das allein beweist keine Sperre zur Laufzeit.
- `newRequirements` vergleicht die Vereinigung der regulären Ziele und ihrer fachlichen Wissenskontexte. `newPreparations` vergleicht die Vorbereitungslisten der projizierten Einheiten. `moved` und `reordered` zeigen Änderungen bei den eigenen Lernorten und der Baumreihenfolge. Die regulären Zielmengen müssen gleich bleiben.

Untersucht werden die 90 einzelnen Physiksichten mit ihrem jeweils ausgewiesenen Kursprofil über `projectSourceViewUnits`. Für eine Lieferung bleiben die zusammengeführten Kurse, abweichend gespeicherte Kurswahlen, Kataloge ohne Sicht, konkrete Pläne und die Erprobung im Coach-Chat gesondert zu prüfen. Die Zählung betrifft ausschließlich Anhang C.

## Quellen

Die Lehrpläne belegen Gegenstände und Anspruchsniveaus in den angegebenen Bereichen. Die Aussagen über einzelne Voraussetzungen beruhen auf dem Vergleich von Lernziel, Aufgaben und Gegenprobe. Die Fachprüfung und die unabhängigen Zweitlesungen zu C1–C19 und C20–C38 erfolgten mit KI. Bei C5, C10, C23 und C36 führten Einwände aus der Zweitlesung zur engeren Empfehlung.

- [HE G9, Lehrplan Physik](../../../../input/HE/lower-secondary/g9-physik.pdf) und [HE, Kerncurriculum der Oberstufe](../../../../input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf) mit den in der Tabelle angegebenen Themenfeldern.
- [BY, LehrplanPLUS Physik](../../../../input/BY/gymnasium/Physik.json) mit Zeilennummern der hinterlegten Fassung. Der bayerische Zuordnungsstand ist weiterhin prüfbedürftig.
- [HB, Naturwissenschaften 5–10](../../../../input/HB/Naturwissenschaften_Gymnasium_5_10_2006.pdf), [RP, Physik Sekundarstufe II](../../../../input/RP/Physik_Sekundarstufe_II_MSS.pdf), [SH, Fachanforderungen Physik](../../../../input/SH/Fachanforderungen_Physik_Sekundarstufe_2022_barrierearm.pdf) und [HH, Physik Oberstufe](../../../../input/HH/physik-gyo-2022-data.pdf) mit PDF-Seitenzahlen.
