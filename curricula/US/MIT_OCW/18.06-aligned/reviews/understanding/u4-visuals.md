# U4 · Bildprüfung beider Sprachfassungen

Am 13. Dezember 2026 hat Lesung B alle sieben eingebundenen Original-PNGs einzeln geöffnet. Zehn Platzierungen decken die fünf Ziele in beiden Sprachen ab. Vektorräume und Lösbarkeit haben je zwei beschriftete Sprachfassungen. Die drei übrigen Bilder verwenden mathematische Bezeichnungen in beiden Sprachplatzierungen. Für jedes Ziel wurden beide Alternativtexte gelesen. [Kurskatalog](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

| Ziel | Sichtbare Mathematik und Abgleich mit den Alternativtexten | Reichweite der Abbildung |
|---|---|---|
| Vektorräume | Die schattierte Halbebene reicht bis zur horizontalen Achse y=0. Der Pfeil (4,1) liegt oberhalb der Achse. Der entgegengesetzte Pfeil hat dieselbe Länge und endet bei (−4,−1). Beide Rasterpositionen stimmen mit den Beschriftungen überein. Unterhalb gibt DE die Handlung „Mit −1 multiplizieren“ an, EN „Scale by −1“. Beide Alternativtexte nennen den verletzten Abschluss. | Zu sehen ist ein Gegenbeispiel zur Skalarmultiplikation. Die allgemeine positive Abschlussprüfung und der Sonderfall der leeren Menge brauchen andere Beispiele. |
| Unterräume | Die schwarze Gerade ist als P∩Q gekennzeichnet. Die Vektoren u und v beginnen im selben Nullpunkt, gestrichelte Seiten schließen das Parallelogramm. Beide Ebenengleichungen ergeben für (1,−5,−3) null. Bei u+v=(2,2,2) ergibt die linke Seite jeder Ebenengleichung 4. Diese Kontrolle bestätigt sowohl die Beschriftung als auch die beiden Alternativtexte. | Die Perspektivzeichnung illustriert einen konkreten Schnitt und ein Scheitern des Additionsabschlusses. Ob die Vereinigung bei ineinander enthaltenen Räumen einen Unterraum bildet, muss gesondert begründet werden. |
| Spaltenraum | Links beginnen zwei verschieden gerichtete Pfeile in der dargestellten Ebene am gleichen Punkt. Rechts liegen die Pfeile entgegengesetzt auf der schwarzen Geraden. Der rechts rotbraun beschriftete Vektor (−2,6,−4) ist −2 mal (1,−3,2), passend zu den sichtbaren Richtungen und Längen. Beide Alternativtexte geben die vier Spalten und die beiden Arten von Räumen wieder. | Die beiden Spalten werden dargestellt. Dass alle Vektoren in der gezeigten Ebene Linearkombinationen sind, folgt aus der unabhängigen Wahl zweier Richtungen. |
| Lösbarkeit | Die ausgeschriebene Kombination −2(1,0,2)+2(3,1,5) liefert (4,2,6). DE und EN kennzeichnen die 6 und die unerreichbare 7 durch Farbe und Zahlen, dazu durch sprachliche Beschriftung. Die zweite Komponente erzwingt Gewicht 2, die erste dann −2. Die dritte muss folglich 6 sein. So stimmt auch die Einstufung (4,2,7) außerhalb des Spaltenraums in beiden Alternativtexten. | Die eine dargestellte Kombination allein würde die Nichtexistenz einer anderen Wahl noch offenlassen. Der Lehrtext begründet sie anhand der ersten beiden Komponenten. |
| Nullraum | Links ist eine ganze Gerade mit t(1,−1,−1) beschriftet. Der Pfeil unter der Matrix führt zum Punkt (0,0). Tatsächlich sind 3+1−4=0 und 1−3+2=0 die beiden Bildkomponenten. Jeder skalierte Eingabevektor liefert damit denselben Nullvektor im anderen Raum. Beide Alternativtexte ordnen Eingabegerade, Matrix und Ausgabepunkt richtig zu. | Dass die gezeigte Gerade sämtliche Urbilder von null umfasst, wird im Lehrtext durch Lösen beider Gleichungen bewiesen. Die Zeichnung allein zeigt die Abbildung der benannten Geraden. |

## Bindungen der geöffneten Ausgaben

Für jede Datei wurde SHA-256 über die vollständigen PNG-Bytes berechnet. Der Unterrichtsdigest je Ziel bindet die Felder `id`, `title`, `titleEn`, `description`, `descriptionEn`, `requires` und das vollständige primäre Ressourcenobjekt als `visualization`. Die UTF-8-Serialisierung sortiert die Objektschlüssel, lässt Unicode unverändert und verwendet keine Leerzeichen zwischen Tokens.

| Ziel | Platzierung | Datei | SHA-256 |
|---|---|---|---|
| Vektorräume | DE | [u4-vector-spaces.de.png](../../static/assets/goal-visualizations/mit-1806/u4-vector-spaces.de.png) | `1fc0d182bd4c3fb4dd8ba33d91ad4db844afebfcf0dd50461ce75658a524bc3e` |
| Vektorräume | EN | [u4-vector-spaces.png](../../static/assets/goal-visualizations/mit-1806/u4-vector-spaces.png) | `22a4d92bb1d6a921095a2cc4faab8a48b143c5c3260e854a0ead24ccb615352a` |
| Unterräume | DE und EN | [u4-subspaces.png](../../static/assets/goal-visualizations/mit-1806/u4-subspaces.png) | `13744a531bb59be28fe9a1f0bf5f26253cdedc82c9970d584169607ac70bdb3f` |
| Spaltenraum | DE und EN | [u4-column-space.png](../../static/assets/goal-visualizations/mit-1806/u4-column-space.png) | `a58606af39a842d227a1b2003b8d7fc9c8278502a8d1ec429db61798f250d367` |
| Lösbarkeit | DE | [u4-solvability.de.png](../../static/assets/goal-visualizations/mit-1806/u4-solvability.de.png) | `4ff6fd6f5a91f0ef6b6164263bd217b22f588d495b80566e0a0dcad9d218f0e5` |
| Lösbarkeit | EN | [u4-solvability.png](../../static/assets/goal-visualizations/mit-1806/u4-solvability.png) | `3c541fd887f4512af235da11cc86e69ed48dcc9fc60d838ff54fcf92e1765d47` |
| Nullraum | DE und EN | [u4-nullspace.png](../../static/assets/goal-visualizations/mit-1806/u4-nullspace.png) | `903ab574cc6655dab7adeb6c27e5c7d16552bf1b58ac843683a2199062ee76f0` |

| Ziel-ID | Eintrag mit beiden Sprachen und Bildmetadaten, SHA-256 |
|---|---|
| `f3abbc29-3de1-530a-be7a-1c32c3c41c5d` | `58ba1ceba2b65e05cdb7899bc4de93ea8fe3dfe27cbc84d8cec6d4bc78a1607f` |
| `5ea8daa5-6479-510d-9c4d-ba48d7635f63` | `352c2b721a00e6f80a378d06fdcd65748ad2d48ae4e65f9185c6b19fced76d26` |
| `cc4d650f-120b-5e3e-836b-614bf900407a` | `a43b5c85e26c8797415d3fda6329e6de9575833683704e0bc80c0a1acb7fa829` |
| `4e5fa1fa-32ce-5e6d-bbb2-ba53260bb2e2` | `31fe804a77c2a10d37899f00a977df1beda3bd288b56e06e59780b2bc25eee45` |
| `34155562-0cfc-54e7-b6e4-29b65670497e` | `e4572e2ed545480db8e8663058c563a284b8d392191b32d16f6d696fa9bdbf56` |

Die Prüfung betrifft die Bilder, ihre Platzierung und ihre Alternativtexte. Eine Beobachtung mit Lernenden oder assistiver Technik liegt hier noch aus.
