# SkillPilot Claude Marketplace

**SkillPilot Coach · Version 1.2.2** provides curriculum-grounded learning
coaching for Claude. This Marketplace export matches the exact 1.2.2
SkillPilot download artifact. Repository publication, installation and actual
learning behavior in individual Claude accounts are checked separately.

### In version 1.2.2

The plugin's README and setup guide are rewritten for learners and for the
directory listing: what the coach does, who it is for, what it needs and how
to start a learning session. The plugin and this Marketplace name the
publisher simply as enpasos. Name, connector address and coaching are
unchanged, and the connection stays as it is. Claude updates an installed
SkillPilot Coach to this version in the ordinary way.

### SkillPilot Coach v1

The plugin is called **SkillPilot Coach**, and its connector has one
permanent address. Claude treats SkillPilot Coach as a different plugin from
the earlier **SkillPilot Coach v1** and does not update SkillPilot Coach v1
to it. If you still have SkillPilot Coach v1 installed, remove it, install
SkillPilot Coach and connect its SkillPilot connector once. Your learning
progress stays, because it belongs to your SkillPilot ID and not to the
connection. The connector address of SkillPilot Coach v1 no longer answers,
so that earlier plugin cannot connect any more.

### Exams and language

An exam works like a written test. The coach presents the whole task at once,
you work on it alone and hand in one complete answer. Before that, the coach
checks or discusses no part; a partial answer is only acknowledged. The coach
speaks your language. Learning content of a course in another language is
translated faithfully, and a translated goal title is named once with its
original.

### Learning units

When you choose a learning unit, the coach can introduce its guiding question
and explain what you will learn. Ask for an example, describe what you
already know, practice the unit’s flashcards, or ask to try an available
assessment. Opening a unit on the learning map lets you explore it. You choose
when to start working on a goal with the coach.

### Learning and assessments

- Ask to try the assessment for the unit you are working on. The coach uses
  the choices SkillPilot offers for your learning context. You can also open
  the assessment from its goal on the learning map.
- You can return to learning during an unfinished attempt. A passed
  assessment records what its task and scoring criteria establish. The
  learning plan can credit the relevant goals within that section. To see
  those goals suggested again, choose **Keep credited goals in my plan** in
  the cockpit settings. You can also choose any of those goals yourself.

- The coach quotes SkillPilot's plan status word for word, exactly as the
  SkillPilot cockpit shows it: one line per subject with its daily or weekly
  target and any backlog or work ahead.
- Plans guide and prioritize; they never prevent explicitly requested learning.
- Continue reachable open curriculum goals beyond quotas, plan dates or backlog.
- After reaching the period target, use remaining backlog as a pressure-free catch-up option.
- Exam instructions are included in the coaching Skill; only Verified Recall
  loads a separate workflow when needed.
- The coach presents the exam task first and requests protected evaluation only
  after a complete submission, using the actual tool schema.
- When the work demonstrates every aspect of an ordinary goal, the coach stops
  assessing, saves mastery immediately and confirms the save before offering
  the next topic. It waits for your agreement before starting new content.
- If evidence is still missing, the coach checks that specific aspect instead
  of offering mastery or a mastered next topic. A decision based on unchanged
  work is not reversed merely by further reflection.
- You can ask questions, pause or stay for optional practice after mastery;
  this does not reopen the saved result.
- Goal images use the updated SkillPilot renderer, including when a learner
  agrees to continue to the next goal. Visible client behavior is checked
  separately in Claude Web.
- A failed exam still receives its score, feedback and solution discussion,
  without storing a failed learning result. Private deliberation stays out of
  learner-facing text and speech, including voice mode.
- Your answers, assessments and feedback stay in the Claude conversation;
  SkillPilot receives only structured learning results.

## Install in Claude

Plugins require a paid Claude plan, and SkillPilot's Claude integration is for
adults aged 18 or older. In Claude, open **Customize → Plugins**.
Under **Personal plugins**, choose **+ → Add marketplace → Add from a
repository** and enter:

```text
https://github.com/enpasos/skillpilot-claude-marketplace
```

Open the new **SkillPilot Marketplace**, select **SkillPilot Coach**, and
choose **Install**. Connect the SkillPilot connector included in the plugin
when Claude asks you to do so. Do not add a second custom connector or enter an
MCP URL manually.

Then return to <https://skillpilot.com/> and start each new learning session
there through the established SkillPilot handoff.

The coach reports SkillPilot's plan status and helps you continue learning. Say
“continue” or “switch to Physics” to move on naturally. Goals completed from an
earlier backlog also count toward the current target; further work is voluntary.

If **SkillPilot Coach v1** or an uploaded SkillPilot plugin is already
installed, remove only that earlier SkillPilot plugin before installing this
marketplace version. Do not remove unrelated plugins or separately installed
connectors.

## Updates

Claude can deliver **automatic updates** to plugins installed from this
marketplace. During an earlier beta release, automatic updates were already
observed in two Claude accounts.
An upload-only installation is not the same as a marketplace installation.
An update never turns SkillPilot Coach v1 into SkillPilot Coach: the new name
makes it a separate plugin, which you install once yourself.

Update timing and available synchronization controls can vary by Claude client.
After installing or updating, check that your installed plugin shows **1.2.2**,
then start a fresh learning session from SkillPilot. If an update has not
arrived, use the refresh control where available or contact
<support@skillpilot.com>.

Verification of this version in individual clients remains separate from publication.
Check the installed version in your account before starting a new learning session.

## About this beta

This personal marketplace is published independently by SkillPilot; it is not
reviewed, endorsed, curated, or verified by Anthropic. The eight packaged plugin
files match the prepared 1.2.2 direct-install candidate byte for byte.
For supported clients, setup and the security boundary, see the
[plugin README](./plugins/skillpilot-coach/README.md) and
[setup guide](./plugins/skillpilot-coach/SETUP.md).

Those packaged documents retain their canonical pre-publication snapshot;
their preparation-time release notes are not a live availability indicator.
This Marketplace export contains **1.2.2**, matching the exact SkillPilot download
artifact. Repository publication alone will not prove that an
installed Claude account has updated.

Technical installation ID: `skillpilot-coach@skillpilot-marketplace`.

## Trust and support

- Homepage: <https://skillpilot.com>
- SkillPilot privacy policy (DE/EN): <https://skillpilot.com/privacy>
- Claude connector privacy notice (DE/EN):
  <https://mcp-claude.skillpilot.com/privacy>
- SkillPilot terms: <https://skillpilot.com/legal>
- Anthropic Consumer Terms: <https://www.anthropic.com/legal/consumer-terms>
- Anthropic Privacy Policy: <https://www.anthropic.com/legal/privacy>
- Support: <support@skillpilot.com>
- License: Apache-2.0

SkillPilot's terms govern the SkillPilot service. The Claude account,
conversations, and provider-side processing are third-party services governed
separately by Anthropic's Consumer Terms and Privacy Policy.

This repository is generated from the reviewed SkillPilot source. It must not
contain credentials, learner data, sessions, protected answers, build tooling,
or internal release evidence.
