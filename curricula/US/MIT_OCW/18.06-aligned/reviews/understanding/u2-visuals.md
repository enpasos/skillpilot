# U2 · Bildprüfung beider Sprachfassungen

Lesung B hat die Pixel aller zehn primären PNG-Dateien am 13. Dezember 2026 geöffnet und die vierzehn Platzierungen mit den deutschen und englischen Alternativtexten im Kurskatalog verglichen. Drei Ziele haben zwei lokalisierte Bilder. Bei vier Zielen ist das Bild sprachneutral. [Zweisprachiger Kurskatalog](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

| Ziel | Sichtbare Mathematik und zugängliche Beschreibung | Reichweite |
|---|---|---|
| Produkteintrag | Unter der beschrifteten zweiten Zeile [1, 0, −2] steht das Tupel (4, 5, 1) für die dritte Spalte des zweiten Faktors. Die drei kurzen Verbindungsstriche ordnen die Einträge paarweise zu. Das Ergebnis c₂₃=4+0−2=2 stimmt. Die englische Abbildung verwendet „Row 2“ und „Column 3“. Beide Alternativtexte nennen Paarung, Zielindex und Ergebnis. | Die Dimensionen des vollständigen Produkts und die Gültigkeit von BA sind aus den beiden gezeigten Ausschnitten allein nicht ersichtlich. |
| Produktspalte und -zeile | Beide Ausgaben zeigen links A und B und rechts AB. Die braunen Markierungen verfolgen Spalte 2 von B in die Produktspalte (8,−4). Die grünen verfolgen Zeile 2 von A in die Produktzeile [5,−4]. Die beiden Rechnungen stehen ausgeschrieben unter den Matrizen. Die gemeinsame −4 liegt unten rechts. A, B, AB, Nummern und Zahlen machen die Zuordnung auch ohne die Farbunterscheidung möglich. Beide Alternativtexte enthalten die beiden Kombinationen. | Die Figur löst je eine Richtungsaufgabe. Das Konstruieren einer neuen Eingabespalte benötigt den zusätzlichen Schritt im Text. |
| Spalte mal Zeile | Links steht (1,3) mal [2,0], rechts (2,−1) mal [1,4]. Zwei Pfeile führen zu den Matrizen mit Zeilen [2,0], [6,0] und [2,8], [−1,−4]. Ein Pluszeichen und zwei weitere Pfeile zeigen die Summe mit Zeilen [4,8], [5,−4]. Die sprachneutrale Abbildung und beide Alternativtexte stimmen in allen acht Beiträgen überein. | Die Umkehrung, eine einzelne Spalte und Zeile zu bestimmen oder ihre Existenz auszuschließen, erfordert ein anderes Beispiel. |
| Blockprodukt | Die gestrichelten Schnitte hinter der zweiten Zeile bzw. Spalte bleiben in M und M² erkennbar. Rechts oben wird aus (2,−1) die Spalte (8,−4), weil I·v+3v=4v. Die drei anderen Blöcke sind I, der Nullblock und 9 rechts unten. Das Raster verdeutlicht die Unterteilung unabhängig von den beiden Farben. Die Alternativtexte beider Sprachen nennen Schnitt und rechtsseitige Änderungen. | In dieser Figur skaliert einer der Beiträge nur. Die neue Abschlussaufgabe vertauscht wirklich Zeilen eines nichtdiagonalen Blocks, sodass die Faktorordnung sichtbar geprüft wird. |
| Rechengesetze | Die obere Produktmatrix zeigt die Zeilen [5,1], [3,1], die untere [2,1], [6,4]. Zwischen den Ergebnissen steht ein Ungleichheitszeichen. A und B sind über den Faktoren in beiden Reihen bezeichnet, und die Einträge 5 und 2 sind hervorgehoben. Die Zahlen stimmen mit den beiden Alternativtexten überein. | Das Zahlenbeispiel widerlegt das allgemeine Vertauschen. Die Assoziativität für drei Faktoren folgt nicht aus diesem Bild und wird im Lehrtext behandelt. |
| Invertierbarkeit | Beide Versionen beschriften die vom Ursprung ausgehenden Gegenpfeile mit (2,−3) und (−4,6). Der zweite Pfeil ist etwa doppelt so lang. Links stehen dieselben beiden Spalten in A. Unten zeigt A(2,1)=(0,0) die konkrete nichttriviale Nullkombination. Lokalisierte Beschriftungen und Alternativtexte verbinden diese Beziehung mit der Singularität. | Ein konkretes Beispiel mit proportionalen Spalten illustriert den Ausschluss einer Inversen. Der Nachweis der Invertierbarkeit für andere Parameterwerte muss selbstständig über Pivots oder gleichwertig erfolgen. |
| Gauß-Jordan | Drei erweiterte Blöcke sind durch zwei beschriftete Pfeile verbunden. R₂−3R₁ erzeugt die zweite Zeile [0,1∣−3,1]. R₁+2R₂ erzeugt [1,0∣−5,2]. Die rechte Hälfte des letzten Blocks ist damit [−5,2;−3,1], die linke ist I. Beide Alternativtexte nennen die Richtung und Reihenfolge der Operationen und das Ergebnis. | Beide Pivots sind bereits 1. Das Teilen der gesamten Pivotzeile und die Probe an einem Einheitsvektor werden durch den ergänzten Lehrfall vermittelt. |

## Ausgaben und Bindungen

SHA-256 bezieht sich auf die vollständige PNG-Datei. Der gemeinsame Unterrichtsdigest pro Ziel verwendet die Felder `id`, `title`, `titleEn`, `description`, `descriptionEn` und `requires` sowie das vollständige primäre Ressourcenobjekt als `visualization`. Die UTF-8-Serialisierung sortiert die Objektschlüssel, lässt Unicode unverändert und verwendet keine Zwischenräume zwischen Tokens.

| Ziel | Sprache | Geöffnete Datei | SHA-256 |
|---|---|---|---|
| Produkteintrag | DE | [u2-product-entry.de.png](../../static/assets/goal-visualizations/mit-1806/u2-product-entry.de.png) | `616ecd751015f785243e8b43822773e5bc40501bc1deb3b3cf5f1161ab4b6214` |
| Produkteintrag | EN | [u2-product-entry.png](../../static/assets/goal-visualizations/mit-1806/u2-product-entry.png) | `35e95ea3108d356974033ca6a68b3feae0edacf3c1109f113b5bc34e1c4232aa` |
| Produktspalte und -zeile | DE | [u2-columns-and-rows.de.png](../../static/assets/goal-visualizations/mit-1806/u2-columns-and-rows.de.png) | `cb5e5a8fd921c31f7deaaa1008efedbceeb192d4ce6d77b159a98e9efa67b2c4` |
| Produktspalte und -zeile | EN | [u2-columns-and-rows.png](../../static/assets/goal-visualizations/mit-1806/u2-columns-and-rows.png) | `558cc9af8ed98cf7a30e6851f13d1396d4fa79db48bed6053dd2aa847ef0ded6` |
| Spalte mal Zeile | DE und EN | [u2-columns-times-rows.png](../../static/assets/goal-visualizations/mit-1806/u2-columns-times-rows.png) | `8694fffbedb639d1f5ee0edb20d7f7021fa45020b00035d3ac0580f3dc7aff1f` |
| Blockprodukt | DE und EN | [u2-block-multiplication.png](../../static/assets/goal-visualizations/mit-1806/u2-block-multiplication.png) | `00432f42f4466ba7de4c68f908470c7b9017170ff0635b25a31d7554d6ecb7b9` |
| Rechengesetze | DE und EN | [u2-order-rules.png](../../static/assets/goal-visualizations/mit-1806/u2-order-rules.png) | `d77867495f50c24d0e16def052f759f5a7bfe0715888fcb1d027fa533c54e135` |
| Invertierbarkeit | DE | [u2-invertibility.de.png](../../static/assets/goal-visualizations/mit-1806/u2-invertibility.de.png) | `d63313676201f3c72b6a72702f68f5fa39d0b4df15c076667cd913518c94abd2` |
| Invertierbarkeit | EN | [u2-invertibility.png](../../static/assets/goal-visualizations/mit-1806/u2-invertibility.png) | `d7597076053ae6cebfc25b0b73e7ca791d21e15b741b38367da8e436430012d2` |
| Gauß-Jordan | DE und EN | [u2-gauss-jordan.png](../../static/assets/goal-visualizations/mit-1806/u2-gauss-jordan.png) | `334bcb6508dd91bc4c45ee2de1a6ce3be135d6c00eb195685d0ec23738e53898` |

| Ziel-ID | Unterricht und Bildmetadaten, SHA-256 |
|---|---|
| `ce200b4c-a5b2-5f46-a0fb-fea12cd4f131` | `26737841b5831af27f4c46eaff27584146ad0f86022b2455fcde9f647c113d21` |
| `ca5fadbe-bc02-5b8f-93f6-260d282567d6` | `7f7a9a6517f52ea3e8ad829f643dfeceae9bcbf59a46cb80d639b3786fe5988f` |
| `1e5dd502-17e1-515f-b70a-635c2bbe0f1c` | `84b72bc02887e0bcff069c64ffe19ea43936b0353b82a546e149ffc44b17b0e3` |
| `2110ccc4-c980-5557-8ed4-ae8c058f107d` | `b6af95eba92bdd21ec9fdd875636d7d3c05f6f4e95b28e1882fe473261b7cc04` |
| `d78472df-ce6a-5946-a9e8-b03ab6f81082` | `1eef1e0577d2863948ae8bdcacdd946ed594736a64e63af82a4e2619e42e58ff` |
| `abab02f7-cb47-594a-b28c-ba6186ffbd77` | `dd40fb96c948b5d8d43eba59ccb376683b05868a22e7e16feeff4730c2af6126` |
| `ea1467ac-faf5-5f0e-aaa2-cebefc12c2da` | `d362ec370d5d0e3acb4601856b79e4b03531df9074602a1efdc907b544657a76` |

Für alle sieben Ziele fällt die kursbezogene Bildprüfung positiv aus. Sie prüft die statischen Darstellungen und Texte. Eine Beobachtung mit Lernenden oder assistiver Technik liegt dieser Lesung nicht zugrunde.
