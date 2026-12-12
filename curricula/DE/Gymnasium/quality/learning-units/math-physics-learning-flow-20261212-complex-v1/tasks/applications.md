# Zwei Nachweise für die geometrische Deutung

Warum braucht es nach der Klausur noch eine Anwendung? Wer komplexe Zahlen korrekt verrechnet, kann trotzdem den Bildpunkt mit dem Verschiebungsvektor verwechseln. Und wer die Mandelbrot-Folge berechnet, muss dafür keine einzige Einheitswurzel bestimmen. Die beiden folgenden Aufgaben prüfen diese Leistungen getrennt. Jede hat eine eigene ID und belegt genau das unmittelbar vorausgesetzte Ziel.

## Ein Pfeil und sein Gegenpfeil

Die [Aufgabe zur Verschiebung](../../../../assessments/mathematik/complex-translation-20261212-v1/author-assessments.json) steht im hessischen Themenfeld Q4.3 und im bayerischen Vertiefungskurs in Jahrgang 12 jeweils unmittelbar hinter dem Ziel `f198e1c7`. Die Person kennt die Zuordnung zwischen Zahl und Punkt, die Addition und Subtraktion sowie die Bedeutung des Gegenvektors. Für die geometrische Deutung müssen diese Kenntnisse zusammenkommen.

Für $u=4+3i$ und $v=-4+i$ führt die Addition von $v$ von $(4,3)$ nach $(0,4)$. Der Bildpunkt liegt auf der imaginären Achse. Bei der Subtraktion muss die Person beide Richtungen umkehren. Wer nur die waagerechte Richtung ändert, landet bei $(8,4)$. Das erneute Addieren von $v$ führt dann nach $(4,5)$. Der richtige Bildpunkt $(8,2)$ besteht die Rückkehrprobe.

Der erste Entwurf wiederholte die Daten der [vorbereitenden Übung](translation.exercise.json). Die zweite Fassung verwendet andere Zahlen und verlangt die Begründung für einen beliebigen Ausgangspunkt. Die Lernenden brauchen dazu keine neue Schreibweise für Abbildungen. Die Übung bleibt ohne Prüfungsbeleg.

## Ein regelmäßiges Achteck kann falsch liegen

Die [Aufgabe zu Einheitswurzeln](../../../../assessments/mathematik/roots-of-unity-20261212-v1/author-assessments.json) folgt in den beiden bayerischen LK-Sichten auf `8e18154d`. Der [bayerische Vertiefungskurs](../../../../input/BY/raw/Gymnasium_Mathematik_Jgst_12_Vertiefungskurs.pdf#page=1) gibt in Modul 1 die Kreisteilung und ihre geometrische Deutung vor. Die neue Aufgabe stammt von SkillPilot. Die [Herkunftsangabe](../../../../provenance/canonical-goal-provenance-registry.json) ordnet sie der bayerischen Mathematik zu. Sie verweist auf kein altes Ziel, dessen Ergebnis als bestandene Prüfung gelesen werden könnte.

Die Aufgabe gibt die Potenzregel in Polarform vor. Aus $z^n=1$ ergeben sich Betrag $1$ und die Winkel $2\pi k/n$ für $k=0,\ldots,n-1$. Die im zweiten Teil vorgelegte Liste für $n=8$ zählt $0$ und $2\pi$ doppelt und lässt $3\pi/2$ aus. Bei einer Drehung der richtigen Figur um $\pi/8$ bleibt das Achteck regelmäßig. Doch alle neuen Punkte haben die achte Potenz $-1$. Die richtige Lage ist also wesentlich.

Die erste Fassung verwendete das bereits im Unterrichtsbeispiel behandelte Sechseck. Die zweite verlangt, die falsche Liste zu prüfen und die Wirkung der Drehung für alle acht Punkte zu begründen. In den 34 weiteren LK-Sichten mit dem Lernziel entsteht keine zusätzliche Prüfungspflicht. Die [Kursprüfung der Karte](../cards.md) behandelt die davon getrennte Frage, wo der Abruf dieser Aussage zum Kurs gehört.

## Ist ein Bestehen ohne die entscheidende Leistung möglich?

Jeder Teil trägt vier Punkte. Fehlt sein Kern oder bleibt die entsprechende Fehlvorstellung bestehen, erhält der Teil null Punkte. Gleichwertige Belege an anderer Stelle zählen. Wer bei richtigem Verständnis lediglich einen Rechenfehler macht, kann mit dem eigenen Zwischenergebnis weiterarbeiten.

| Prüfungsziel | Mindestpunktzahl | Höchstens bei einem fehlenden Kern | Geprüfte Verteilungen in halben Punkten | Davon bestanden |
| --- | ---: | ---: | ---: | ---: |
| `0908a10d` Verschiebung | 6 von 8 | 4 | 81 | 15 |
| `d4c44697` Einheitswurzeln | 13 von 16 | 12 | 6 561 | 210 |

Die unabhängige fachliche KI-Prüfung betraf beide Sprachfassungen, Lösungen und Bewertungsraster. Die [automatische Gegenprobe](check.mts) vergleicht die geprüften Quelldateien mit dem Katalog, rendert die Formeln und prüft alle Punkteverteilungen. Der [Graphvergleich](../check.mts) prüft 24 beziehungsweise 67 verfügbare Ziele vor der Aufgabe. Die Zählung umfasst jeweils das eine geprüfte Verständnisziel mit seinen Voraussetzungen. Sie sagt nichts darüber aus, wie Lernende die Aufgaben tatsächlich lösen.
