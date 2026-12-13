# U3 · Bildprüfung beider Sprachfassungen

Lesung B hat die Pixel aller zwölf primären PNG-Dateien am 13. Dezember 2026 geöffnet und die sechzehn Platzierungen mit den deutschen und englischen Alternativtexten im Kurskatalog verglichen. Vier Ziele haben zwei lokalisierte Bilder. Bei vier Zielen ist das Bild sprachneutral. [Zweisprachiger Kurskatalog](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

| Ziel | Sichtbare Mathematik und zugängliche Beschreibung | Reichweite |
|---|---|---|
| Eliminationsmatrix | Die einzige zusätzliche Zahl in E₃₁ ist −2 unten links. Links vor A verändert diese Zeile ausschließlich die dritte Ausgabezeile. Die ausgeschriebene Rechnung [2,5,7]−2[1,4,0]=[0,−3,7] stimmt mit den drei angezeigten Matrizen und mit beiden Alternativtexten überein. | Ein einzelner Schritt zeigt weder die Reihenfolge dreier Eliminationsfaktoren noch die gemischten Beiträge im Gesamtoperator. |
| Produktinverse | Die Bezeichnungen A und B an den oberen und B⁻¹ und A⁻¹ an den unteren Faktoren sowie zwei sich kreuzende Pfeile verdeutlichen den Ordnungswechsel. Oben hat AB die Zeilen [2,6],[0,1], unten steht [1/2,−3],[0,1]. Multiplikation der beiden Ergebnismatrizen ergibt I. Beide Alternativtexte nennen den Ordnungswechsel und das Ergebnis. | Eine unbekannte Faktorinverse aus der bekannten Produktinversen zu gewinnen erfordert einen zusätzlichen Umformungsschritt. |
| LU | In L sind −2,1,3 unter der Diagonale hervorgehoben. In U sind die drei Diagonaleinträge 3,4,−2 markiert. In beiden Bildern tragen die Faktoren eigene Beschriftungen. Beispielsweise liefert Zeile 3 des Produkts (3,−1,2)+3(0,4,1)+(0,0,−2)=(3,11,3). Beide Alternativtexte geben die Multiplikatoren und Pivots an. | Die Abbildung stellt die Zweifaktorform dar. Die Normierung auf die Diagonale eins in der Dreifaktorform braucht eine weitere Rechnung. |
| Eliminationsaufwand | Bei n=300 zeigt das Raster zehn mal zehn gleich große Felder gegenüber einem einzelnen Feld gleicher Größe. Die Zahlen darunter sind ungefähr 9·10⁶ und 9·10⁴. Die lokalisierten Überschriften ordnen die Zahlen der Elimination von A bzw. einer rechten Seite zu. Die Alternativtexte erklären das Verhältnis 100 zu 1. | Das Verhältnis gilt für n=300 im angegebenen Rechenmodell. Das Bild allein liefert keine Maschinenzeit und keine exakte Operationszahl für eine andere Dimension. |
| Transposition | Oben führen zwei Pfeile von den Zeilen [1,0,4] und [−2,3,5] zu den entsprechenden Spalten der 3×2-Transponierten. Unten steht (AB)ᵀ=BᵀAᵀ mit der umgekehrten Faktorfolge. Die Positionen der sechs Zahlen und beide sprachlichen Beschreibungen stimmen. | Die Produktregel steht als Formel im Bild. Ihre Begründung nach Einträgen und die Anwendung auf Inverse gehören zum Unterrichtstext. |
| Permutation | Die vier Einsen der gezeigten Matrix sitzen nacheinander in Spalten 2,4,1,3. Der Pfeil von der ursprünglichen Zeile 1 endet an dritter Stelle, die anderen von 2,3,4 an erster, vierter und zweiter Stelle. Die Zielliste lautet damit 2,4,1,3. Beide Beschriftungen und Alternativtexte nennen die Rückordnung durch Pᵀ. | Die Pfeile zeigen die Wirkung von links. Bei Multiplikation von rechts muss die zugehörige Spaltenreihenfolge aus den Spalten von P gelesen werden. |
| PA=LU | Die Null an Position (1,1) ist markiert. Zwei gekreuzte Pfeile vertauschen die ersten beiden Zeilen, die graue Linie verbindet die dritte Zeile mit sich selbst. Unten hat die letzte Zeile von L die Einträge 2,1,1. Ihre Kombination der Zeilen von U liefert (6,4,5), genau die unveränderte dritte Zeile von PA. DE und EN kennzeichnen den Tausch explizit, beide Alternativtexte geben ihn wieder. | Der Tausch geschieht hier am Anfang. Wenn er erst nach einer Elimination nötig wird, müssen schon ermittelte Multiplikatoren gesondert behandelt oder aus den endgültig geordneten Zeilen neu ermittelt werden. |
| Symmetrie | Die Matrix R und ihre beiden Faktoren sind sichtbar. RᵀR hat Diagonaleinträge 2 und 14. Beide Einträge außerhalb der Diagonale sind −1. Pfeile und die Gleichung (RᵀR)₁₂=(RᵀR)₂₁=−1 weisen ausdrücklich auf dieses Paar. Die Alternativtexte benennen R und das Produkt. | Die Übereinstimmung an einem Zahlenbeispiel illustriert die allgemeine Symmetrie. Ihre Begründung benötigt die Transpositionsregel oder die Symmetrie des reellen Skalarprodukts. |

## Ausgaben und Bindungen

SHA-256 bezieht sich auf die vollständige PNG-Datei. Der gemeinsame Unterrichtsdigest pro Ziel verwendet die Felder `id`, `title`, `titleEn`, `description`, `descriptionEn` und `requires` sowie das vollständige primäre Ressourcenobjekt als `visualization`. Die UTF-8-Serialisierung sortiert die Objektschlüssel, lässt Unicode unverändert und verwendet keine Zwischenräume zwischen Tokens.

| Ziel | Sprache | Geöffnete Datei | SHA-256 |
|---|---|---|---|
| Eliminationsmatrix | DE und EN | [u3-elimination-matrices.png](../../static/assets/goal-visualizations/mit-1806/u3-elimination-matrices.png) | `3bf61addf6ed41d0da6c3048e0db719da43111551dfea9b294c4ec82f4827a16` |
| Produktinverse | DE und EN | [u3-product-inverse.png](../../static/assets/goal-visualizations/mit-1806/u3-product-inverse.png) | `59c8c6464571d35905b3343376d41e3409c7029297cb06a6951e7954953c055f` |
| LU | DE | [u3-lu-factorization.de.png](../../static/assets/goal-visualizations/mit-1806/u3-lu-factorization.de.png) | `bc9b544938f5c85a34c0399b40f25e02cd52a91bf43de2d454d440012307f44a` |
| LU | EN | [u3-lu-factorization.png](../../static/assets/goal-visualizations/mit-1806/u3-lu-factorization.png) | `96e3703a2485410e860034b35b34b0eea438b708eee916718934c7322aef73b9` |
| Eliminationsaufwand | DE | [u3-elimination-cost.de.png](../../static/assets/goal-visualizations/mit-1806/u3-elimination-cost.de.png) | `9e71623b00f6995157fa4265a20753c9a80a888bd5a66e5fe5ccf2f7bd28e083` |
| Eliminationsaufwand | EN | [u3-elimination-cost.png](../../static/assets/goal-visualizations/mit-1806/u3-elimination-cost.png) | `94739d060b6fdd652333f9141504eb34b988f6a86d8dd5d8bc46161a4fcd1a25` |
| Transposition | DE und EN | [u3-transposes.png](../../static/assets/goal-visualizations/mit-1806/u3-transposes.png) | `f0f514249e4b9bb806692b6c0bd9e1291a788071ea8ad87bedad232b6c5114e9` |
| Permutation | DE | [u3-permutations.de.png](../../static/assets/goal-visualizations/mit-1806/u3-permutations.de.png) | `30668758f94957ca48e1a6a9c1fd3c63f6af59e4c8b538acb679316672d0193c` |
| Permutation | EN | [u3-permutations.png](../../static/assets/goal-visualizations/mit-1806/u3-permutations.png) | `1c0c959cfaee033f032b25ef499ccdf7702ff794d7a94d1baf8793d7cc1bbe3a` |
| PA=LU | DE | [u3-pa-lu.de.png](../../static/assets/goal-visualizations/mit-1806/u3-pa-lu.de.png) | `bce5318fd234e2b9f9ba63f9c2ef658faa72024a605f2e4bd79de19ab0735f54` |
| PA=LU | EN | [u3-pa-lu.png](../../static/assets/goal-visualizations/mit-1806/u3-pa-lu.png) | `d31c074cb7b840410d68f23271e3331412bc21abc127c8f574b052fcc2eb362d` |
| Symmetrie | DE und EN | [u3-symmetric-matrices.png](../../static/assets/goal-visualizations/mit-1806/u3-symmetric-matrices.png) | `a8c858b5c090ca9475ef7d43f24733c86e1ac71f6cddab82c75c5ee733b3c50d` |

| Ziel-ID | Unterricht und Bildmetadaten, SHA-256 |
|---|---|
| `03fb084e-c18a-5e0d-8de7-8f05f5bdedfd` | `3cdb4d5600febc226c88e0a1769c3e89ba67d361b4f6f3df16bc8ce85d60d90c` |
| `57b00a02-4d1c-5e73-85de-e8ad8a277a84` | `310233cd1b9c1317a515659f14eb16c84ca925f1144f96dbe1c01b5126eaba1b` |
| `825f9aad-bc7d-5ebc-a1e2-18dfb2f52089` | `b49e0b89ec64de9f68ec1bee0c9e0041fd2a6bd00cc7b1962ba60689312b21c0` |
| `d9919c53-38d2-5113-82ae-51f599c240d7` | `7a87694d2edc8528db1258ba9ed6ed11552b4524f5ac87e486ea1775c84fcbf9` |
| `1f688a50-a204-52e7-97df-f402b10830e5` | `8672159fcb2187f416858b329f78c6b100272f47f17eea3d90e5d96fc007fc06` |
| `8d30c055-e9cc-5242-bf1c-163a5c334e95` | `387dc96bb03580d3a925772c9b678c3c3cf91c9dba78fb1c53a5ba6733531f55` |
| `eeefb5a0-a3c1-5b74-b040-be4a591c2a99` | `5479ce6bbe5cbd97b3556fb8a441be7c600059e9402e2238e34c16723749e733` |
| `e239cd87-daf7-5096-bddd-a97544f91fb7` | `744302c6b818fd463167fb0061dab26eb319b31f05944f8bbc70e1b8aa70a658` |

Für alle acht Ziele fällt die kursbezogene Bildprüfung positiv aus. Sie prüft die statischen Darstellungen und Texte. Eine Beobachtung mit Lernenden oder assistiver Technik liegt dieser Lesung nicht zugrunde.
