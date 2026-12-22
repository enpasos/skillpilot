# Chemie: Lernwegabschluss nach bestandenem CI-Zwischenstand

> Fortsetzung: Der [aktuelle 454er-Arbeitsstand](chemie-current454-integration-progress-2026-10-18.md)
> dokumentiert die spätere lokale Integration und ihre noch offenen Prüfungen.
> Die folgenden 450er-Messungen bleiben als datierter Verlauf erhalten.

## Aktuelle Fortsetzung nach dem grünen Commit `c9f951f7`

Der [GitHub-Lauf für `c9f951f7`](https://github.com/enpasos/skillpilot/actions/runs/39140420885)
ist erfolgreich abgeschlossen. Auch die inzwischen hinzugekommenen geplanten
Checks sind grün; die aktuelle GitHub-Abfrage zählt 16 erfolgreiche Checks.
Die aktuelle lokale zentrale Messung bestätigt **328/450 streng abgeschlossene
Ziele (72,9 %)**, mit D/P/A/M/V **328/450/450/450/450**. Chemie bleibt M6;
122 Ziele sind noch nicht streng abgeschlossen. Die aktuelle Fortsetzung ist
noch nicht Teil dieses grünen Commits. Mathematik, Physik und Biologie bleiben
mit 807/807, 478/478 und 397/397 vollständig M7.

Der Ursachenabgleich mit den unveränderten nativen Prüffunktionen lokalisiert
**30 aktuelle Kontextfehler in 13 Beschreibungsindizes**. Alle betreffen
`requires`, einer zusätzlich die auf Rheinland-Pfalz begrenzte Geltung.
Weitere 160 einzeln gültige Ziele werden durch die Integrität ihrer zugehörigen
Nachweisketten blockiert. Diese Kettenanforderung bleibt unverändert.
Die Mengen sind keine 190 neuen fachlichen Erstprüfungen.

Die vorhandenen 279 vorbereiteten Reviewinputs wurden gegen dasselbe aktuelle,
regulär begrenzte Buchlayout verglichen: **278 Zielinputs sind vollständig
gleich**, einer hat einen geänderten Kontext. Die frühere pauschale
Neubearbeitung aller 279 wäre daher unnötig. Die bestehenden gültigen Urteile
und alle historischen Artefakte bleiben erhalten.

Zwei regulär vorbereitete aktuelle Gruppen mit **20 und 8 Zielen** haben ihre
beiden frischen Erstprüfungen und die reguläre Teilfinalisierung abgeschlossen.
Informierte Bewertungen der bisherigen Reviewer
bleiben getrennte Kandidaten: Der unveränderte native Erstprüfungsvertrag
verbietet frühere Runden und kanonische Diffs als Revieweingaben. Deshalb
prüften zwei frische, kontextfreie Reviewer die vollständigen aktuellen
P-Seiten. Sie erhielten weder historische Urteile noch Ergebnisse voneinander.
Frühere Ersturteile werden nicht nachträglich umgeschrieben. Peptidbindung und Biotreibstoffe sind aus
diesen 28 Fällen zurückgestellt, bis ihre tatsächlichen Materialbefunde
bearbeitet sind. Die
[Auswahl mit allen 30 konkreten Kontextdifferenzen](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-post-CI-description-resumption-20261018-v1/ACTUAL.targeted-context-selection.json)
trennt beide Mengen ausdrücklich.

**21 aktuelle D-Bindungen sind regulär integriert.** Der zentrale Bericht
steigt dadurch von 260 auf 328, netto **+68 wiederhergestellte strenge
Nachweisketten, 0 neue fachliche Erstabschlüsse**. Acht der neu gebundenen Ziele
zählen bereits streng; zusätzlich werden 60 unveränderte alte Ziele durch die
reparierten Ketten wieder gültig. 13 der 21 neuen D-Bindungen bleiben wegen
anderer offener Kettenglieder vorerst blockiert. Sieben aktuelle
Beschreibungs-/Atomaritätsfälle sowie die getrennt protokollierten
Aufgabenbefunde sind weiterhin offen. Die
[Messung mit genauen ID-Mengen](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-post-CI-description-resumption-20261018-v1/MEASUREMENT.actual-progress-260-to328.json)
hält diese Unterscheidung fest.

Der separate Autorenkandidat für neun priorisierte Fälle enthält
begrenzte Energie-/Massenbeschreibungen, zugängliche vollständige Aufgabengaben,
einen integrierten neuen Peptidtransfer, einen basischen Anwendungsfall sowie
explizit offene Geltungs-/Atomaritätsfragen. Zwei tatsächliche unabhängige
Komponentenprüfungen akzeptieren zwei Beschreibungspräzisierungen und sechs
Materialreparaturen einschließlich des additiven englischen
Bewertungskriterien-Nachfolgers. Diese acht Komponenten sind noch nicht
aktiviert; die drei Geltungs-/Atomaritätsfragen bleiben offen. Die gezielten
Autorenkorrekturen aus den 28 aktuellen Fällen haben ebenfalls zwei getrennte
informierte Kandidatenprüfungen: Beide akzeptieren drei
Beschreibungspräzisierungen, das gesonderte Beibehalten des aktuellen
Molekülmodellierungsziels, zwei kleine Profilkorrekturen und die begrenzten
Materialreparaturen zu Molekülmodellierung und BTL. Die pH-/Recherchegeltung
beim Magensäureziel sowie drei strukturelle Fragen bleiben offen. Diese
Kandidaten erhöhen die strenge Quote noch nicht.

Die vollständige reguläre Statusgenerierung bestätigt den 328er-Stand und die
geschützten M7-Reifegrade. Die Untergrenzenprüfung besteht für alle zehn
geschützten Curricula; Dokumentationslinks, Indexabdeckung und Status-Registry
sind ebenfalls geprüft. Die finalisierten Arbeitsgruppen sind aus dem
In-flight-Ledger ausgetragen; ihre offenen historischen Deferrals bleiben
unverändert erhalten.

## Wiederaufnahme

Der gesicherte Zwischenstand auf `main`, Commit
`6754609e97cfa57b722225033ac19c889d2bd8ea`, hat seine 14 GitHub-Checks
bestanden. Der vollständige [CI-Lauf](https://github.com/enpasos/skillpilot/actions/runs/39105294651)
ist abgeschlossen. Die bis dahin vereinbarte Pause ist beendet.

Das byteprüfende Wiederaufnahmeskript hat den zusammengehörenden
450er-Arbeitsstand mit 593 Dateien unmittelbar im geöffneten Arbeitsverzeichnis
wiederhergestellt. Es hat nichts gestaged, committet oder gepusht. Der unveränderte
[inaktive Checkpoint](chemie-current450-inactive-ci-checkpoint-2026-10-18.md)
und der grüne Git-Stand bleiben als Rückkehrpunkt erhalten.

## Ausgangslage und strenger Fortschritt

Eine frühere vollständige Messung bestätigte für ihren damaligen gebundenen
Stand CQR-303 mit 450/450 fachlichen Fünf-Gate-Abschlüssen. Diese historische
Quote ist keine Messung der inzwischen geänderten aktuellen Kontexte.
Der spätere begrenzte Aufgabenstand
ließ noch 77 Motivations- und 103 Terminalpfade offen. Diese Mengen überlappen.
Die Gesamtreife war M2; M7 ist weiterhin **nicht** erreicht. Vor einer erneuten
Veröffentlichung müssen die geschützte Chemie-M6-Untergrenze und die M7-Grenzen
der bereits abgeschlossenen Fächer tatsächlich bestehen.

Die folgenden Arbeiten sind keine neue aktuelle Zentralmessung. Neue
fachliche Erstabschlüsse: **0**. Neu bestätigte strenge Abschlüsse beziehungsweise
wiederhergestellte native D/P-Bindungen werden erst nach ihren tatsächlichen
Prüfungen gezählt.

## Konkrete Arbeit dieser Fortsetzung

- Die 27 Orientierungseinstiege haben zwei tatsächliche unabhängige
  Prüfungen. Dabei wurde ein bestehender englischer Text gefunden,
  der eine fachliche Erklärung verlangt, während die deutsche Fassung korrekt
  nicht prüfend ist. Ein enger Autoren-Nachfolger korrigiert ausschließlich
  `descriptionEn`; beide Prüfungen akzeptieren diesen Nachfolger. Die 27
  Kanten und die englische Korrektur sind lokal integriert. Der unveränderte
  originale Routenprüfer bestätigt **77 auf 0 Motivationslücken**; die 103
  Terminallücken bleiben zunächst unverändert. Finale native
  Seiten-/Kontextbindungen stehen aus. Andere Fächer bleiben bytegleich.
- T1 v6 ergänzt das konkret fehlende Grignard-Praxismaterial mit einem
  getrennten leeren Beobachtungsprotokoll und echten Durchführungskriterien.
  Elf ganze andere Prüfungsobjekte bleiben exakt. Die tatsächliche fremde
  Gesamtprüfung akzeptiert alle zwölf Aufgabenentwürfe. Der freiwillige
  Grignard-Endpunkt behält bei seiner Integration dieselbe explizite
  Angebotsgrenze wie sein vorhandenes Lernziel; das Material begründet keine
  amtliche Pflicht. Alle zwölf Entwürfe sind lokal integriert. Die anderen
  elf erhalten 126 gezielte Angebote in 38 Ansichten; fünf Aufgaben haben
  passende lokale Phasen, sieben begründet phasenübergreifende Metadaten.
  Die eigene Prüfung aller 41 Ansichten erhält sämtliche alten Rollen und
  sichtbaren Eltern. Die kanonischen Terminalpfade sinken von 84 auf 65;
  daraus wird ausdrücklich kein reguläres Grignard-Lernangebot abgeleitet.
- T2 v5 behebt die konkreten unabhängigen Befunde zu Packung/Konsistenz bei
  vollständiger und partieller Fetthärtung, einem defekten Quellenlink und
  internen Lösungs-/Reviewverweisen im Lernendentext. 13 ganze Aufgabenobjekte
  bleiben exakt. Die unabhängige Nachprüfung hat die sechs tatsächlich
  geänderten Aufgaben geprüft und die konkreten Befunde geschlossen. Alle
  19 Entwürfe sind anschließend mit passenden Phasen und expliziten Angeboten
  integriert: 132 Aufgabenangebote sowie sieben genau qualifizierte
  Platzierungen dreier vorhandener Fachziele in 27 Ansichten. Die TH-, HB-
  und RP-Quellenbindungen sind begrenzt geprüft; amtliche Wahlthemen bleiben
  ausdrücklich optional. Der originale Routenprüfer meldet danach **0 offene
  Motivations- und 0 Terminalpfade**.
- Der neue T3-Fotometrie-Nachfolger benennt Brillantblau FCF in Wasser,
  konkrete Standards, eine unabhängig hergestellte Kontrolle, den eigenen
  Spektralscan, Probenverdünnung und ein leeres Beobachtungsprotokoll. Die zwei
  synthetischen Auswertungsfälle bleiben Papiertransfer. 17 ganze andere
  Prüfungsobjekte und die 19 vorhandenen gewöhnlichen Ziel-/P-Körper bleiben
  exakt. Zwei echte unabhängige Material-/Interfaceprüfungen akzeptieren das
  Fotometriepaket. Die fehlende englische Benennung des Phosphatpaares ist
  ebenfalls eng korrigiert und unabhängig nachgeprüft. Die vollständige
  Fremdprüfung akzeptiert die 18 Aufgaben-/Lösungs-/Bewertungskörper. Keine
  Messwerte oder tatsächlichen Lernendenhandlungen werden erfunden.
- Vier bestehende, tatsächlich gesichtete Boltzmann-PNGs und ihre CSV sind
  bytegleich unter den normalen Aufgabenmaterialpfaden integriert. Alle fünf
  lokalen HTTP-Abrufe lieferten Status 200, passende Dateitypen und exakte
  Inhaltsbytes; das ist keine Produktions- oder Host-Abnahme.
- Die Prüfung aller **41** Ansichten vor der T3-Aufgabenintegration fand
  vier hessische Ansichten mit 22 unerwünschten Aufgabenerscheinungen und 26
  fehlenden Voraussetzungspaaren. Die frühere Prüfung nur der 24 vorgesehenen
  Ansichten konnte diese geerbten Angebote nicht erfassen. Der Integrator hat
  vor dem Schreiben angehalten. Die eng korrigierten Rollen wurden unabhängig
  geprüft und mit 17 Aufgaben integriert: 72 beabsichtigte Angebote, keine
  zusätzlichen Angebote, keine fehlenden Aufgabenvoraussetzungen und keine
  geänderten alten Rollen oder sichtbaren Eltern. Die 22 neuen expliziten
  Graphrollen in den vier HE-Ansichten erzeugen keine Lernangebote und
  behaupten keine neuen Voraussetzungen. Der originale Routenprüfer misst
  danach **103 auf 85** offene Terminalpfade.
- Die operative sächsische Quellenbindung wurde korrigiert: Eine amtliche
  Filmfixierungszelle verweist in den beiden aktuellen Zuordnungsdateien jetzt
  auf das bereits unabhängig geprüfte Filmfixierungsziel statt auf den
  sachfremden Silbernanopartikel-Fall. Genau eine Quellenentscheidung ist
  entsprechend aktualisiert; alle übrigen Zeilen und die Lernzielkörper
  bleiben exakt. Der amtliche GK-Wahlbereich bleibt optional. Das ist eine
  wiederhergestellte Bindung, kein neuer fachlicher Erstabschluss und noch
  kein behaupteter CQR-003-Gesamtpass. Anschließend wurde die genau geprüfte
  optionale SN-GK-Jahrgang-11-Struktur mit bestehendem Filmfixierungsziel und
  seiner kleinen Erklärungsklausur integriert. Alle 41 Ansichten bestätigen
  genau diese zwei zusätzlichen SN-Targets, keinen Verlust alter Ziele und
  unveränderte alte Eltern. Die Terminalpfade sinken dadurch weiter auf
  **84**; die Motivationslücken bleiben **0**. Nach diesem T3-/SN-Paket
  enthielt der normale Graph 680 Knoten bei unverändert 450 Fachzielen.
- Die 16 akzeptierten T4-Aufgabenentwürfe sind anschließend integriert.
  Tatsächlich über alle 41 Ansichten geprüft: 36 geänderte Ansichten,
  162 beabsichtigte Angebote, keine neuen Fehlangebote und unveränderte alte
  Ziele, Rollen und sichtbare Eltern. Die zwei fehlenden konkreten Methoden
  für Küpenfärbung und Tensid-Performance bleiben offen; ihre neuen
  Materialkandidaten werden getrennt geprüft. Die Terminalpfade sinken von
  65 auf **49**. Der normale Graph enthielt danach **708 Knoten** und unverändert
  **450 gewöhnliche Fachziele**.
- Das konkrete Elektrophoresematerial wurde nach zwei unabhängigen Befunden
  an das tatsächliche Gerätehandbuch angepasst: Kammerfüllung und
  Pufferüberdeckung sind nun in beiden Sprachen korrekt. Beide Nachprüfungen
  akzeptieren den engen Nachfolger. Die Stärke-Verzuckerungskarte hat eine
  erste unabhängige Materialprüfung samt Nachprüfung des echten ungeheizten
  Kontrollansatzes bestanden. Der konkret benannte geschlossene Na/K-Messplatz
  hat zwei begrenzte unabhängige Materialprüfungen erhalten; reale Laborverfügbarkeit,
  Eigenhandlung und Beobachtungsdaten werden nicht behauptet. Die Gesamtprüfung
  der acht T5-Aufgaben hat tatsächliche Befunde zur expliziten
  Reaktionsgleichungsaufgabe sowie zu widersprüchlichen Übertragungsanweisungen
  beim Mimosenversuch gefunden. Der enge v3-Nachfolger ändert genau vier
  zweisprachige Aufgabenfelder; die unabhängige Nachprüfung hat beide Befunde
  geschlossen. Alle acht Entwürfe sind lokal integriert: fünf geänderte
  Ansichten, zwölf beabsichtigte Angebote, alle 41 Ansichten geprüft. Auch die
  vollständigen effektiven Voraussetzungsketten einschließlich geerbter
  Cluster-Voraussetzungen sind als Targets oder ausdrückliche
  Voraussetzungseinträge verfügbar. Die Terminalpfade sinken von 49 auf
  **31**; der normale Graph enthält **716 Knoten** bei unverändert
  **450 gewöhnlichen Fachzielen**. Der Aufgabenstatus bleibt bis zur finalen
  maschinellen Freigabe `draft`.
- Die zusätzliche transitive Prüfung hat vor der T2-Integration fehlende
  Grundlagenbezüge in einzelnen Ansichten gefunden. Der direkte Check aller
  geprüften Ziele genügte dafür nicht. Die betroffenen neuen Aufgaben sind
  erst nach der Korrektur integriert. Zunächst wurden 52 fehlende explizite
  Voraussetzungseinträge für die neuen Aufgaben ergänzt. Die vollständige
  Prüfung bereits vorhandener Lernangebote fand weitere 169 Einträge; auch
  diese sind nach einer unabhängigen Rollenprüfung integriert. Alle **41
  Ansichten** bestehen nun die vollständige effektive Voraussetzungenprüfung.
  Der Lernzielumfang, sämtliche alten sichtbaren Eltern und alle bisherigen
  Target-Rollen bleiben gleich. Acht Verweise betreffen ein vorhandenes
  Memory-Ziel; seine neun Karten und Abrufregeln bleiben unverändert.
- Die konkreten Methoden zu Küpenfärbung und Tensid-Performance sind
  unabhängig geprüft. Der enge v3-Nachfolger korrigiert die lokalen Phasen
  Q4/Q1 und eine physische Quellen-Seitenangabe; alle Methoden, Aufgaben,
  Lösungen und Bewertungsmaßstäbe bleiben exakt. Beide Aufgaben sind
  integriert und über zwölf gezielte Angebote geprüft.
- Die 27 P-Kontextbindungen nach den akzeptierten Orientierungskanten sind
  technisch wiederhergestellt. Genau ein Kontextfingerprint je Record
  ändert sich; sämtliche Profile, fachlichen Begründungen, Reviewer, Status
  und Dissens bleiben erhalten. 37 neue Teilkonfigurationen bestehen den
  originalen Prüfer, und 450 Ziele haben jeweils genau einen aktuellen
  P-Eigentümer. Das sind **27 technische P-Bindungen**, keine neuen
  fachlichen Reviews oder menschlichen Freigaben.
- Die lebenden TH-/HB-Provenienzangaben stimmen nun mit den tatsächlich
  integrierten Quellenbindungen überein. Der entfernte gemischte
  Silikon-/Leitfähigkeitsbezug steht ausschließlich in der erhaltenen
  Historie. Die aktuelle HB-Bindung bezeichnet die konkrete optionale
  Vertiefungszelle; TH bleibt auf das erhöhte Niveau begrenzt. Nur die beiden
  betroffenen semantischen Fingerprints wurden nach dieser Metadatenprüfung
  aktualisiert.
- Die getrennt geprüften pH-Aufgaben behalten ihre tatsächlichen Grenzen:
  die gemeinsame Variante BY/HE/NI LK, die Variante mit verpflichtender
  eigener digitaler Auswertung HB LK. Die automatische Ableitung aus dem
  breiter geltenden gemeinsamen Fachziel ist nur für diese beiden Varianten
  durch bereits unterstützte, ausdrücklich geprüfte Scope-Bindungen ersetzt.
  Aufgaben, Lösungen, Bewertung und Voraussetzungen bleiben exakt. Fünf
  weitere Geltungsfelder sind aus dem unveränderten Produktionscompiler
  übernommen. Alle **737** materialisierten Geltungen sind aktuell; der
  Compiler meldet **0 Fehler** und 88 diagnostische Warnungen. Alle 41
  Ansichten behalten ihre Angebote, Rollen und Eltern, ihre vollständigen
  Voraussetzungsketten bestehen weiter. Alle 450 P-Kontexte bleiben aktuell.
- Die aktuellen Chemie-Quellenprüfungen CQR-000/003/004/005 bestehen.
  Alle 16 Bundesländer sind abgedeckt; 6134 Quellenatome sind zugeordnet,
  ohne ungedeckte oder unbelegte Zuordnungen. Die Kursprüfung bestätigt
  1881 Kanten ohne Kursfehler. Die genau geprüfte pH-Override-Warnung ist
  zusätzlich begründet dokumentiert: CQR-501 besteht mit 88 aktuellen
  Entscheidungen und ohne aktive oder veraltete Warnungseinträge. Sämtliche
  110 vorherigen globalen Einträge bleiben erhalten.
- Der erste native Modelllauf hat 75 unzulässige freie `decisionBasis`-Werte
  im Klassifikationsverzeichnis gefunden und vor dem Modellschreiben
  angehalten. Sie sind auf den bereits vorhandenen geschlossenen Bezeichner
  `reviewed-current-pilot-practice-assessment` normalisiert. Die originale
  individuelle Begründung bleibt im exakten Vorher-Abbild erhalten;
  Lernzieltypen, Autorität, Source-Fingerprints und gesamte kanonische Ziele
  ändern sich nicht. Der gezielte geschlossene Schema-Check besteht.
  Ein neuer gepinnter Inputstand ersetzt den fehlgeschlagenen ersten Cut.

## Lokale Integrationsnachweise

- [27 Orientierungseinstiege: tatsächlicher Integrationsbeleg](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-reviewed-orientation-normal-integration-technical-20261018-v1/RECEIPT.actual-reviewed-orientation-normal-integration.json)
- [17 T3-Aufgaben: 41 Ansichten und 18 wiederhergestellte Terminalpfade](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-T3-reviewed-seventeen-normal-integration-technical-20261018-v1/RECEIPT.actual-T3-seventeen-assessment-integration.json)
- [SN: korrekte Bindung der vorhandenen Quellenprüfung](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-SN-film-source-binding-normal-integration-technical-20261018-v1/RECEIPT.actual-existing-source-fit-binding-integration.json)
- [SN: Erklärungsklausur und optionale Zielplatzierung](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-SN-reviewed-pair-normal-integration-technical-20261018-v1/RECEIPT.actual-source-matched-SN-pair-integration.json)
- [Zwölf T1-Aufgaben: lokale Phasen, gezielte Angebote und ausgeschlossene Erweiterung](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-T1-reviewed-twelve-normal-integration-technical-20261018-v1/RECEIPT.actual-T1-twelve-assessment-integration.json)
- [16 T4-Aufgaben: vollständige Ansichtsprüfung und erhaltene Elternbeziehungen](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-T4-reviewed-sixteen-normal-integration-technical-20261018-v1/RECEIPT.actual-T4-sixteen-assessment-integration.json)
- [Acht T5-Aufgaben: unabhängiger Befundabschluss und vollständige Voraussetzungsketten](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-T5-reviewed-eight-normal-integration-technical-20261018-v1/RECEIPT.actual-T5-eight-assessment-integration.json)
- [T4: zwei konkrete Versuchsentwürfe und begrenzte Nachprüfung](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-T4-reviewed-two-operative-normal-integration-technical-20261018-v1/RECEIPT.actual-T4-two-operative-assessment-integration.json)
- [T2: 19 Aufgaben, aktuelle Quellenbindungen und gezielte Angebote](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-T2-reviewed-nineteen-normal-integration-technical-20261018-v1/RECEIPT.actual-T2-nineteen-assessment-and-source-integration.json)
- [169 weitere Voraussetzungseinträge: vollständige Prüfung aller aktuellen Target-Ketten](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-reviewed169-existing-target-support-normal-integration-technical-20261018-v1/RECEIPT.actual169-existing-target-support-integration.json)
- [27 P-Kontextbindungen: tatsächliche Integration und unveränderte fachliche Records](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-P27-context-transport-normal-integration-technical-20261018-v1/RECEIPT.actual-P27-context-owner-registry-integration.json)
- [75 maschinelle Aufgabenfreigaben: aktuelle Originalprüfungen CQR-201 bis CQR-203](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-reviewed75-machine-assessment-releases-technical-20261018-v1/RECEIPT.actual-75-machine-assessment-design-releases.json)
- [Zwei pH-Scope-Bindungen und fünf aktuelle Geltungsfelder: tatsächliche Integration](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-reviewed-pH-scopes-and-final-AP-integration-technical-20261018-v1/RECEIPT.actual-two-pH-scopes-and-five-final-AP-materializations.json)
- [Aktuelle Quellen- und Kursprüfungen samt genau begrenztem Auditumfang](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-current737-original-source-audit-technical-20261018-v1/README.original-audit-and-bounded-Chemistry-source-course-check.md)
- [Geprüfte pH-Warnungsentscheidung: additive Integration](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-final-native-root-cut-technical-20261018-v1/RECEIPT.actual-one-reviewed-pH-warning-acceptance.json)
- [Geschlossener Klassifikationsvertrag: 75 reine Bezeichnerkorrekturen](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-assessment-ledger-enum-and-final-cut-technical-20261018-v2/RECEIPT.actual75-decisionBasis-closed-enum-normalization.json)

Die vorstehenden Routenmessungen mit null offenen Motivationswegen betreffen
**CQR-101**. Die vollständige Zentralmessung hat zusätzlich acht fehlende
**direkte** Motivationswege in CQR-102 gefunden. Diese acht Fälle bestanden
bereits vor der Integration der 27 geprüften Kanten; keine dieser Kanten ist
verloren gegangen. Der begrenzte Nachfolger ergänzt drei bereits transitiv
geltende Orientierungsbezüge direkt an atomaren Einstiegspunkten. Seine
Integration und die davon betroffenen aktuellen Bindungen werden gesondert
geprüft; die frühere Nullangabe ist kein Beleg für CQR-102.

Netto seit Wiederaufnahme: **77 Motivationslücken und 103 Terminalpfade
geschlossen**, 75 eigene geprüfte Aufgabenentwürfe integriert. Der normale
Graph enthält **737 Knoten bei 450 Fachzielen**. Neue fachliche Erstabschlüsse:
**0**; wiederhergestellte P-Kontextbindungen: **27**; neue D-Bindungen: **0**. Eine aktuelle
strenge Gesamtquote wird erst nach den erforderlichen tatsächlichen
Seiten-/Kontextprüfungen und dem vollständigen Zentralbericht ausgewiesen.

Die 75 tatsächlich geprüften neuen Aufgaben haben nach ihrer Integration die
explizite maschinelle Entwurfsfreigabe `released` erhalten. Aufgaben, Lösungen,
Materialien, Bewertung und Abdeckung bleiben unverändert. Der originale
Prüfer bestätigt CQR-201, CQR-202 und CQR-203 mit **107/107** vollständigen
Terminalaufgaben. Neun ältere Statusfälle außerhalb dieses Gates werden nicht
automatisch freigegeben. Diese Aufgabenfreigabe bedeutet weder Gesamtreife M7
noch menschliche Prüfung, örtliche Sicherheitsfreigabe oder Durchführung.

## Commit-Zwischenstand nach Beginn der finalen Beschreibungsreviews

Die vollständige aktuelle Zentralmessung weist **Chemie M6** aus. Alle
zehn geschützten Reifegrad-Untergrenzen bestehen unverändert. Mathematik
807/807, Physik 478/478 und Biologie 397/397 bleiben M7. Für Chemie lautet
die aktuelle strenge Messung **260/450**, also 190 verbleibende Ziele;
D/P/A/M/V stehen bei **260/450/450/450/450**. Nur CQR-303 ist noch nicht
bestanden. Die scopebezogenen Routenprüfungen bestehen, insbesondere CQR-101
und CQR-102 ohne offene Motivations- oder Terminalpfade. Die 215 gemeldeten
M7-Blocker sind Prüf-/Bindungsbefunde, keine zusätzliche Zahl verschiedener
offener Ziele. Neu gefundene P-/Atomaritätsbefunde aus der noch inaktiven
Kampagne bleiben bis zur tatsächlichen Klärung offen; eine formal aktuelle
Bindung ersetzt ihre fachliche Bearbeitung nicht.

Die [lokalen Kernprüfungen und ihre Rohlogs](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-M6-commit-checkpoint-QS-technical-20261018-v1/README.bounded-M6-checkpoint-and-open-M7.md)
sind als begrenzter M6-Checkpoint dokumentiert. Der
[Integrationsbeleg der drei direkten Kanten](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-three-reviewed-orientation-checkpoint-integration-technical-20261018-v1/RECEIPT.actual-three-orientation-SEM-P-checkpoint-integration.json)
und der
[unabhängige vollständige Geltungs-/Ansichtscheck](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-final737-AP-and-all41-closure-checkpoint-technical-20261018-v1/SEAL.readonly-final737-checkpoint.json)
bleiben getrennte technische Nachweise. Sein
[aktueller Nachlauf nach den sechs letzten Headerkorrekturen](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-six-header-AP-all41-followup-technical-20261018-v1/SEAL.readonly-final737-checkpoint.json)
bestätigt dieselben Ergebnisse am tatsächlichen Endstand; genau sechs
Dateipins ändern sich, alle übrigen 8249 bleiben exakt.

Die tatsächliche vollständige Modellmessung ist abgeschlossen. Am eingefrorenen
Stand vor den drei zusätzlichen direkten Orientierungskanten waren **171
bestehende native D-Eigentümer** nach Prüfung des unveränderten Vertrags gültig.
Bei 51 davon sind ausschließlich Provenienzdaten und Buchverweise verändert;
Inhalte, Profile und fachliche Beziehungen bleiben nachweislich gleich.
**279 aktuelle Ziele** sind für neue Seiten-/Kontextprüfungen in 14 Gruppen
vorbereitet. Dies sind keine neuen fachlichen Erstabschlüsse.

Die anschließende geprüfte Ergänzung der drei schon transitiv geltenden
Orientierungsbezüge schließt CQR-102 von acht auf null Lücken. Alle 737
vollständigen Voraussetzungsmengen bleiben gleich. Drei SEM- und drei
P-Kontextfingerprints sind technisch aktualisiert; Profile, fachliche Urteile,
Status und Originalrecords bleiben erhalten. Es gibt keine neue D-Stimme.
Zwei der vorher 171 unveränderten D-Kontexte sind dadurch zusätzlich offen;
der dritte Fall gehörte bereits zu den 279 vorbereiteten Prüfungen. Deren
eingefrorene Inputs bleiben als damaliger Stand erhalten. Alte Seiten- oder
Kontextbindungen werden nicht umgeschrieben.

Für den Zwischencommit enden die Reviewer nach ihrer gerade begonnenen Gruppe:
A001–006 enthalten 120, B001–004 und B008–010 enthalten 140 eigene Records.
Die übrigen Gruppen bleiben vorbereitet und offen. Die tatsächlichen
Beschreibungs-, Profil- und Atomaritätsbefunde bleiben erhalten. Dazu gehören
beispielsweise fehlende Ausgangsdaten in Aufgaben, eine fehlende integrierte
Peptid-Transferaufgabe und die Abgrenzung mehrerer Kompetenzen beim
Biotreibstoff-Ziel. Ungeklärte Fälle zählen nicht als abgeschlossen.

Ein tatsächlicher Stock-Prüflauf fand außerdem eine technische Fehlbindung in
den A001–005-Runmanifesten: Die Rolle `review_input_json` verwies auf den
Beschreibungskampagnen-Input statt auf das gleichnamige Artefakt des Bundles.
Originalrecords, Runs und Seals bleiben unverändert. Additive technische
Nachfolger benötigen den belegten Inhaltsvergleich und eine reguläre native
Validierung; sie sind keine neue unabhängige Fachstimme. Die vorbereitete
partielle Root-Synthese ist noch nicht als neuer D-Eigentümer registriert.

Die Transparenzprüfung besteht nach der bytegleichen Ergänzung von 124
fehlenden Backend-Bildkopien und der gemessenen Inventarzählung. Quell- und
Frontendbilder sind unverändert. Der kompakte technische Nachweis enthält
Pins und Vergleiche statt mehrerer Gigabyte vollständiger Duplikate.

Der Zwischenstand erhält die abgeschlossenen Arbeiten und den offenen
Reviewfortschritt gemeinsam. Die vollständige Schema-Prüfung besteht für
116631 Dateien; die letzten drei Kanten-/Bindungsänderungen bestehen zusätzlich
den gezielten Produktions-/Schema-Check. Der aktuelle Memory-Check bestätigt
450 Fachziele, 68 Memory-Ziele, 759 Karten und 41 Ansichten ohne Lücken.
Der Quellenatlas enthält 413 tatsächlich quellgebundene Fachziele; sein
Offline-Test und die neun Quellen-Regressionstests bestehen. Die sieben
fehlplatzierten Review-Marker in Runtime-Zuordnungsdateien und die 61
zusätzlichen widersprüchlichen Teilaliaszeilen werden getrennt von den
unveränderten fachlichen Quellenreview-Ledgern korrigiert. Die vorhandenen
52 exakten Aliasbindungen bleiben erhalten.

Beide betroffenen Backendtestklassen bestehen vollständig: **145/145 Tests,
keine Skips**, mit unveränderten Testnamensmengen. Die Kardinalitätsassertions
entsprechen den aktuellen geprüften Zuordnungen; Identitäts-, Typ- und
Stilllegungsassertions bleiben erhalten. Der pH-Projektionstest unterscheidet
explizit alte Grundlagen-Mastery von der noch offenen aktuellen Kompetenz.
Der vollständige Publikationsbuild und der neue GitHub-CI-Lauf müssen vor
ihrer jeweiligen Pass-Aussage tatsächlich beendet sein. Chemie-M7 bleibt offen; menschliche Prüfung,
Freigabe, örtliche Sicherheit und Erprobung werden nicht behauptet.

## Nächste Integration nach dem CI-Zwischenstand

Die begonnenen aktuellen nativen D-Seiten und Kontexte werden nach dem
CI-Zwischenstand weiter unabhängig geprüft. Aktuelle unveränderte Besitzer
bleiben nur nach tatsächlicher Prüfung des bestehenden nativen Vertrags
erhalten. Die pH-Scope-Korrektur und die abschließende Geltungsmaterialisierung
sind integriert. Die Aufgabenpakete haben vollständige Materialien,
fremde Inhalts-/Interfaceprüfungen und explizite passende View-Platzierungen.
Ein Contains-Verweis allein beweist keine lernendenseitige Erreichbarkeit.
Amtliche Wahlthemen bleiben als solche bezeichnet; die vorgelagerte Themenwahl
bleibt entsprechend der Produktentscheidung zurückgestellt.

Erst am stabilen Integrationsstand folgen der vollständige Zentralbericht,
die abhängigen Layer-A-Prüfungen, die geschützten Reifegrad-Untergrenzen und
der neue GitHub-CI-Lauf. Menschliche Prüfung, örtliche Sicherheitsfreigabe,
tatsächliche Durchführung und Erprobung bleiben getrennte Nachweise.

## CI-Integrationskorrekturen nach `06a03ec` und `d8343a6`

Der [GitHub-Lauf für `d8343a6`](https://github.com/enpasos/skillpilot/actions/runs/39126550659)
legte weitere Integrationsfehler offen. Die Watch- und Dokumentationschecks
dieses Commits waren bereits erfolgreich; die drei Anwendungsjobs scheiterten
an unterschiedlichen nachgelagerten Prüfungen.

- Der G8/G9-Bereitschaftsbericht wird mit dem unveränderten Originalgenerator
  aus den aktuellen Source-Inventaren erzeugt. Seine acht unmittelbar
  nachfolgenden Readiness-/Quellenbegründungschecks bestehen lokal.
- Ein Vierziel-Bayern-Autorenpilot darf nicht den vollständigen Sek-I-Scope
  ersetzen. Seine Originalbytes bleiben archiviert. Der vollständige BY-View
  erhält die drei zusätzlichen bestehenden Bayern-Ziele und umfasst nach
  dem Laufzeitfilter 104 atomare Ziele je G8/G9. Vier nicht bayerische Targets
  aus dem generischen Ausgangsbaum sind ausdrücklich aus seiner Zielrolle
  ausgeschlossen. Sie sind keine Voraussetzungen der 104 Bayern-Ziele.
  Der Original-Quellenevaluator bestätigt CQR-003 für 16/16 Länder und
  284/284 quellenbelegte sichtbare Bayern-Ziele, ohne neue Quellenmappings.
- Vier abweichende GK/LK-Labels werden auf den jeweils bereits vorhandenen
  Wortlaut angeglichen. Der HB-Sourcecarrier erhält seinen offiziellen Titel
  zurück; seine 232 Sourcegoalobjekte bleiben unverändert. Die entsprechenden
  Testzahlen folgen den tatsächlichen Source- und Projektionsmengen.
- Beide vollständigen betroffenen Backendklassen bestehen mit 88/88 Tests;
  der zusätzliche Mergerzieltest besteht ebenfalls. Der abschließende reine
  Bayern-Quellenrollenfix lässt ihre Laufzeit-Ziel- und Elternvektoren exakt
  unverändert. Alle 41 Viewcompiler und Voraussetzungsschließungen bestehen.
- Ein gespeicherter versteckter Fachalias kann einen echten Teilfokus bilden.
  Die sichtbaren Marker müssen genau dessen Ziele darstellen und dürfen keine
  ungewählten Schwesterziele einschließen. Der korrigierte Originaltest prüft
  diese exakte Vereinigung, vollständige Mathematik-/Physikfoki, J8-Priorität,
  explizite Einzelauswahl, unveränderte Persistenz und unveränderten Fortschritt.
- Der Tiefen-QS-Test behandelt Chemie ausdrücklich als laufenden M6-Checkpoint
  mit offenen Beschreibungsreviews. Er verlangt weiterhin aktuelle P/A/M/V und
  verhindert M7 bei offenen D-Befunden. Mathematik, Physik und Biologie bleiben
  ausdrücklich geschützte vollständige M7-Baselines. Der Originaltest besteht.

Die [begrenzten tatsächlichen Integrationsbelege](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-runtime-view-routing-and-label-repair-technical-20261018-v1/checks/ACTUAL.final-source-bound-CI-repair.json)
bewahren auch den zwischenzeitlich gefundenen Bayern-Quellenfehler und seine
gezielte Korrektur. Frühere unqualifizierte Raw-Target-Aussagen sind dadurch
berichtigt; die ursprünglichen Receipts bleiben unverändert erhalten.
Kanonik, fachliche Reviewentscheidungen, Karten und Bilder werden durch dieses
Fixpaket nicht neu bewertet. Es erzeugt keine neuen fachlichen Abschlüsse und
keine menschliche Freigabe. CI-Erfolg ist am jeweils tatsächlich geprüften
Git-Head festzustellen.

Der [Nachlauf für `bec0101c`](https://github.com/enpasos/skillpilot/actions/runs/39131627172)
bestätigte die Backendkorrekturen, fand aber zusätzlich CPV-203 im hessischen
GK-View: Der Gruppentitel wiederholte den Titel seines einzigen direkten
Lernziels. Nur dieser Gruppentitel wird zu „Fakultative Sek-I-Ergänzung“
gekürzt. Der Lernzieltitel bleibt mit LK konsistent; Zielmengen, Rollen,
Elternzuordnungen, Voraussetzungen und Optionalitätskennzeichnung bleiben
unverändert. Die Watch-Aktualisierung betrifft ausschließlich diesen geprüften
View-Diff; sie ist kein neuer fachlicher Review oder M7-Abschluss.
Der vollständige Originalvalidator besteht mit 352 Ansichten und null Fehlern;
Projektionsrollen-, Memory- und Watch-Prüfung bestehen ebenfalls. Der
[technische Einfeldbeleg](https://github.com/enpasos/skillpilot/blob/ccbe3dfddc1149694b0fac5520955dad87f92543/curricula/DE/Gymnasium/quality/goal-evidence/2026-10-18/chemie-current450-runtime-view-routing-and-label-repair-technical-20261018-v1/checks/ACTUAL.HE-GK-group-label-CI-followup.json)
hält die unveränderten Grenzen und die tatsächlichen Prüfungen fest.

Der Nachlauf für `3b985e83b` bestätigt Frontend, Backend, Ansichtsvalidierung,
Tiefen-QS und den zentralen Qualitätsbericht. Die spätere Rolloutprüfung fand
eine veraltete Gesamtzahl im generierten Chemie-Bildbericht: 662 statt 737
Graphknoten. Der Originalgenerator korrigiert ausschließlich diese Zahl und
den Zeitstempel in JSON und Markdown. Alle 450 Bilddatensätze, Links,
Bewertungsstände und Abdeckungswerte bleiben unverändert; der ursprüngliche
Abdeckungs- und Paritätstest besteht. Daraus folgt kein neuer fachlicher
Abschluss und keine menschliche Freigabe.
