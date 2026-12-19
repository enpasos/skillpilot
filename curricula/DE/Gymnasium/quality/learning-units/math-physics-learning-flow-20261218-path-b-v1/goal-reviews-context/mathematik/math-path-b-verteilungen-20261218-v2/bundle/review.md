# AI review input: Mathematik · Vom Losgewinn zur Zahl der Versuche

- Book ID: `math-path-b-verteilungen-20261218-v2-book`
- Book edition: `curricular-atomic-v1`
- Publication mode: `review`
- BookModel digest: `sha256:736abcf1ae0963a20853a998ab3baa09ea2dd70c743f8738f45461fdab5fc5b5`
- Selected goals: 6

The PDF and this Markdown are parallel review surfaces. The normalized JSON is authoritative for exact IDs, relationships, fingerprints, and evidence-profile fields.

## Page 1: Zufallsgrößen beschreiben und Wahrscheinlichkeitsverteilungen in Tabellen und Diagrammen nutzen

- Full learning-goal ID: `5927ca6a-91d5-4541-84e9-833bbb2cd7df`
- Goal fingerprint: `sha256:6a6587a2c8ee843093028047cb61ec4c2269883d4547f9f803806b5dadd9acda`
- Page fingerprint: `sha256:2b6d605e531b59bf61911812a2a4defd7aeaded7a3da80d11d6a897baaf945b2`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann Zufallsgrößen als Zuordnungen von Ergebnissen beschreiben und diskrete Wahrscheinlichkeitsverteilungen in Tabellen oder Diagrammen zur Beschreibung stochastischer Situationen nutzen.

Ein faires Glücksrad hat vier gleich große Felder mit den Zahlen $1,1,1,4$. Die Zufallsgröße $X$ gibt die gedrehte Zahl an. Beschrifte die beiden Spalten deiner Tabelle mit „Zahl $x$“ und „Wahrscheinlichkeit $P(X=x)$“. Jeder Wert bekommt eine Zeile. Neben $1$ steht $3/4$, neben $4$ steht $1/4$. Im Säulendiagramm wird die Wahrscheinlichkeit zur Höhe der Säule über $x$. Sie fasst alle Felder zusammen, die denselben Wert ergeben.

### Visualization

/assets/goal-visualizations/mathematik/5927ca6a-91d5-4541-84e9-833bbb2cd7df/5927ca6a-91d5-4541-84e9-833bbb2cd7df.png

- original digest: `sha256:3f8d0d1048e9bb331900342e13df8e0e1dd1ef8111b3c5e39f7cd22a1439ac45`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Zufallsgrößen und Verteilungen als Modellrahmen einordnen — `da95ab35-bac2-54f2-b38f-8b612cde8b54` (outside this book)

### Direct reverse prerequisites outside this book

- Vom Zufallsergebnis zur Gewinnverteilung — `07d5feae-1136-5746-870e-425226ae87f6` (outside this book)
- Erwartungswert, Varianz und Standardabweichung einfacher diskreter Zufallsgrößen bestimmen — `6053aeda-84f7-4c2c-98d7-1753a7e26dcc` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 2: Laplace-Wahrscheinlichkeiten mit Zurücklegen (Binomialmodell)

- Full learning-goal ID: `0408ac7f-0530-5de5-b248-cf581c9b5a17`
- Goal fingerprint: `sha256:f7adc86502a3be0adf5544fe6f7312c419304df91bc5c741e58d391ae8f436ca`
- Page fingerprint: `sha256:c660db2a287168493708361537bdcd20f186a19d9b075e5f7f4968299ffdef56`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann bei Ziehungen mit Zurücklegen die Wahrscheinlichkeit für genau k Treffer mit dem Binomialkoeffizienten berechnen und erklären, wie konstante Trefferwahrscheinlichkeit und mögliche Reihenfolgen das Ergebnis bestimmen.

Bei gleich wahrscheinlichen Losen ist $p$ der Anteil der Trefferlose. Du legst jedes Los zurück und mischst gründlich. Egal, welche Lose du vorher gezogen hast, vor jedem neuen Zug liegen wieder alle Lose mit gleichen Chancen bereit. Die Trefferchance bleibt also gleich. Sind alle Lose Trefferlose, ist $p=1$. Sind alle Lose Nieten, ist $p=0$. Sonst gilt $0<p<1$. Nach der Pfadregel multiplizierst du die Einzelwahrscheinlichkeiten. Eine Potenz kürzt gleiche Faktoren ab, auch bei Brüchen. So ist $(1/3)^2=(1/3)\cdot(1/3)=1/9$. Kommt ein Faktor keinmal vor, bleibt das Produkt unverändert. Dieses leere Produkt ist $1$, also $a^0=1$ für $a>0$.

Für $p=0$ gibt es sicher keinen Treffer, für $p=1$ sind alle $n$ Züge Treffer. Im Folgenden gilt $0<p<1$. Halte nach jedem Zug nur „Treffer“ oder „Niete“ fest. Jedes feste Muster mit $k$ Treffern in $n$ Zügen hat die Wahrscheinlichkeit $p^k(1-p)^{n-k}$. Für die $k$ Trefferplätze gibt es $\binom{n}{k}$ Möglichkeiten. Jede Wahl ergibt ein anderes Muster. Addiere die Wahrscheinlichkeiten aller dieser Muster, um die Wahrscheinlichkeit für genau $k$ Treffer zu erhalten.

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
## Page 3: Wahrscheinlichkeiten in Bernoulli-Ketten berechnen

- Full learning-goal ID: `837b015a-c2a2-5f31-831c-ae16ee2ee6ce`
- Goal fingerprint: `sha256:8e761a1ce44b7f5cc3dc2072302e986fea9db40b08b4a7a76375074d4bab1e62`
- Page fingerprint: `sha256:c6c38400140414b56e0e41a73564b6712372aeaca4f18b3b50ed660c78101e50`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann für eine reale Situation mit der Binomialformel die Wahrscheinlichkeit einer bestimmten Trefferzahl berechnen. Sie begründet, ob die Anzahl der Versuche feststeht, die Versuche unabhängig sind und die Trefferchance gleich bleibt. Sie erklärt, wie weit das Ergebnis unter diesen Annahmen trägt.

### Visualization

/assets/goal-visualizations/mathematik/837b015a-c2a2-5f31-831c-ae16ee2ee6ce/837b015a-c2a2-5f31-831c-ae16ee2ee6ce.png

- original digest: `sha256:1399f35e806ffe2280c5dea48bdbe95af9f7568c7932863b9c4066f060d37b24`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Binomialkoeffizienten kombinatorisch deuten und in einfachen Fällen berechnen — `d81bc960-4eff-5c87-90b8-fec8e1cb8b3a` (outside this book)
- Die Formel für Binomialwahrscheinlichkeiten an einem Beispiel begründen — `9b6f4d7d-a804-5666-b7ea-85bb3c73da4a` (outside this book)

### Direct reverse prerequisites outside this book

- Von Trefferfolgen zur Binomialformel — `6d6607ed-c857-5563-bdaf-09d9e298b0fe` (outside this book)
- Verteilungen in Kontexten nutzen — `9cf020ee-4f6b-554e-97d6-eca3e2aabe99` (outside this book)
- Entscheidungsregeln und Verwerfungsbereiche bestimmen — `677be619-5f0a-59bf-9730-0071c7d3f150` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 4: Zufallsexperimente und Ereignisse aus Termen formulieren

- Full learning-goal ID: `21fa0c22-976e-59b3-a871-899f0c0177f3`
- Goal fingerprint: `sha256:c310c15fedaaf42cbf564a7e5eac45485185fc9fcd8544b1dfda9615ca48980e`
- Page fingerprint: `sha256:6d7b00a1cff7e4c61c52a5ccd1bceb87289f5407ce35e5887d1c78e9ab5e22d0`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann zu einem vorgegebenen Wahrscheinlichkeitsterm ein passendes Zufallsexperiment und ein Ereignis formulieren. Sie erklärt, was die einzelnen Bestandteile des Terms im Versuch bedeuten und wie sie zusammen die Wahrscheinlichkeit des Ereignisses ergeben.

### Visualization

/assets/goal-visualizations/mathematik/21fa0c22-976e-59b3-a871-899f0c0177f3/21fa0c22-976e-59b3-a871-899f0c0177f3.png

- original digest: `sha256:345954480f78d53665c8effba6d22e8019ae4aebc745960f01f111e86cc4c976`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Binomialwahrscheinlichkeiten bestimmen und deuten — `aa00edfa-cf8d-500e-994f-7e33a5ebd045` (outside this book)

### Direct reverse prerequisites outside this book

- Trefferbereiche und ihre Wahrscheinlichkeiten — `f214edb5-a033-5276-86be-0366e7eee284` (outside this book)
- Problemlösestrategien und Argumente entwickeln — `f77b9b40-6afc-5d9e-821e-79903bbbcb94` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 5: Wahrscheinlichkeiten anhand von Termen vergleichen

- Full learning-goal ID: `d8305a49-6d45-52aa-ab88-9163c3b9f198`
- Goal fingerprint: `sha256:1da68ac1274fdacaba692e0acb83130ade24d623a6735b18595c8b8bcbb89b82`
- Page fingerprint: `sha256:540ec6b56ef2c729aad9afe296cb8d0acf9d0349a95c4f047e2cdb1083dbe06c`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann vorgegebene oder selbst aufgestellte Wahrscheinlichkeitsterme vergleichen und im Zufallskontext deuten. Sie begründet, welches Ereignis wahrscheinlicher ist oder warum beide Ereignisse gleich wahrscheinlich sind.

Bei drei unabhängigen Würfen einer fairen Münze zählt Kopf als Treffer und Zahl als Niete. Vertausche in einer Folge jeden Treffer mit einer Niete und umgekehrt. Aus Kopf–Zahl–Kopf wird Zahl–Kopf–Zahl. Bei $p=1/2$ sind beide Folgen gleich wahrscheinlich. Ein zweiter Tausch führt zurück. So hat jede Folge mit zwei Treffern genau einen Partner mit einem Treffer und umgekehrt. Deshalb sind beide Trefferzahlen gleich wahrscheinlich.

### Visualization

/assets/goal-visualizations/mathematik/d8305a49-6d45-52aa-ab88-9163c3b9f198/d8305a49-6d45-52aa-ab88-9163c3b9f198.jpg

- original digest: `sha256:454c842a919cc73b488eea913affea68dca4b6f873178d5bb30f9c4acfbb7ab0`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Binomialwahrscheinlichkeiten bestimmen und deuten — `aa00edfa-cf8d-500e-994f-7e33a5ebd045` (outside this book)

### Direct reverse prerequisites outside this book

- Trefferbereiche und ihre Wahrscheinlichkeiten — `f214edb5-a033-5276-86be-0366e7eee284` (outside this book)
- Problemlösestrategien und Argumente entwickeln — `f77b9b40-6afc-5d9e-821e-79903bbbcb94` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
## Page 6: Inverse Fragestellungen zu Binomialverteilungen lösen

- Full learning-goal ID: `9de07e13-6a5f-5b49-a6d4-0decefb95784`
- Goal fingerprint: `sha256:3da1d3aa12583183fb5e56286e4f5c77d387110192d5db8720a42cd8747de731`
- Page fingerprint: `sha256:0cad8ec97e66f762f2af33e7c6390d94bebfa493969ec0ba024377900e3f4ba9`
- Topic path: Mathematik

### Canonical description

Die lernende Person kann für eine vorgegebene Mindestwahrscheinlichkeit von „mindestens $k$ Treffer“ oder „höchstens $k$ Treffer“ auf einer Skala mit festen Schritten den kleinsten oder größten zulässigen Wert von $n$, $p$ oder $k$ bestimmen und die Grenze im Kontext begründen.

Wie ändert sich $P(X\ge k)$, wenn du nur eine Größe änderst? Ein zusätzlicher Versuch kann die Trefferzahl nur erhöhen oder gleich lassen. Ein größeres $p$ wirkt ebenso. Stell dir vor, du vergrößerst das Trefferfeld auf einem Glücksrad und vergleichst dieselben Zeigerstellungen. Kein bisheriger Treffer geht verloren. Damit kann die Wahrscheinlichkeit bei größerem $n$ oder $p$ nicht sinken. Erhöhst du $k$, wird die Bedingung strenger und die Wahrscheinlichkeit kann nicht steigen. Bei $P(X\le k)$ ist es umgekehrt. Erhöhst du $k$ um eins, kommt die Trefferzahl $k+1$ hinzu. Die Wahrscheinlichkeit kann also nicht sinken. Diese feste Richtung heißt Monotonie. Prüfe, ob dein Wert die Forderung erfüllt. Suchst du den kleinsten passenden Wert, muss der nächstkleinere Skalenwert die Forderung verfehlen. Beim größten passenden Wert prüfst du den nächstgrößeren. Gibt es in dieser Richtung keinen Nachbarn, begründe das mit dem Ende der Skala. Wenn selbst beim günstigsten Skalenwert die Wahrscheinlichkeit zu klein ist, gibt es keine Lösung.

Prüfe zuerst die Richtung der Änderung. Bei genau einem Treffer in zwei Versuchen ist die Wahrscheinlichkeit $2p(1-p)$. Für $p=1/4$ und $p=3/4$ beträgt sie jeweils $3/8$, dazwischen bei $p=1/2$ sogar $1/2$. Hier reicht der Vergleich mit einem Nachbarwert allein nicht aus.

### Visualization

/assets/goal-visualizations/mathematik/9de07e13-6a5f-5b49-a6d4-0decefb95784/9de07e13-6a5f-5b49-a6d4-0decefb95784.png

- original digest: `sha256:14fd9e3a28fa9a6b38b6b636e1a1e18a04eacba0104025b81a4e684f8e91e640`
- QA status: `review_candidate`
- approved for public publication: `false`

### Direct prerequisites

- None

### Direct reverse prerequisites

- None

### Prerequisites outside this book

- Binomialwahrscheinlichkeiten bestimmen und deuten — `aa00edfa-cf8d-500e-994f-7e33a5ebd045` (outside this book)

### Direct reverse prerequisites outside this book

- D1 (Stochastik – "Viren-Screening & Testgüte", 20 BE) (LK) — `6eb917e6-a204-5150-833f-a4455c8a05b0` (outside this book)
- D1 (Stochastik – "Viren-Screening", 15 BE) — `c2f6b981-f832-52ab-aa20-5e816eb33e64` (outside this book)
- Die nötige Zahl von Versuchen bestimmen — `f0beccdb-8b8c-5459-b9b8-8f796ef7f7f2` (outside this book)
- Entscheidungsregeln und Verwerfungsbereiche bestimmen — `677be619-5f0a-59bf-9730-0071c7d3f150` (outside this book)

### Evidence-profile candidate

No evidence-profile record is bound to this page.
