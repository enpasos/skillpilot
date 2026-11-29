# Changelog

## SkillPilot Coach 1.2.2 — ChatGPT beta

- Run an exam like a written test: the whole task at once, one complete submission, and no feedback on a part before it.
- Speak the learner's language and translate learning content of a course in another language faithfully, naming a translated goal title once with its original title.

## SkillPilot Coach 1.2.1 — unpublished beta candidate

- Explain when an active goal can be saved and how to interpret the save status.
- Use the one-click SkillPilot start in the local Windows Codex chat.

## SkillPilot Coach 1.2.0 — ChatGPT beta candidate

- Follow the current Claude coach workflow for explaining, practising and closing a learning goal.
- Use the current unit, practice cards, assessments and authorized completion choices supplied by the SkillPilot backend.
- Package the private beta skill and OAuth connection under the permanent plugin identity.

## SkillPilot Coach 1.1.3 — unpublished neutral candidate

- Prepare the durable `skillpilot-coach` identity and
  `https://mcp-openai.skillpilot.com/mcp` endpoint.
- Keep package SemVer independent of runtime contract major 1, so future
  package major releases retain the same installed plugin identity.
- Package the current coaching instructions, OAuth/CIMD preference and icons.
  New learning sessions start in fresh chats through the SkillPilot WebGUI.
- Prepare separate reproducible Git and directory ZIP exports. Local exports
  establish neither publication nor deployment or host acceptance.
- Preserve the earlier published `skillpilot-coach-v1` releases 1.1.0–1.1.2.
  This new identity does not automatically replace those installations.
