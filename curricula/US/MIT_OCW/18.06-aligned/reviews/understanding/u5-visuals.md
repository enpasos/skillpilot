# U5 · Bildprüfung beider Sprachfassungen

Am 13. Dezember 2026 hat Lesung B acht PNGs und die zwei SVG-Sprachfassungen als gerenderte Bilder einzeln geöffnet. Für die SVGs wurden die gestrichelten Linien und Pfeilspitzen im Chromium-Rendering kontrolliert. Zehn Platzierungen decken fünf Ziele in beiden Sprachen ab. Beide Alttexte jedes Ziels wurden mit den tatsächlichen Formeln und den sichtbaren Beschriftungen abgeglichen. [Kurskatalog](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

| Ziel | Sichtbare Mathematik und Abgleich mit den Alternativtexten | Reichweite der Abbildung |
|---|---|---|
| Pivotspalten und Rang | Beide Abbildungen markieren in der ersten Zeile die 1 und in der zweiten die −3. Die Nullzeile am Ende und die zwei freien Spalten sind lesbar. Das Zählen der farbigen Pivots ergibt Rang 2. Die Alttexte nennen dieselben Zahlen und Spaltenpositionen. | Die gezeigte Stufenform setzt die Elimination bereits voraus. Eine fehlende Pivotspalte zwischen zwei Pivotspalten kommt im Bild nicht vor. |
| Basislösungen | Die Pfeile ordnen den Wahlen (1,0) und (0,1) die Vektoren (−1,1,1,0) und (−5,−2,0,1) zu. Die beiden freien Komponenten der ausgeschriebenen Vektoren reproduzieren ihre jeweilige Ausgangswahl. Die Alttexte beschreiben dieselbe Zuordnung. | Zwei Pfeile zeigen die normierten Lösungen. Erst das Rückwärtseinsetzen für beliebige freie Werte erklärt, warum ihre Kombinationen den ganzen Kern ergeben. |
| Reduzierte Stufenform | In R sind die freien Spalten mit den Zeilen (1,5),(−1,2) hervorgehoben. Im rechten Block der Darstellung stehen danach die negierten Werte und unten die Einheitsmatrix. Die Spalten von N stimmen mit den zuvor abgelesenen Basislösungen überein. Beide Alttexte beschreiben diese Vorzeichenumkehr. | Das Anfügen der Einheitsmatrix unten ist hier richtig, weil die ersten beiden Spalten die Pivotspalten sind. Bei einem dazwischenliegenden freien Index muss man die Zeilen von N nach den Variablen ordnen. |
| Allgemeine Lösung | Die gestrichelte Gerade verläuft durch (−2,2) und (0,0), die durchgezogene durch (−1,2) und (1,0). In den Chromedarstellungen beider SVGs gehen zwei horizontale Pfeile von der ersten zur zweiten Geraden, mit Verschiebung (1,0). Die Alttexte nennen die Matrix, die beiden Gleichungen und dieselben Punkte. | Die gesamte affine Gerade gehört in diesem Zweivariablenfall zu genau einer erreichbaren rechten Seite. Zusätzliche freie Richtungen und der Fall einer nicht erreichbaren rechten Seite kommen im Bild nicht vor. |
| Rangfälle | Die lineare Beziehung der Matrixzeilen führt in beiden Bildern auf b₃=2b₁−b₂. Der Text benennt die zwei freien Variablen und die Alternative zwischen unendlich vielen Lösungen und keiner. Die Alttexte geben genau diese Bedingungen und die Zahl der Unbekannten an. | Die speziell gezeigte Matrix hat weder vollen Spalten- noch vollen Zeilenrang. Eindeutigkeit oder Erreichbarkeit jeder rechten Seite erfordern eigene Fälle. |

## Bindungen der geöffneten Ausgaben

Für jede Datei wurde SHA-256 über die vollständigen PNG- oder SVG-Bytes berechnet. Der Unterrichtsdigest je Ziel bindet die Felder `id`, `title`, `titleEn`, `description`, `descriptionEn`, `requires` und das vollständige primäre Ressourcenobjekt als `visualization`. Die UTF-8-Serialisierung sortiert die Objektschlüssel, lässt Unicode unverändert und verwendet keine Leerzeichen zwischen Tokens.

| Ziel | Platzierung | Datei | SHA-256 |
|---|---|---|---|
| Pivotspalten und Rang | DE | [u5-pivots-rank.de.png](../../static/assets/goal-visualizations/mit-1806/u5-pivots-rank.de.png) | `ddd9950427c9edcc6654972d27daa3d1eb15da6c92f15da794628260b80d3b51` |
| Pivotspalten und Rang | EN | [u5-pivots-rank.png](../../static/assets/goal-visualizations/mit-1806/u5-pivots-rank.png) | `947d003f32f5ba78db5337f405f033d9902fac25cab0adc9065f0256e36700bf` |
| Basislösungen | DE | [u5-special-solutions.de.png](../../static/assets/goal-visualizations/mit-1806/u5-special-solutions.de.png) | `9ccc1f8438bb07d9b573bfa9d8629b5ff956a30d11f0564031ae282bdc5d84da` |
| Basislösungen | EN | [u5-special-solutions.png](../../static/assets/goal-visualizations/mit-1806/u5-special-solutions.png) | `2d48a31027567b37b685c10762b0c742000356e1e0bac9ea70802ae324b34b46` |
| Reduzierte Stufenform | DE | [u5-reduced-form.de.png](../../static/assets/goal-visualizations/mit-1806/u5-reduced-form.de.png) | `2160543d31098f3ecbaeba3b3d3a9d85108d3939c5552edfcb5d4d59d942e527` |
| Reduzierte Stufenform | EN | [u5-reduced-form.png](../../static/assets/goal-visualizations/mit-1806/u5-reduced-form.png) | `475e7b4fc64c2ad9ad129159307954cac429f8eca5c8cf9b4db09d39b25df7ae` |
| Allgemeine Lösung | DE | [complete-solution.de.svg](../../static/assets/goal-visualizations/mit-1806/complete-solution.de.svg) | `fad63e5660a6f8f0fb1aad18f097079b0cda7637172394460f93ad7aa4eddac1` |
| Allgemeine Lösung | EN | [complete-solution.svg](../../static/assets/goal-visualizations/mit-1806/complete-solution.svg) | `f7fdd2d1b1d92523e2ddb0a2f39da3be0364947f660d6ec74f2d1b2b9d4f3395` |
| Rangfälle | DE | [u5-rank-cases.de.png](../../static/assets/goal-visualizations/mit-1806/u5-rank-cases.de.png) | `0241e3b5dd37989a50aedc415fc9ddbad7d08e857ac265bec356d0e45742b5db` |
| Rangfälle | EN | [u5-rank-cases.png](../../static/assets/goal-visualizations/mit-1806/u5-rank-cases.png) | `314ee57ac0b1d2f67cbb4276ccb5533ea98624d85b602046784d0c703a98fd32` |

| Ziel-ID | Eintrag mit beiden Sprachen und Bildmetadaten, SHA-256 |
|---|---|
| `a3faa9ea-7ee2-59cb-9071-8ce11758795a` | `6ffd41b05f1a9970cc534cd70b52cdf72baf4100e3d826e5fee8e18d6474cafb` |
| `6cd0f3be-960f-57c8-9385-676b2cae65e9` | `773a35608972f98a97d7ca682a21d85546640b5c76451e25788aabea0ca0a7a7` |
| `4e361263-14a5-5100-a819-7607d88a0f1f` | `2ea38effcb4ade3aca8d7d4a78dac716d38b50bac4746c3b0d814c59ca0472dc` |
| `0340b3b5-2b1c-5663-86b5-0ae8033eb626` | `e383ea1fd2e816573857790897403538072e0a628d1fd33c9886e62c2dcc2b24` |
| `51a51fa2-ecfb-52d2-8e70-32b1fcd9d3ad` | `77307fd55b073da78df348dc847a225bc3086cca0fe34766d34af4c9611fb142` |

Die Prüfung betrifft die Bilder, ihre Platzierung und ihre Alternativtexte. Eine Beobachtung mit Lernenden oder assistiver Technik liegt hier noch aus.
