# Bewertungsprüfung der Übungsaufgabe 28c24066 · Interferenzmuster an Einzelspalt, Doppelspalt und Gitter

Stand 9. Dezember 2026. Version 1 des Bewertungsnachweises nach dem Muster der E.2-Aufgabe K3, eine Runde. Der kanonische Katalog und die Ansichten werden durch dieses Paket nicht verändert; im Katalog steht `examData.reviewStatus` weiter auf `needs_review`.

[Exaktes Katalogobjekt](candidate.goal.json) · [Aufgabe, Lösung und Bewertung in beiden Sprachen](task-and-marking.md) · [Raster](rubric.json) · [Freigabebeleg](../release.actual.json)

Die Aufgabe verlangt und deckt nur `c71315c1-f329-4289-a145-d99819da7bad` ab: 22 BE, bestanden allein über die Summe ab 18,5 BE, neun Bewertungsschritte (`A`, `B-E1`, `B-D1`, `B-G`, `C-abc`, `C-d`, `D-a`, `D-bc`, `E`) mit 44 Kriterien zu je 0,5 BE, elf davon an die Fachsprache gebunden. `task-and-marking.md` ist aus dem Katalogeintrag erzeugt und bytegleich mit `tmp/kk3-handover/aufgabe/aufgabe.md` der Übergabe.

## Ablauf

1. Zehn neutral bezeichnete, vollständig ausgeschriebene Abgaben `S01` bis `S10`, je deutsch und englisch mit gleicher Leistung ([blind/](blind/instructions.md)). Sie prüfen die Grenzen der Bewertung: vollständige Referenz; Teil E fehlt; Teil B nur in Alltagswörtern; sechs und acht kleine formale Fehler; ein Muster in B fehlt; Nullbefund in C (d); Protokoll H mit Messreihe am Doppelspalt; Erklärungen mit Gangunterschied und gleichwertiger Vergleich in D (a); Teil E mit drei Einstellungen und ohne zweite Ablesung.
2. Die [Autorenerwartungen](author/expectations.json) je Fall und Schritt wurden vor den Bewertungen versiegelt ([Manifest](author/manifest.json) mit SHA-256, [Bauskript](author/build-candidate.py), nur Standardbibliothek). Sie sind keine unabhängige Bewertung.
3. Zwei getrennte blinde Bewertungen durch OpenAI Codex, Sandbox read-only, Denktiefe `ultra`: [Bewerter A](../markers/v1-marker-a.actual.json) `gpt-6.2-astra`, [Bewerter B](../markers/v1-marker-b.actual.json) `gpt-6.2-sol`. Jeder las nur eine Kopie von Kandidat, Aufgabendokument und `blind/` außerhalb des Repositorys; der Autorenordner war während der Läufe nicht lesbar, und die Sitzungsprotokolle zeigen keinen Zugriff außerhalb der Kopie. Prompt, Rohantwort und Protokoll liegen außerhalb des Repositorys; die Belege nennen ihre SHA-256.

## Ergebnis

Freigegeben nach der Regel des Auftrags. Beide Bewerter geben in allen zehn Fällen und beiden Sprachen dasselbe Bestehensurteil wie die Erwartung; bestanden sind `S01`, `S04`, `S06`, `S07`, `S08`, `S09`, `S10`, nicht bestanden `S02` mit 18 BE, `S03` mit $17{,}5$ BE und `S05` mit 18 BE. In 356 von 360 Schrittvergleichen stimmen die Punkte genau. Die einzige Abweichung: Beide Bewerter rechnen in `S06` das vierte Kriterium von `B-G` (Breite der Gittermaxima gegen ihren Abstand) aus C (c) an, weil Nachweise an jeder Stelle zählen. Die Erwartung gab 0 und hatte genau diese Lesart als Mehrdeutigkeit mit 20,5 BE vermerkt; das Urteil bleibt „bestanden“.

Beide Bewerter urteilen „accept_with_repairs“. Ihre Vorschläge betreffen die Klarheit, nicht ein Urteil dieser Prüfung, und sind im Freigabebeleg verzeichnet, nicht umgesetzt:

- ob ein Beleg aus einem anderen Teil für ein Kriterium in B zählt (`S06`);
- ob eine im Rechenausdruck sichtbare oder später wiederholte Einheit eine fehlende Einheit heilt und wann eine folgende richtige Rechnung als Berichtigung gilt (`S04`, `S05`; bei `S05` hinge das Bestehen daran);
- eine gemeinsame Einheit für eine Werteliste und die Begrenzung eines Abzugs auf sein Kriterium;
- D (b) verlangt im Aufgabentext Werte aus E1 und E2, das Raster lässt E1 allein zu;
- D (a) nennt nur den Wert bei $3{,}00\,\mathrm m$, das Raster lässt auch das Umrechnen von D1 zu;
- Bewerter A: Die Lösung spricht bei D1 und in C (c) von „etwa gleich breiten Minima“; ein Minimum ist ein Ort, die Breiten gehören zu hellen und dunklen Streifen.

## Vorschlag für `examData.reviewNote`

Nicht eingetragen; bei der Einbindung zusammen mit `examData.reviewStatus` auf `released` zu setzen:

> Practice task released after two independent blind markings of ten paired German and English submissions by OpenAI Codex (gpt-6.2-astra and gpt-6.2-sol, reasoning ultra) on 9 December 2026: every pass verdict matched the sealed author expectations, and the only step deviation was 0.5 points in one case (B-G evidence taken from C (c), verdict unchanged). Task, solution and scoring are unchanged from the hand-over of 9 December 2026; the wording repairs the markers propose are recorded in the binding and not applied. No human or external assessment validation is claimed. Release binding: curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-kk3a-2026-12-09/task-marking/release.actual.json. The task requires and covers only c71315c1-f329-4289-a145-d99819da7bad; no other goal or learner-result credit is granted.

Ändert die Einbindung Text oder Bewertung der Aufgabe, etwa durch eine der vorgeschlagenen Reparaturen, gilt dieser Beleg nicht mehr für das geänderte Objekt.
