<div data-sp-content-lang="en" markdown>

# Deployment Documentation Index

This page groups deployment-facing operational runbooks, provider rollout records, and release dossiers.

## User Setup Guide

- [Install the current SkillPilot Coach beta for Claude](https://skillpilot.com/plugins#claude)
- [Claude connector and plugin setup described in the release dossier](claude-connector-v1-user-guide.md)

## Core Operational Runbooks & Release Dossiers

- [SkillPilot Deployment Process](deployment.md)
- [ChatGPT App “SkillPilot Coach v1”: Deployment and Cutover](openai-mcp-coach-v1.en.md)
- [SkillPilot Coach v1: Release, Rollback, and Retirement](openai-plugin-v1-release.en.md)
- [SkillPilot Coach v1: OpenAI Submission Dossier](openai-plugin-v1-submission.en.md)
- [Operate the SkillPilot review login](review-login.md)
- [SkillPilot ChatGPT Desktop Beta: Git Marketplace and Updates](openai-personal-marketplace-release.md)
- [SkillPilot in Gemini: Controlled Beta Integration Runbook](gemini-integration.en.md)
- [SkillPilot Claude Connector v1: Release and Rollback Runbook](claude-connector-v1-release.md)
- [SkillPilot Claude Personal Git Marketplace: Release Runbook](claude-personal-marketplace-release.md)
- [Claude Personal Marketplace: Support Readiness and Incident Runbook](claude-support-readiness-runbook.md)

## Additional Timestamped Engineering & Release Records

- [Retired Claude beta on the shared origin](claude-coach-beta.md)

*(Historical cutover notes, review-freeze audit logs, and interim architecture records below are retained in their original authoring language.)*

</div>

<div data-sp-content-lang="de" markdown>

# Betrieb & Rollout

Diese Seite bündelt betriebsnahe Deployment-Runbooks, Provider-Rollout-Nachweise und Release-Dossiers.

## Einrichtungsanleitung für Nutzende

- [Aktuelle Beta des SkillPilot-Coachs für Claude einrichten](https://skillpilot.com/plugins#claude)
- [Einrichtung von Claude-Konnektor und Plugin laut Release-Dossier](claude-connector-v1-user-guide.de.md)

## Zentrale Betriebs-Runbooks & Release-Dossiers

- [SkillPilot-Deployment & Serverbetrieb](deployment.de.md)
- [ChatGPT-App „SkillPilot Coach v1“: Deployment und Cutover](openai-mcp-coach-v1.md)
- [SkillPilot Coach v1: Release, Rollback und Stilllegung](openai-plugin-v1-release.md)
- [SkillPilot Coach v1: OpenAI-Submission-Dossier](openai-plugin-v1-submission.md)
- [Prüfzugang einrichten und verwalten (Englisch)](review-login.md)
- [SkillPilot ChatGPT-Desktop-Beta: Git-Marktplatz und Updates](openai-personal-marketplace-release.de.md)
- [SkillPilot in Gemini: Integrations-Runbook (kontrollierte Beta)](gemini-integration.md)
- [SkillPilot Claude Connector v1: Release- und Rollback-Runbook](claude-connector-v1-release.de.md)
- [SkillPilot Claude-Git-Marktplatz: Release-Runbook](claude-personal-marketplace-release.de.md)
- [Claude-Marktplatz: Support-Bereitschaft und Incident-Runbook](claude-support-readiness-runbook.de.md)

## Weitere datierte Betriebs- und Release-Nachweise

- [Früherer Claude-Betatest mit gemeinsamem Serverursprung](claude-coach-beta.de.md)

*(Historische Cutover-Notizen, Review-Freeze-Nachweise und Übergangsberichte unten verbleiben als Prüfnachweise in ihrer jeweiligen Originalsprache.)*

</div>

- [Direkter Admin-Zugriff auf die Serverkonfiguration](admin-file-access.md)
- [Vorgehen für Beta-Test und ChatGPT-Veröffentlichung](claude-beta-chatgpt-release-strategy.md)
- [Lernzielbücher: Build und Git-Historienbereinigung](goal-book-build-and-history-cleanup.md)
- [SkillPilot Coach: dauerhafter OpenAI-Origin und koordinierter Cutover](openai-stable-origin.md)
- [ChatGPT-Modernisierung: Übergabe vom 26. Oktober, geprüft am 30. Oktober 2026](chatgpt-plugin-modernisierung-uebergabe-2026-10-26.md)
- [ChatGPT desktop plugin: native CIMD on the existing V1 endpoint](openai-native-cimd.md)
- [OAuth-Clientauthentifizierung: profilweise Abnahme und Betrieb](oauth-client-authentication.md)
- [OAuth: getrennte Hersteller-Arbeitspakete](oauth-provider-followups.md)
- [SkillPilot Coach v1.0.0: retired review freeze and history](openai-plugin-v1-review-freeze.md)
- [ChatGPT beta distribution: historical assessment and unsent drafts](openai-beta-distribution-assessment.md)
- [Demoaufnahme für den aktuellen SkillPilot-Coach-v1-Kandidaten](openai-plugin-v1-demo-video.md)
- [Neue SkillPilot Custom GPTs als befristeter Übergangskanal](openai-custom-gpt-interim.md)
- [SkillPilot Claude Connector v1: one-JVM architecture and service concept](claude-connector-v1-concept.md)
- [SkillPilot Claude Connector v1: developer implementation plan](claude-connector-v1-implementation-plan.md)
- [Persönliche Claude-Konten: Installation und Updates vereinfachen](claude-personal-plugin-update-options.md)
- [Gemini Custom apps: isolierter technischer PoC](gemini-custom-apps-poc.md)

<div data-sp-content-lang="en" markdown>

## Maintenance

- Add deployment runbooks or release-process notes here.
- `cd app && npm run check:docs-indexes` fails if a direct Markdown child of `docs/deploy/` is missing from this index.

</div>

<div data-sp-content-lang="de" markdown>

## Pflegehinweise

- Neue Deployment-Runbooks oder Release-Nachweise hier ergänzen.
- `cd app && npm run check:docs-indexes` schlägt fehl, wenn eine direkte Markdown-Datei unter `docs/deploy/` in diesem Index fehlt.

</div>
