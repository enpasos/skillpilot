## SkillPilot Curriculum-Champions {#sec:qa-champion-guide}

:::note{title="Rolle und Verknüpfung"}
Operativer Leitfaden für **SkillPilot Curriculum-Champions**, die praktische Nutzbarkeit und Qualität eines Curriculums verantworten (beliebig viele Champions können sich ein Fach mit unterschiedlichen Schwerpunkten in Inhalt, Didaktik, Community und Tooling teilen). Die verbindlichen Reifegrad- und Erprobungsregeln stehen in @ref{sec:qa-quality-human-trial}.
:::

### Aufgaben, Rollen und praktische Erprobung („Meine Champion-Rollen“) {#sec:qa-champion-trial}

**Aufgaben eines Champions:** (1) das Curriculum im eigenen Einsatzkontext praktisch tragfähig machen, (2) selbst in die Lernendenrolle schlüpfen und den Umfang inklusive verbindlicher Lern- und Prüfungsstationen durcharbeiten, (3) Verbesserungen über GitHub Issues und Pull Requests (`https://github.com/enpasos/skillpilot`) einbringen, (4) Lernende und Lehrkräfte gewinnen sowie (5) Kontakt zu Lehrplan-Herausgebern (Ministerien, Hochschulen) aufbauen.

- **Bereich „Meine Champion-Rollen“ (`My Champion roles`) auf der Seite „Curricula“:** Über **Mit GitHub verbinden** jederzeit erreichbar (GitHub-ID öffentlich sichtbar; abgelaufene Logins verlangen nur erneutes Anmelden, fehlgeschlagene Ladevorgänge bieten **Erneut laden** statt ausgeblendeter Steuerelemente). Jede Rolle hat eine eigene Karte mit Curriculum und Bereich, Lernfortschritt, QS-Status und ihrer Erprobung.
- **Rolle hinzufügen:** Drei sichtbare Schritte: Curriculum (Liste mit Suche; voreingestellt ist „QS-Status mindestens Maschinelle QS“, experimentelle Curricula folgen eine Stufe tiefer), Bereich (gesamtes Curriculum oder ein Thema; ein Bereich, für den das Konto schon eine Rolle hat, ist gesperrt) und Lernstand. Der Lernstand ist die **SkillPilot-ID** dieses Geräts, die einer eigenen Rolle (ohne erneute Eingabe; der Server übernimmt sie) oder eine andere; öffentlich erscheint sie nur maskiert (erste 5 Zeichen + `...`). Vor dem Speichern nennt eine Zeile, was übernommen wird. Eine Ablehnung nennt ihren Grund (zum Beispiel: Für diesen Bereich hast du bereits eine Rolle).
- **Beginnsignal & Umfangsbindung:** Ab dem Stand **Maschinelle QS** (Kern-QS-Stand **`M5`**, oder ein mit Lerneinheiten gebauter Kurs, siehe @ref{sec:qa-human-trial-ui-acceptance}) zählt vorhandener Lernfortschritt (>= 1 abgeschlossenes Ziel im aktuellen persönlichen Curriculum-/Themenumfang einer aktiven Rolle) automatisch als **Menschliche QS läuft** — unabhängig vom Registrierungsdatum; ohne Fortschritt steht **Erprobung beginnen** bereit. Eine explizite Erprobungsaktion bindet den Umfang dauerhaft; pausierte oder beendete Rollen werden durch bestehenden Fortschritt nie reaktiviert.
- **Praktische Nachweise vs. bloße Mastery:** Importierte oder manuell hochgesetzte Mastery erzeugt niemals **Menschlich erprobt**; frühere echte Lernabschlüsse zählen nur mit erhaltener Provenienz und aktueller Inhaltsbindung. **Menschlich erprobt** erfordert den vollständigen Nachweis **eines** Champions über den ausgewiesenen Umfang, null offene blockierende Befunde (auch solche außerhalb maschinenlesbarer Ledger) und die ausdrückliche Abschlussbestätigung (`M7` ist weder Startvoraussetzung noch Ersatz für menschliche Erprobung).

### Beendigung der Rolle und Aufbau der „Curricula“-Seite {#sec:qa-champion-page}

**Rolle beenden:** Jede Rolle wird einzeln auf ihrer Karte beendet (**Rolle beenden**, dann eine Bestätigung an Ort und Stelle, die die Folgen nennt); die anderen Rollen des Kontos bleiben bestehen. Eine beendete Rolle erscheint nicht mehr im öffentlichen Verzeichnis; unvollendete Erprobungen enden als aktiv, während bereits gültig abgeschlossene Erprobungsnachweise und ihre Historie erhalten und sichtbar bleiben. Eine Rolle, deren Curriculum oder Bereich es nicht mehr gibt, ist als **Veraltet** markiert und bietet nur noch das Beenden an. Eine beendete Rolle kann wieder übernommen werden: mit demselben Lernstand wird sie fortgesetzt, mit einem anderen beginnt eine neue Rolle.

Die zentrale **„Curricula“-Seite** gliedert sich in vier Bereiche:

1. **Visuelle Einführung:** Vier-Panel-Cartoon (*Nano Banana Pro*) zur Idee der Curriculum-Champions.
2. **Meine Champion-Rollen:** Anmeldung über **„Mit GitHub verbinden“**, die eigenen Rollen mit ihrer Erprobung, **Rolle hinzufügen** und **Rolle beenden**.
3. **Curriculum-Verzeichnis:** Übersicht aller verfügbaren Curricula samt Zahl atomarer Ziele, aggregierter gemeisterter Achievements, QS-Meilenstein (`M0`–`M7`, bei der Linearen Algebra `M8`) und Erprobungsstatus.
4. **Champion-Leaderboard:** Pro Curriculum Liste der aktiven Champions (und beendeter Rollen mit bestätigter Erprobung) mit öffentlicher GitHub-ID, maskierter SkillPilot-ID sowie Anzahl ihrer GitHub-Issues und Pull Requests.
