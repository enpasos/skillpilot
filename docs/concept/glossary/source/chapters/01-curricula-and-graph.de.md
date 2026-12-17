## Curricula, Skill-Graphen und Herkunft {#sec:curricula-and-provenance}

### Curriculum / Lehrplan {unnumbered=true}

*EN: Curriculum* — siehe [Whitepaper](repo:docs/whitepaper/whitepaper.en.md)

Das externe, durch Bildungsbehörden oder Akkreditierung festgelegte Regelwerk, an das SkillPilot andockt: ein staatlicher Lehrplan, ein Modulhandbuch oder ein Standard wie der GER/CEFR. Das Curriculum bleibt die **normative Quelle**; SkillPilot erfindet keine Standards, sondern macht bestehende operational nutzbar.

Nicht identisch mit dem daraus abgeleiteten Skill-Graphen. Im Qualitäts-Dashboard bezeichnet „Curriculum“ enger gefasst eine einzelne kanonische Skill-Landschaftsdatei.

### Skill-Graph {unnumbered=true}

*EN: Skill graph* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Ein maschinenlesbares, versioniertes Modell eines Curriculums. `contains` beschreibt, welche Inhalte zusammengehören. `requires` verbindet ein Ziel mit dem dafür nötigen Vorwissen. `after` ordnet Geschwistereinheiten. Aus dem Graphen und dem Lernstand ermittelt SkillPilot, welche Ziele im aktuellen Fokus erreichbar sind.

### Skill-Landschaft {unnumbered=true}

*EN: Skill landscape* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Eine abgegrenzte, veröffentlichte Instanz eines Skill-Graphen: eine nach Fach und Schulform bestimmte Einheit mit stabiler `landscapeId`, betreut von Curriculum Champions, bewertet mit einem Reifegrad und ausgeliefert als Release-Paket. Eine Skill-Landschaft kann in mehrere Sprachdateien mit derselben ID serialisiert sein.

*Skill-Graph* bezeichnet das formale Modell, *Skill-Landschaft* die **konkrete** fachliche Instanz.

### Kanonische Landschaft {unnumbered=true}

*EN: Canonical landscape* — siehe [Canonical Gymnasium Rollout Policy](repo:docs/concept/skill-graph/canonical-gymnasium-rollout.md)

Für jedes Fach einer Schulform pflegt SkillPilot einen gemeinsamen Katalog. Er soll die Inhalte aller Länder vereinen, und jedes Land wählt daraus aus. Die Länder können dasselbe Lernziel in verschiedenen Jahrgängen oder Kursen führen. Die Gültigkeitsangaben (`applicability`) und die Kompositionssichten bilden diese Unterschiede ab. Die Ziel-ID bleibt gleich.

### Wurzelcurriculum und Curriculum-Manifest {unnumbered=true}

*EN: Root curriculum and curriculum manifest* — siehe [Levels of Personalization](repo:docs/concept/levels-of-personalization.md)

Ein Wurzelcurriculum ist eine Skill-Landschaft, die in der Oberfläche direkt auswählbar und für die Champion-Registrierung zugelassen ist. Die Menge der Wurzelcurricula wird explizit in [curricula/curriculum_manifest.json](repo:curricula/curriculum_manifest.json) deklariert; die CI schlägt fehl, wenn Manifest und berechnete Wurzelmenge voneinander abweichen.

### Quellen-Snapshot {unnumbered=true}

*EN: Source snapshot* — siehe [Curriculum-Qualität](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

Ein im Repository gespeicherter, maschinell auswertbarer Auszug eines offiziellen Curriculum-Dokuments samt offiziellem HTTP(S)-Verweis auf das Original. Abdeckungsnachweise werden ausschließlich gegen die im Repository vorliegenden Snapshots geprüft.

### Originalziel und Source-Registry {unnumbered=true}

*EN: Source goal and source registry* — siehe [Curriculum-Qualität](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

Ein Originalziel (*Source-Ziel*) ist eine Kompetenzformulierung aus dem ursprünglichen Lehrplan. Die Source-Registry verzeichnet die Originalziele und bildet deren **atomare Quellenhülle** auf kanonische Lernziele ab. Die Abdeckung wird in beide Richtungen geprüft: Jedes sichtbare atomare Lernziel benötigt einen Quellennachweis, und jedes registrierte Originalziel muss vollständig in die Sicht abgebildet werden.

### `sourceRef` vs. `resourceLinks` {unnumbered=true}

*EN: `sourceRef` vs `resourceLinks`* — siehe [Source And Resource Links](repo:docs/concept/skill-graph/source-and-resource-links.md)

`sourceRef`, Zuordnungen und Herkunftsdaten beantworten die Frage „Warum existiert dieses Lernziel?“. Offizielle Lehrplanreferenzen sind Nachweise, kein optionales Lernmaterial.

Der [Architekturrahmen für die Contentanbindung](repo:docs/concept/skill-graph/content-integration.md) legt optionale externe Lernmaterialien in separate Pakete aus, die Lernziel-IDs referenzieren; Lernende wählen Pakete unabhängig vom Curriculum. `resourceLinks` bleibt das Kompatibilitätsfeld für Bestandsressourcen und die gesondert geprüften SkillPilot-eigenen Zielvisualisierungen. Direkte externe Material-Links in kanonischen Zielen gelten als Migrationsschuld, nicht als Zielmodell.

Lernmaterial darf niemals als Herkunftsnachweis getarnt werden, und Provenienz ist kein Studienlink.

### Runtime-Paket und Ontologie-Paket {unnumbered=true}

*EN: Runtime package and ontology package* — siehe [Dual Curriculum Package Releases](repo:docs/concept/skill-graph/dual-curriculum-package-releases.md)

Die zwei äquivalenten Release-Artefakte einer Curriculum-Veröffentlichung: ein JSON-Runtime-Paket für die Anwendung und ein FWU-kompatibles Ontologie-Paket für den semantischen Datenaustausch. Beide entstehen aus derselben geprüften Release-Einheit.

---

## Im Inneren des Skill-Graphen {#sec:inside-skill-graph}

### Lernziel {unnumbered=true}

*EN: Goal* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Ein Knoten des Skill-Graphen: eine erlernbare, überprüfbare Kompetenz, in der Regel formuliert als „Die lernende Person kann …“. Jedes Lernziel besitzt eine stabile UUID `id`, einen `title` und ein strikt positives Gewicht `weight`.

Ein Jahrgang, Halbjahr, Modul, Kurstyp oder eine Phase ist **kein** Lernziel.

### Atomares Lernziel {unnumbered=true}

*EN: Atomic goal* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Ein Lernziel ohne `contains`-Kinder. Atomare Ziele bilden die überprüfbaren Grundeinheiten: Auf ihnen wird Mastery gespeichert, über ihnen wird die Frontier berechnet, und im Zielzustand verlaufen alle fachlichen `requires`-Kanten zwischen atomaren Zielen.

Die Eigenschaft ergibt sich aus der Graphstruktur, nicht aus freier Etikettierung; gespeicherte Klassifikationsmetadaten müssen mit der Struktur übereinstimmen.

### Cluster-Ziel {unnumbered=true}

*EN: Cluster goal* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Ein Lernziel mit mindestens einem `contains`-Kind. Cluster dienen der Navigation, Filterung und aggregierten Fortschrittsanzeige. Ihre Erfüllung leitet sich aus ihren atomaren Nachfahren ab und wird niemals direkt als eigenes Lernergebnis gespeichert.

### Atomare Basis {unnumbered=true}

*EN: Atomic basis* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Geschrieben $\mathrm{Atoms}(g)$: das Ziel selbst, falls es atomar ist, andernfalls die Menge seiner atomaren `contains`-Nachfahren. Ihre vollständige Beherrschung bezeugt die Erfüllung eines Clusters.

### `contains` {unnumbered=true}

*EN: `contains`* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Die modellierte Hierarchierelation $C$: $(p, c)$ bedeutet, dass Elternknoten $p$ das Kind $c$ **inhaltlich** unmittelbar enthält. Der Pfeil zeigt vom Elternknoten zum Kind. `contains` muss azyklisch sein, erlaubt aber mehrere Elternknoten (Polyhierarchie).

Vorfahren- und Nachfahrenbeziehungen ergeben sich über Pfade aus einer oder mehreren `contains`-Kanten. `contains` ist weder eine Voraussetzung noch eine Programmplatzierung.

### `requires` {unnumbered=true}

*EN: `requires`* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

`g requires p` bedeutet, dass die lernende Person für einen konkreten Schritt an $g$ das Vorwissen $p$ braucht. Der Pfeil zeigt vom Ziel zur Voraussetzung. Wer etwa in Physik die mittlere Geschwindigkeit aus Strecke und Zeit berechnet, muss einen Quotienten bilden können. Die Frontier berücksichtigt diesen Bedarf nach den Regeln des gewählten Modus. Eine Prüfung lässt sich auch direkt versuchen.

Im Zielmodell verbinden die Kanten der kreisfreien Relation $R$ ausschließlich atomare Ziele. Prüfungen stehen am Ende eines Lernwegs. Führt bereits ein anderer Voraussetzungspfad von $g$ zu $p$, entfällt die direkte Kante (G17). Was eine Prüfung tatsächlich nachweist, ergibt sich aus Aufgabe, Lösung und Bewertungsraster.

### Vererbte Voraussetzungen {unnumbered=true}

*EN: Inherited prerequisites* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Zusätzliche Voraussetzungen, die aus den `requires`-Verweisen der `contains`-Vorfahren eines Ziels folgen und nicht bereits direkt am Ziel selbst stehen: $R_{\mathrm{inherited}} = R_{\mathrm{eff}} \setminus R$. Bei mehreren Elternknoten tragen alle Vorfahrenpfade bei. Vererbung entlang `contains` ist begrifflich strikt von mehrstufigen Voraussetzungsketten zu unterscheiden.

### Effektive Voraussetzungen {unnumbered=true}

*EN: Effective prerequisites* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Die abgeleitete Voraussetzungsrelation $R_{\mathrm{eff}} = R \cup R_{\mathrm{inherited}}$ aus eigenen `requires`-Kanten und von `contains`-Vorfahren geerbten Voraussetzungen, auf atomare Basisziele expandiert ($R_{\mathrm{at}}$). Im vollständig atomar modellierten Zielzustand fallen modellierte und effektive Voraussetzungen auf Atomebene zusammen.

### Erreichbarkeit von Voraussetzungen {unnumbered=true}

*EN: Prerequisite reachability* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Ziele, die über eine oder mehrere Kanten der jeweiligen Voraussetzungsrelation verbunden sind, geschrieben $R^+$ bzw. $R_{\mathrm{at}}^+$. Diese transitive Hülle umfasst Einzelkanten wie längere Ketten. Eine Lernfluss-Darstellung kehrt die Pfeilrichtung um und kennzeichnet dies ausdrücklich.

### Gewicht (`weight`) {unnumbered=true}

*EN: Weight* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md) und [AGENTS.md](repo:AGENTS.md)

Ein positives Gewicht bestimmt den Anteil eines Ziels am Fortschritt. Bei der Berechnung für ein Fach oder einen Cluster zählt jedes atomare Ziel einmal, auch wenn mehrere Pfade zu ihm führen.

### Lernziel-ID und `shortKey` {unnumbered=true}

*EN: Goal ID and `shortKey`* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

`id` ist die kanonische UUID eines Lernziels; sie darf Lernenden und Coaches angezeigt werden und ist kein geheimer Zugriffsschlüssel. `shortKey` ist ein optionaler stabiler ASCII-Bezeichner für Exporte, APIs und schichtenübergreifende Referenzen; er ist je logischer Landschaft eindeutig und ersetzt niemals `id`.

### Graphgültigkeit {unnumbered=true}

*EN: Graph validity* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Zur Prüfung gehören eindeutige und auflösbare Ziel-IDs sowie die Zyklenfreiheit von `contains`, `requires` und den effektiven atomaren Voraussetzungen. Für die Voraussetzungskanten gelten zwei Regeln.

- **Lokale Minimalität** schließt direkte Einträge aus, die das Ziel bereits von einem Vorfahren erbt.
- **Transitive Minimalität** schließt eine direkte Kante aus, wenn die Voraussetzung bereits über einen anderen Pfad folgt.

### Motivationsanker {unnumbered=true}

*EN: Motivation anchor* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Ein Orientierungsziel eröffnet einen Kurs oder einen Ordner mit eigener, größerer Frage. Viele Kurse haben heute noch einen Einstieg je Einheit. Es zeigt an einer konkreten Frage, wozu der Inhalt gut ist. Gibt der Coach einen Ausblick auf mehrere Themenbereiche, gehören alle dazu. Was die Person neugierig macht, kann das Gespräch eröffnen und lässt den weiteren Lernweg offen. Die Routenprüfung untersucht, welche Ziele mit diesem Einstieg verbunden sind.

### Terminales Autonomieziel {unnumbered=true}

*EN: Terminal autonomy goal* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Ein atomares Ziel, an dem Lernende selbstständig Probleme lösen – typischerweise eine Prüfungs- oder Übungsaufgabe wie die Einzelaufgaben unter `Übungen Q2`. Es bildet den Abschluss einer didaktischen Route.

### Routenabdeckung {unnumbered=true}

*EN: Route coverage* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Die Eigenschaft, dass jedes routenrelevante atomare Lernziel auf mindestens einem Voraussetzungspfad zwischen einem Motivationsanker und einem terminalen Autonomieziel liegt. Die intendierte Lernrichtung verläuft von Orientierung über Verstehen (und begleitendes Memorieren bei Bedarf) zur selbstständigen Anwendung.

### Planeinheit {unnumbered=true}

*EN: Plan unit* — siehe [Lerneinheiten](repo:docs/concept/skill-graph/learning-units.md) und [Sichtenprojektion](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Eine Planeinheit ordnet den Stoff im gemeinsamen Plan eines Landes und Dauermodells. Beispiele sind ein Jahrgang oder ein Halbjahr wie Q1. Planeinheiten können mehrere Fächer umfassen. Ihre Reihenfolge folgt E1–E4. Die Einordnung allein begründet keine Anerkennung.

### Baustein {unnumbered=true}

*EN: Building block* — siehe [Vom Lernziel zum Kurs](repo:docs/concept/skill-graph/learning-units.md#sec-building-blocks)

Ein Baustein vermittelt eine Idee und beantwortet eine Frage. Er umfasst höchstens acht Lernziele und endet mit einer eigenen Abschlussaufgabe, die genau diese Ziele prüft. Ein Baustein braucht einen anderen, wenn seine Abschlussaufgabe ohne dessen Lernziele nicht lösbar ist. Bausteine enthalten keine weiteren Bausteine.

### Ordner {unnumbered=true}

*EN: Folder* — siehe [Vom Lernziel zum Kurs](repo:docs/concept/skill-graph/learning-units.md#sec-folders)

Ein Ordner fasst Bausteine zusammen, die gemeinsam eine größere Frage beantworten. Er beginnt mit einem Einstieg und endet mit einem verbindenden Baustein. Ein gemeinsames Thema allein ergibt keinen Ordner, sondern ein Merkmal der Bausteine.

### Fachliche Einheit {unnumbered=true}

*EN: Subject unit* — siehe [Lerneinheiten](repo:docs/concept/skill-graph/learning-units.md)

Eine fachliche Einheit bündelt Ziele um eine Frage, die Lernende am Ende selbstständig beantworten können. Einheit ist der gemeinsame Oberbegriff für Baustein, Ordner und Kurs. Im gemeinsamen Fachkatalog behält sie ihren fachlichen Zusammenhang, auch wenn die Länder sie zeitlich unterschiedlich einordnen. Eine Einheit kann eigene Ziele und Untereinheiten haben. Ein eigenes Ziel liegt in keiner ihrer Untereinheiten.

### Lernversprechen {unnumbered=true}

*EN: Learning promise* — siehe [Lerneinheiten](repo:docs/concept/skill-graph/learning-units.md)

Das Lernversprechen (`promise`, `promiseEn`) nennt die neue Idee und was die Lernenden damit selbstständig tun können. Zum Beispiel „Du kannst mit dem Skalarprodukt bestimmen und erklären, wie weit dich ein schräger Weg nach Osten führt.“ Im Entwurf bezeichnet **Kern** die gemeinsame Leistung, **Erweiterung** eine zusätzliche Leistung für einen bestimmten Kurs. Die Kernaufgaben müssen sich mit dem vorgesehenen Vorwissen auch ohne die Erweiterung lösen lassen.

### `after` {unnumbered=true}

*EN: `after`* — siehe [Einheitsordnung](repo:docs/concept/skill-graph/learning-unit-progression.md)

`U after V` heißt, dass im vorgesehenen Lernfluss die Ziele von V vor denen von U kommen. Das gilt zwischen Geschwistereinheiten, auch auf der obersten Ebene. Liegen zwei Einheiten in verschiedenen Modulen, ordnet man die entsprechenden Geschwister unter ihrem nächsten gemeinsamen Vorfahren. `after` lässt die Frontier, den Lernumfang, den Wissenskontext und die Beherrschung unverändert.

### Rückgriff {unnumbered=true}

*EN: Backflow* — siehe [Einheitsordnung](repo:docs/concept/skill-graph/learning-unit-progression.md)

Ein Ziel einer früheren Einheit oder Planeinheit setzt direkt oder transitiv ein Ziel einer späteren voraus. Das verletzt E2/E3 (auch bei Vorbereitung); Darstellung, Lernkarte und Fokus dürfen Rückgriffe niemals ausblenden.

### Vorbereitung {unnumbered=true}

*EN: Preparation* — siehe [Kontext und Sichten](repo:docs/concept/skill-graph/context-and-views.en.md)

Ein Lernziel kann als Vorbereitung nötig sein, auch wenn es in der gewählten Sicht kein reguläres Ziel ist. Im Zielmodell erhält es seinen Lernplatz beim frühesten tatsächlichen Bedarf. Soll ein reguläres Ziel schon vor der amtlich belegten Stelle vorbereitet werden, hält `reviewedPreparation` die begründete Vorverlegung fest. Die Quellenzuordnung bleibt bestehen.

### Zusatzbedarf {unnumbered=true}

*EN: Additional demand* — siehe [Kontext und Sichten](repo:docs/concept/skill-graph/context-and-views.en.md)

Der Zusatzbedarf umfasst alle notwendigen Voraussetzungen außerhalb der gewählten Ausgangsziele, also $L \setminus S$. Braucht ein Physikziel eine einzelne mathematische Fertigkeit, zählen diese Fertigkeit und ihre Voraussetzungen. Die übrigen Ziele der Mathematikeinheit kommen nur hinzu, wenn sie selbst benötigt werden. Bereits erworbene Fähigkeiten bleiben Teil der Lernbasis.

### Geführt in / steht in {unnumbered=true}

*EN: Carried in / placed in* — siehe [Kontext und Sichten](repo:docs/concept/skill-graph/context-and-views.en.md)

*Geführt in* nennt die amtlich belegte Stelle im Lehrplan (`officialSource`). *Steht in* nennt den Lernplatz im Plan. Dasselbe Ziel kann für zwei Schulstufen belegt sein und im gemeinsamen Lernweg einen einzigen Platz haben.

### Standardzuordnung {unnumbered=true}

*EN: Default assignment* — siehe [Kontext und Sichten](repo:docs/concept/skill-graph/context-and-views.en.md)

Ausdrücklich als vorläufig gekennzeichnete didaktische Einordnung (`canonicalDefault`) aus einer kanonischen Marke wie `dimensionTags.phase`, solange ein amtlicher Landesbeleg fehlt. Ersetzt weder Quellenbeleg noch Abdeckungsprüfung und überschreibt keine maßgebliche Sicht.

### Prüfungslücke {unnumbered=true}

*EN: Assessment gap* — siehe [Prüfungsnachweise und Anerkennungsvertrag](repo:docs/concept/skill-graph/assessment-gated-completion.md)

Für eines der eigenen Inhaltsziele einer Einheit fehlt der im Prüfungsvertrag verlangte Nachweis. Das kann etwa passieren, wenn die Lernenden die Prüfung auch ohne Anwendung dieser Kompetenz bestehen können. Die Korrektur erfordert eine geeignete Aufgabe mit Lösung, Bewertungsraster und unabhängigem fachlichem Review (R1 und R2).
