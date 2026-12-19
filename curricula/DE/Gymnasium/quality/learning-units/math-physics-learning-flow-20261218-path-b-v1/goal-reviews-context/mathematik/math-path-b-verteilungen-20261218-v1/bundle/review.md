# AI review input: Mathematik · Vom Losgewinn zur Zahl der Versuche

- Book ID: `math-path-b-verteilungen-20261218-v1-book`
- Book edition: `curricular-atomic-v1`
- Publication mode: `review`
- BookModel digest: `sha256:13d9d79c06f6ae2880853095e2082c4a327fd8e9d239b68c0e6e0aa96c56cefa`
- Selected goals: 12

The PDF and this Markdown are parallel review surfaces. The normalized JSON is authoritative for exact IDs, relationships, fingerprints, and evidence-profile fields.

## Page 1: Zufallsgrößen als Zuordnungen einführen und beschreiben

- Full learning-goal ID: `d711bc18-c27c-4739-8289-edac53dc8ba3`
- Goal fingerprint: `sha256:361e55cbbe86b0ba2024fa8585ebde0d5a16945ca47b228cf05fac03b136a70d`
- Page fingerprint: `sha256:1848a8647c9be1a0e2d6627afa9e82e773cf7504007bbd5cbcfda1f2f119288b`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann Zufallsgrößen als Zuordnungen von Ergebnissen auf Zahlen einführen und sie in einfachen diskreten Kontexten fachsprachlich beschreiben.

Eine Zufallsgröße $X$ ordnet jedem Ergebnis eines Zufallsversuchs genau eine Zahl zu. Verschiedene Ergebnisse können denselben Wert von $X$ haben.

### Visualization

/assets/goal-visualizations/mathematik/d711bc18-c27c-4739-8289-edac53dc8ba3/d711bc18-c27c-4739-8289-edac53dc8ba3.jpg

- original digest: `sha256:fc3cbdda02aa50eda9c528fc3606e25b8c3e88dae6b1faf5a9a51b70c1557c2e`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- Zufallsgrößen und Verteilungen als Modellrahmen einordnen — `da95ab35-bac2-54f2-b38f-8b612cde8b54` (page 4)

### Prerequisites outside this book

- Zufallsexperimente mit Ergebnissen und Ereignissen beschreiben — `3019e775-1420-510f-850b-5a29acc47a64` (outside this book)

### Direct reverse prerequisites outside this book

- None

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 2: Bernoulli-Experimente und -Ketten identifizieren und parametrisieren

- Full learning-goal ID: `e495fa38-b198-5280-a405-9e41cafd6d17`
- Goal fingerprint: `sha256:fe8e537bc45fe111483776fc205a84719072d27257e773d7543647f9eb206b8b`
- Page fingerprint: `sha256:ee367470bc553fc005a54088298594dba380106fe2b219345fbd89e62f4f03e1`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann Bernoulli-Experimente und Bernoulli-Ketten anhand ihrer Voraussetzungen identifizieren und Länge $n$ sowie Trefferwahrscheinlichkeit $p$ aus dem Kontext angeben.

Bei einem Bernoulli-Versuch unterscheidest du nur Treffer und Niete. Für eine Bernoulli-Kette steht die Anzahl $n$ der Versuche vorher fest. Die Versuche sind unabhängig und die Trefferwahrscheinlichkeit $p$ ist jedes Mal gleich. Eine Angabe von $37\,\%$ steht für $37/100=0{,}37$. Ein Prozentpunkt entspricht $0{,}01$. Bei $p=0$ gibt es sicher keinen Treffer, bei $p=1$ sind alle Versuche Treffer. Diese beiden Fälle liest du direkt ab. Für die Rechnungen mit der Binomialformel betrachten wir $0<p<1$.

### Visualization

/assets/goal-visualizations/mathematik/e495fa38-b198-5280-a405-9e41cafd6d17/e495fa38-b198-5280-a405-9e41cafd6d17.png

- original digest: `sha256:165fb00a213aa4f21401a2e4a121c1121cce7dc27ed28ab047c932520e01152b`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- Die Formel für Binomialwahrscheinlichkeiten an einem Beispiel begründen — `9b6f4d7d-a804-5666-b7ea-85bb3c73da4a` (page 5)

### Prerequisites outside this book

- Stochastische Unabhängigkeit an Baumdiagrammen und Vierfeldertafeln prüfen — `dabff49b-d40a-4c81-a584-21408b2d4219` (outside this book)

### Direct reverse prerequisites outside this book

- Erwartungswert und Standardabweichung binomialverteilter Zufallsgrößen bestimmen und deuten — `f7879354-1a82-4195-8e3c-a339a820439c` (outside this book)
- Kenngrößen binomialverteilter Zufallsgrößen — `7d41b805-0fd8-5ac3-980d-79112a27c1b4` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 3: Laplace-Wahrscheinlichkeiten mit Zurücklegen (Binomialmodell)

- Full learning-goal ID: `0408ac7f-0530-5de5-b248-cf581c9b5a17`
- Goal fingerprint: `sha256:611e66a6b1048a4092f04af5733289a64c7e3ea7d41d3c29efd752a45611c3f1`
- Page fingerprint: `sha256:67ffb869e6ca6c9cb2e23ba25a4ac85d46f8882b386fe9dfb5a5b3c17453d106`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann bei Ziehungen mit Zurücklegen die Wahrscheinlichkeit für genau k Treffer mit dem Binomialkoeffizienten berechnen und erklären, wie konstante Trefferwahrscheinlichkeit und mögliche Reihenfolgen das Ergebnis bestimmen.

Bei gleich wahrscheinlichen Losen ist $p$ der Anteil der Trefferlose. Du legst jedes Los zurück und mischst gründlich. Egal, welche Lose du vorher gezogen hast, vor jedem neuen Zug liegen wieder alle Lose mit gleichen Chancen bereit. Die Trefferchance bleibt also gleich. Sind alle Lose Trefferlose, ist $p=1$. Sind alle Lose Nieten, ist $p=0$. Sonst gilt $0<p<1$. Nach der Pfadregel multiplizierst du die Einzelwahrscheinlichkeiten. Eine Potenz kürzt gleiche Faktoren ab, auch bei Brüchen. So ist $(1/3)^2=(1/3)\cdot(1/3)=1/9$. Kommt ein Faktor keinmal vor, bleibt das Produkt unverändert. Dieses leere Produkt ist $1$, also $a^0=1$ für $a>0$.

Für $p=0$ gibt es sicher keinen Treffer, für $p=1$ sind alle $n$ Züge Treffer. Im Folgenden gilt $0<p<1$. Jede feste Folge mit $k$ Treffern in $n$ Zügen hat die Wahrscheinlichkeit $p^k(1-p)^{n-k}$. Für die $k$ Trefferplätze gibt es $\binom{n}{k}$ Möglichkeiten. Jede ergibt einen eigenen Pfad.

### Visualization

/assets/goal-visualizations/mathematik/0408ac7f-0530-5de5-b248-cf581c9b5a17/0408ac7f-0530-5de5-b248-cf581c9b5a17.png

- original digest: `sha256:a522c90588fefc0b8a112963a693a0531bf4cb9116d2128a69c79e34807b4c53`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Rationale Zahlen addieren und subtrahieren — `4eeab7d5-eeb3-579b-845e-1c52ffe9e89f` (outside this book)
- Rationale Zahlen multiplizieren und dividieren — `ee48e811-4c9c-5080-9836-8403fc9f0810` (outside this book)
- Binomialkoeffizienten kombinatorisch deuten und in einfachen Fällen berechnen — `d81bc960-4eff-5c87-90b8-fec8e1cb8b3a` (outside this book)
- Laplace-Experimente auswerten — `5ab17678-bba7-4e6b-9aff-5a909e24d40e` (outside this book)

### Direct reverse prerequisites outside this book

- Von Trefferfolgen zur Binomialformel — `6d6607ed-c857-5563-bdaf-09d9e298b0fe` (outside this book)
- Laplace-Wahrscheinlichkeiten ohne Zurücklegen (hypergeometrisch) — `1462c189-8679-5f32-bf58-6e81e99e4635` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 4: Zufallsgrößen und Verteilungen als Modellrahmen einordnen

- Full learning-goal ID: `da95ab35-bac2-54f2-b38f-8b612cde8b54`
- Goal fingerprint: `sha256:c93efe6cabdfd58ec4aa7c5843093d8031703165d934b3af660e6ee6a9cc95a9`
- Page fingerprint: `sha256:5144fdd236bba3fb26d60015988ed1c36e3104aa22f960800a0ec44fc7304a80`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann zu einfachen stochastischen Situationen eine passende Zufallsgröße und die zugehörige diskrete Wahrscheinlichkeitsverteilung als Modellrahmen beschreiben.

Eine Verteilung gibt für jeden möglichen Wert $x$ seine Wahrscheinlichkeit $P(X=x)$ an. Dazu addierst du die Wahrscheinlichkeiten aller Ergebnisse, die zu diesem Wert führen. Über alle Werte zusammen ergibt sich $1$.

### Visualization

/assets/goal-visualizations/mathematik/da95ab35-bac2-54f2-b38f-8b612cde8b54/da95ab35-bac2-54f2-b38f-8b612cde8b54.jpg

- original digest: `sha256:f5638d813ec26438de6e1a624bd5f9130a86fffea50be554bc35dcfee1ffbf45`
- QA status: `approved`
- approved for public publication: `true`

### Direct prerequisites

- Zufallsgrößen als Zuordnungen einführen und beschreiben — `d711bc18-c27c-4739-8289-edac53dc8ba3` (page 1)

### Direct reverse prerequisites

- Zufallsgrößen beschreiben und Wahrscheinlichkeitsverteilungen in Tabellen und Diagrammen nutzen — `5927ca6a-91d5-4541-84e9-833bbb2cd7df` (page 6)

### Prerequisites outside this book

- Rationale Zahlen addieren und subtrahieren — `4eeab7d5-eeb3-579b-845e-1c52ffe9e89f` (outside this book)
- Laplace-Experimente auswerten — `5ab17678-bba7-4e6b-9aff-5a909e24d40e` (outside this book)

### Direct reverse prerequisites outside this book

- Histogramme erstellen und lesen — `9dfd0e4a-d7ea-5ce2-906e-678f0cf978b0` (outside this book)
- Normalverteilungsdichte über μ, σ und Grapheneigenschaften beschreiben (LK) — `7d9c565c-8df1-40ca-b3c6-2d4ec51e9140` (outside this book)
- Dichtefunktion der Normalverteilung angeben und deuten (LK) — `fd13605e-21d9-523f-bcf4-6824b6cc09e5` (outside this book)
- Diskrete und stetige Zufallsgrößen unterscheiden (LK) — `55d0474b-b82c-59b6-a62a-b6a0a34d9c4b` (outside this book)
- Annähernd normalverteilte Zufallsgrößen in Situationen erkennen — `b431148b-526c-4bde-b04b-48d23101d0d3` (outside this book)
- Statistische Erhebungen exemplarisch planen und dokumentieren — `18293a33-a5ff-4a0f-9b6a-085f171cbffe` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 5: Die Formel für Binomialwahrscheinlichkeiten an einem Beispiel begründen

- Full learning-goal ID: `9b6f4d7d-a804-5666-b7ea-85bb3c73da4a`
- Goal fingerprint: `sha256:5cfcdf03f655981a0fce935ad590a9e5a6b249a965392861857af7cf4dfff8d1`
- Page fingerprint: `sha256:3a13b29bda1e4c334b4871c267ffd24b5de48db6970b254032a61394903a5c2c`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann an einem passenden Bernoulli-Ketten-Beispiel begründen, warum die Binomialformel für genau k Treffer die Anzahl möglicher Trefferpositionen mit der Wahrscheinlichkeit einer festen Treffer-Niete-Folge multipliziert.

Die Zufallsgröße $X$ ordnet jeder Folge einer Bernoulli-Kette ihre Trefferzahl zu. Bei drei Versuchen liefern TNN, NTN und NNT jeweils $X=1$ (T für Treffer, N für Niete). Wegen der Unabhängigkeit multiplizierst du die Einzelwahrscheinlichkeiten. Wiederholte Faktoren schreibst du als Potenz. Bei $p=1/3$ liefern die beiden Nieten den Faktor $(2/3)^2=(2/3)\cdot(2/3)=4/9$. Bei lauter Treffern gibt es keinen Nietenfaktor. Das leere Produkt ist $1$, also $a^0=1$ für $a>0$.

Bei fünf Würfen mit genau zwei Nieten kannst du die beiden Nietenplätze zählen. Steht die erste Niete an Platz 1, bleiben für die zweite vier Plätze. Steht sie an Platz 2, bleiben drei. Insgesamt sind es $4+3+2+1=10$ Möglichkeiten. Jede Wahl legt zugleich die drei Trefferplätze fest.

Für $p=0$ ist $X=0$ sicher, für $p=1$ ist $X=n$ sicher. Betrachte nun $0<p<1$. Die $k$ Trefferplätze unter $n$ Plätzen kannst du auf $\binom{n}{k}$ Arten wählen, gesprochen „$n$ über $k$“. Jede Folge hat die Wahrscheinlichkeit $p^k(1-p)^{n-k}$. Die Folgen schließen einander aus, also addierst du ihre Wahrscheinlichkeiten. So entsteht die Binomialverteilung $P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}$ für $k=0,\ldots,n$.

### Visualization

/assets/goal-visualizations/mathematik/9b6f4d7d-a804-5666-b7ea-85bb3c73da4a/9b6f4d7d-a804-5666-b7ea-85bb3c73da4a.png

- original digest: `sha256:cfc3330cbdeee3ec592a19662174cb7f4f80af70cb3c857c185baf2a5015ada0`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Bernoulli-Experimente und -Ketten identifizieren und parametrisieren — `e495fa38-b198-5280-a405-9e41cafd6d17` (page 2)

### Direct reverse prerequisites

- Wahrscheinlichkeiten in Bernoulli-Ketten berechnen — `837b015a-c2a2-5f31-831c-ae16ee2ee6ce` (page 7)
- Binomialwahrscheinlichkeiten bestimmen und deuten — `aa00edfa-cf8d-500e-994f-7e33a5ebd045` (page 8)

### Prerequisites outside this book

- Rationale Zahlen addieren und subtrahieren — `4eeab7d5-eeb3-579b-845e-1c52ffe9e89f` (outside this book)
- Rationale Zahlen multiplizieren und dividieren — `ee48e811-4c9c-5080-9836-8403fc9f0810` (outside this book)

### Direct reverse prerequisites outside this book

- None

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 6: Zufallsgrößen beschreiben und Wahrscheinlichkeitsverteilungen in Tabellen und Diagrammen nutzen

- Full learning-goal ID: `5927ca6a-91d5-4541-84e9-833bbb2cd7df`
- Goal fingerprint: `sha256:6a6587a2c8ee843093028047cb61ec4c2269883d4547f9f803806b5dadd9acda`
- Page fingerprint: `sha256:36b75324caf00c64696e20e15204b425aadce559a52fcf796134335b170c74f5`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann Zufallsgrößen als Zuordnungen von Ergebnissen beschreiben und diskrete Wahrscheinlichkeitsverteilungen in Tabellen oder Diagrammen zur Beschreibung stochastischer Situationen nutzen.

Ein faires Glücksrad hat vier gleich große Felder mit den Zahlen $1,1,1,4$. Die Zufallsgröße $X$ gibt die gedrehte Zahl an. Beschrifte die beiden Spalten deiner Tabelle mit „Zahl $x$“ und „Wahrscheinlichkeit $P(X=x)$“. Jeder Wert bekommt eine Zeile. Neben $1$ steht $3/4$, neben $4$ steht $1/4$. Im Säulendiagramm wird die Wahrscheinlichkeit zur Höhe der Säule über $x$. Sie fasst alle Felder zusammen, die denselben Wert ergeben.

### Visualization

/assets/goal-visualizations/mathematik/5927ca6a-91d5-4541-84e9-833bbb2cd7df/5927ca6a-91d5-4541-84e9-833bbb2cd7df.png

- original digest: `sha256:02a7f831b6a9211a1ddb964d624e63ed36feeef48786b28014a67144e7bc6c8c`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Zufallsgrößen und Verteilungen als Modellrahmen einordnen — `da95ab35-bac2-54f2-b38f-8b612cde8b54` (page 4)

### Direct reverse prerequisites

- Erwartungswert, Varianz und Standardabweichung einfacher diskreter Zufallsgrößen bestimmen — `6053aeda-84f7-4c2c-98d7-1753a7e26dcc` (page 9)

### Prerequisites outside this book

- None

### Direct reverse prerequisites outside this book

- Vom Zufallsergebnis zur Gewinnverteilung — `07d5feae-1136-5746-870e-425226ae87f6` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 7: Wahrscheinlichkeiten in Bernoulli-Ketten berechnen

- Full learning-goal ID: `837b015a-c2a2-5f31-831c-ae16ee2ee6ce`
- Goal fingerprint: `sha256:c1246543dc5c3ce88e42cea2c52d5e3eaaf51fa72c6fedbfa121e1f11f3a9f49`
- Page fingerprint: `sha256:37a58dc6d0ac5dc42fe0da22f91609c4ce969f249022bc78be9e56796ec775e1`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann Bernoulli-Ketten in Sachzusammenhängen modellieren, mit der Binomialformel Wahrscheinlichkeiten berechnen und die Grenzen solcher Modelle reflektieren.

### Visualization

/assets/goal-visualizations/mathematik/837b015a-c2a2-5f31-831c-ae16ee2ee6ce/837b015a-c2a2-5f31-831c-ae16ee2ee6ce.png

- original digest: `sha256:428c98c539b4ad5193280223532b23ec314dcd67b3a2189776f0d356ffb2570a`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Die Formel für Binomialwahrscheinlichkeiten an einem Beispiel begründen — `9b6f4d7d-a804-5666-b7ea-85bb3c73da4a` (page 5)

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Binomialkoeffizienten kombinatorisch deuten und in einfachen Fällen berechnen — `d81bc960-4eff-5c87-90b8-fec8e1cb8b3a` (outside this book)

### Direct reverse prerequisites outside this book

- Von Trefferfolgen zur Binomialformel — `6d6607ed-c857-5563-bdaf-09d9e298b0fe` (outside this book)
- Verteilungen in Kontexten nutzen — `9cf020ee-4f6b-554e-97d6-eca3e2aabe99` (outside this book)
- Entscheidungsregeln und Verwerfungsbereiche bestimmen — `677be619-5f0a-59bf-9730-0071c7d3f150` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 8: Binomialwahrscheinlichkeiten bestimmen und deuten

- Full learning-goal ID: `aa00edfa-cf8d-500e-994f-7e33a5ebd045`
- Goal fingerprint: `sha256:7d9afdebc80998660d68883e1566048dbf645d5c1a43c8e4e1f7250a5a62fdff`
- Page fingerprint: `sha256:971b035d368a1788bf032e5887f727b9e60ced9d6bcfc7a84e7a7542303a8d4d`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann für eine binomialverteilte Zufallsgröße Punkt-, Intervall- und kumulierte Wahrscheinlichkeiten mit Summenschreibweise oder digitalen Werkzeugen bestimmen und die Ergebnisse im Kontext deuten.

Jede Folge hat genau eine Trefferzahl. Für einen Bereich addierst du daher die Wahrscheinlichkeiten der einzelnen Trefferzahlen. Beim Summenzeichen $\sum$ setzt du für $j$ alle ganzen Zahlen von der unteren bis zur oberen Grenze ein. Beide zählen mit. Zum Beispiel gilt $P(5\le X\le7)=\sum_{j=5}^{7}P(X=j)=P(X=5)+P(X=6)+P(X=7)$. Die kumulierte Wahrscheinlichkeit $F(k)=P(X\le k)$ umfasst alle Trefferzahlen von $0$ bis $k$. Das Gegenereignis zu „mindestens $k$ Treffer“ lautet „höchstens $k-1$ Treffer“. Deshalb gilt $P(X\ge k)=1-F(k-1)$.

### Visualization

/assets/goal-visualizations/mathematik/aa00edfa-cf8d-500e-994f-7e33a5ebd045/aa00edfa-cf8d-500e-994f-7e33a5ebd045.png

- original digest: `sha256:58cd2f73b87e66856188dc09c03562dbd8cb6186174e3745014e6162f6dfb837`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Die Formel für Binomialwahrscheinlichkeiten an einem Beispiel begründen — `9b6f4d7d-a804-5666-b7ea-85bb3c73da4a` (page 5)

### Direct reverse prerequisites

- Inverse Fragestellungen zu Binomialverteilungen lösen — `9de07e13-6a5f-5b49-a6d4-0decefb95784` (page 12)
- Wahrscheinlichkeiten anhand von Termen vergleichen — `d8305a49-6d45-52aa-ab88-9163c3b9f198` (page 11)
- Zufallsexperimente und Ereignisse aus Termen formulieren — `21fa0c22-976e-59b3-a871-899f0c0177f3` (page 10)

### Prerequisites outside this book

- Binomialkoeffizienten kombinatorisch deuten und in einfachen Fällen berechnen — `d81bc960-4eff-5c87-90b8-fec8e1cb8b3a` (outside this book)

### Direct reverse prerequisites outside this book

- None

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 9: Erwartungswert, Varianz und Standardabweichung einfacher diskreter Zufallsgrößen bestimmen

- Full learning-goal ID: `6053aeda-84f7-4c2c-98d7-1753a7e26dcc`
- Goal fingerprint: `sha256:661934a7e5c8c5adc4ee5ae5faa6cc2e58fdc5369f900bfbc0888467d8ebd168`
- Page fingerprint: `sha256:e8628d08d1e02d5497db6481f2568286540d3d0fdf5b1f9da6c8326f2f2b362b`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann für einfache diskrete Zufallsgrößen Erwartungswert, Varianz und Standardabweichung bestimmen, diese im Kontext deuten und damit einfache Glücksspiele untersuchen.

Du ziehst eines von fünf gleich wahrscheinlichen Losen mit den Punktzahlen $1,1,1,6,6$. Fasst du gleiche Werte beim Mitteln zusammen, werden ihre Wahrscheinlichkeiten zu Gewichten. So erhältst du den Erwartungswert $\mu=E(X)=\frac{3}{5}\cdot1+\frac{2}{5}\cdot6=3$ Punkte. Er beschreibt den Durchschnitt auf lange Sicht. Für die Varianz mittelst du die quadrierten Abstände von $\mu$ mit denselben Gewichten. Hier gilt $\operatorname{Var}(X)=\frac{3}{5}(1-3)^2+\frac{2}{5}(6-3)^2=6$ Punkte². Die Standardabweichung $\sigma=\sqrt{\operatorname{Var}(X)}=\sqrt{6}$ Punkte misst die Streuung wieder in der ursprünglichen Einheit.

### Visualization

/assets/goal-visualizations/mathematik/6053aeda-84f7-4c2c-98d7-1753a7e26dcc/6053aeda-84f7-4c2c-98d7-1753a7e26dcc.png

- original digest: `sha256:0d637515d5e66809f489094047a9e522ed24d5f49175196b6674fb87bd640320`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Zufallsgrößen beschreiben und Wahrscheinlichkeitsverteilungen in Tabellen und Diagrammen nutzen — `5927ca6a-91d5-4541-84e9-833bbb2cd7df` (page 6)

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Quadratwurzeln definieren und schätzen — `f8704a7b-e93d-4e32-b0f9-1b171545fe28` (outside this book)

### Direct reverse prerequisites outside this book

- Verteilungen in Kontexten nutzen — `9cf020ee-4f6b-554e-97d6-eca3e2aabe99` (outside this book)
- Erwartungswert und Streuung beim Spielen — `bbe403a0-b24c-5ce8-9f55-0559b0ff6dbb` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 10: Zufallsexperimente und Ereignisse aus Termen formulieren

- Full learning-goal ID: `21fa0c22-976e-59b3-a871-899f0c0177f3`
- Goal fingerprint: `sha256:96728976a9ae256984d654ca8f65faafa1a3e6278faa1d6156199ec0c076aa00`
- Page fingerprint: `sha256:942d38b89fbd2c5d5a00f023a642592dc0b983f793885a11ffa66d9109a622c6`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann zu gegebenen Wahrscheinlichkeitstermen passende Zufallsexperimente und Ereignisse formulieren und die Termbestandteile fachlich zuordnen.

### Visualization

/assets/goal-visualizations/mathematik/21fa0c22-976e-59b3-a871-899f0c0177f3/21fa0c22-976e-59b3-a871-899f0c0177f3.png

- original digest: `sha256:345954480f78d53665c8effba6d22e8019ae4aebc745960f01f111e86cc4c976`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Binomialwahrscheinlichkeiten bestimmen und deuten — `aa00edfa-cf8d-500e-994f-7e33a5ebd045` (page 8)

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- None

### Direct reverse prerequisites outside this book

- Trefferbereiche und ihre Wahrscheinlichkeiten — `f214edb5-a033-5276-86be-0366e7eee284` (outside this book)
- Problemlösestrategien und Argumente entwickeln — `f77b9b40-6afc-5d9e-821e-79903bbbcb94` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 11: Wahrscheinlichkeiten anhand von Termen vergleichen

- Full learning-goal ID: `d8305a49-6d45-52aa-ab88-9163c3b9f198`
- Goal fingerprint: `sha256:1b83694777d6d14a62579c820cffb44096e9b0d9a7778e9b35c5f88e4e8fec69`
- Page fingerprint: `sha256:41de64098ea0ea85987aa1a1bb384f6eafaf5ceefd656f02fa629ecb726a012f`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann vorgegebene oder selbst bestimmte Wahrscheinlichkeitsterme vergleichen, ihre Bedeutung im Zufallskontext erläutern und die größere Wahrscheinlichkeit begründen.

Bei drei unabhängigen Würfen einer fairen Münze zählt Kopf als Treffer und Zahl als Niete. Vertausche in einer Folge jeden Treffer mit einer Niete und umgekehrt. Aus Kopf–Zahl–Kopf wird Zahl–Kopf–Zahl. Bei $p=1/2$ sind beide Folgen gleich wahrscheinlich. Ein zweiter Tausch führt zurück. So hat jede Folge mit zwei Treffern genau einen Partner mit einem Treffer und umgekehrt. Deshalb sind beide Trefferzahlen gleich wahrscheinlich.

### Visualization

/assets/goal-visualizations/mathematik/d8305a49-6d45-52aa-ab88-9163c3b9f198/d8305a49-6d45-52aa-ab88-9163c3b9f198.jpg

- original digest: `sha256:bda6f0854b2bcf9d5efb156e7da47d0b97998d0cf67e7af91c9ebf0f67e41059`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Binomialwahrscheinlichkeiten bestimmen und deuten — `aa00edfa-cf8d-500e-994f-7e33a5ebd045` (page 8)

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- None

### Direct reverse prerequisites outside this book

- Trefferbereiche und ihre Wahrscheinlichkeiten — `f214edb5-a033-5276-86be-0366e7eee284` (outside this book)
- Problemlösestrategien und Argumente entwickeln — `f77b9b40-6afc-5d9e-821e-79903bbbcb94` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 12: Inverse Fragestellungen zu Binomialverteilungen lösen

- Full learning-goal ID: `9de07e13-6a5f-5b49-a6d4-0decefb95784`
- Goal fingerprint: `sha256:5f1ae39a494a69f64961b3b803c8bc5ecfb43d331c20ff7b032b9b101d63ab90`
- Page fingerprint: `sha256:bdc7048547aece169bd06e4cab165d9eed8ce8a8f6907872f26a963ca8dabe52`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann für eine vorgegebene Mindestwahrscheinlichkeit von „mindestens $k$ Treffer“ oder „höchstens $k$ Treffer“ auf einer Skala mit festen Schritten den kleinsten oder größten zulässigen Wert von $n$, $p$ oder $k$ bestimmen und die Grenze im Kontext begründen.

Wie ändert sich $P(X\ge k)$, wenn du nur eine Größe änderst? Ein zusätzlicher Versuch kann die Trefferzahl nur erhöhen oder gleich lassen. Ein größeres $p$ wirkt ebenso. Stell dir vor, du vergrößerst das Trefferfeld auf einem Glücksrad und vergleichst dieselben Zeigerstellungen. Kein bisheriger Treffer geht verloren. Damit kann die Wahrscheinlichkeit bei größerem $n$ oder $p$ nicht sinken. Erhöhst du $k$, wird die Bedingung strenger und die Wahrscheinlichkeit kann nicht steigen. Bei $P(X\le k)$ ist es umgekehrt. Erhöhst du $k$ um eins, kommt die Trefferzahl $k+1$ hinzu. Die Wahrscheinlichkeit kann also nicht sinken. Diese feste Richtung heißt Monotonie. Auf einer Skala mit festen Schritten suchst du zwei benachbarte zulässige Werte. Der eine erfüllt die Forderung, der andere verfehlt sie. So belegst du die Grenze.

Prüfe zuerst die Richtung der Änderung. Bei genau einem Treffer in zwei Versuchen ist die Wahrscheinlichkeit $2p(1-p)$. Für $p=1/4$ und $p=3/4$ beträgt sie jeweils $3/8$, dazwischen bei $p=1/2$ sogar $1/2$. Hier reicht der Vergleich mit einem Nachbarwert allein nicht aus.

### Visualization

/assets/goal-visualizations/mathematik/9de07e13-6a5f-5b49-a6d4-0decefb95784/9de07e13-6a5f-5b49-a6d4-0decefb95784.png

- original digest: `sha256:14fd9e3a28fa9a6b38b6b636e1a1e18a04eacba0104025b81a4e684f8e91e640`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- Binomialwahrscheinlichkeiten bestimmen und deuten — `aa00edfa-cf8d-500e-994f-7e33a5ebd045` (page 8)

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- None

### Direct reverse prerequisites outside this book

- D1 (Stochastik – "Viren-Screening & Testgüte", 20 BE) (LK) — `6eb917e6-a204-5150-833f-a4455c8a05b0` (outside this book)
- D1 (Stochastik – "Viren-Screening", 15 BE) — `c2f6b981-f832-52ab-aa20-5e816eb33e64` (outside this book)
- Die nötige Zahl von Versuchen bestimmen — `f0beccdb-8b8c-5459-b9b8-8f796ef7f7f2` (outside this book)
- Entscheidungsregeln und Verwerfungsbereiche bestimmen — `677be619-5f0a-59bf-9730-0071c7d3f150` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
