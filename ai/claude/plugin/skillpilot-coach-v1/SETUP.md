# Set up SkillPilot Coach

SkillPilot Coach is for adult learners aged 18 or older with a SkillPilot
learning record. You need a paid Claude plan that allows plugins and
connectors, such as Claude Pro. The plugin is not available on Claude Free. On
Team and Enterprise plans an administrator may first need to allow it.
SkillPilot starts every learning session in Claude on the web.

## 1. Set up your learning record on skillpilot.com

Open <https://skillpilot.com/>, choose **Start Learning** and create or load
your learning record. Choose your curriculum and set up your Personal
Curriculum there. Claude coaches what you set up: changes to your curriculum or
learning plan, and corrections of a saved result, are made on skillpilot.com.

## 2. Install the plugin and connect it once

1. Install **SkillPilot Coach** in Claude and enable it. On skillpilot.com,
   **Set up plugin** in the start step opens SkillPilot's installation guide.
2. In the installed plugin, open **Connectors** → **skillpilot**. If it does
   not say **Connected** yet, select **Connect**, sign in and approve the
   connection.
3. The connection uses OAuth with the `offline_access` scope, so this
   technical connection stays available between chats. It contains
   no learner identity and selects no SkillPilot learning record.

The plugin already includes the SkillPilot connector, so do not add its address
again as a custom connector. If the SkillPilot connector from Claude's
Connectors Directory is also connected with this exact address, both may stay;
Claude exposes one set of tools for the shared server.

## 3. Start a learning session

1. On <https://skillpilot.com/>, choose **Start Learning**, check your
   learning record and curriculum, choose the **Claude learning coach** and
   select **Start learning with Claude**. On the German page these read
   **Lernen starten**, **Claude-Lerncoach** and **Lernen mit Claude starten**.
2. SkillPilot creates a new learning session. Its value begins with `spc_` and
   is valid for exactly 24 hours. The permanent SkillPilot ID remains inside
   SkillPilot and is never sent to Claude.
3. SkillPilot opens a new chat in Claude on the web with the start message
   already filled in. Review it and select **Send**. An English start message
   begins with “Use the SkillPilot Coach skill and continue with my current
   SkillPilot learning context.”, a German one with “Nutze den
   SkillPilot-Coach-Skill und lerne mit meinem aktuellen SkillPilot-Lernkontext
   weiter.”

Keep the start message and your learning chat to yourself. Do not copy the
session value into other chats and do not type it in separately; every
SkillPilot tool call in this chat uses it.

After 24 hours the chat stays readable, but the coach can no longer reach your
learning record. Choose **Start Learning** on skillpilot.com again and begin a
new chat. Connect the plugin's connector again only if Claude says that its
connection is no longer active.

## Learning in the chat

- “Continue” (or “weiter”) continues your current goal or starts the next one.
- “Now Physics” (or “jetzt Physik”) switches to that subject of your plan when
  it has work available.
- “What is left for today?” asks only for the plan status. The coach quotes the
  status text that SkillPilot formulates, word for word, for example
  “Mathematik: Tagesziel 2 von 3 · im Plan”. A reached daily or weekly target
  never stops you from learning more when you ask.
- If you already know a topic, ask which assessments are available. The coach
  offers the current choices by their exact titles and starts the one you
  choose. Asking for information starts nothing and shows no task or solution.
- An exam works like a written test. The coach shows the whole task with all
  its parts at once. You work alone and hand in one complete answer, spoken or
  written; before that, the coach checks or discusses no part and gives no
  hint. If you are stuck, hand in what you have or leave the exam without a
  score. A failed attempt changes nothing and can be repeated.
- Speak or write in the language you prefer. The coach begins in the language
  of your SkillPilot session and switches when you clearly use or ask for
  another one. Goal titles, tasks, cards and solutions written in another
  language are translated faithfully: formulas, numbers, units and the
  numbering of parts stay unchanged.
- When a goal has an image, the coach shows it in the chat. Flashcard practice
  opens as an interactive view in the chat as well.

## What comes from where

The fourteen base MCP tools, the two optional assessment-completion tools and both interactive MCP Apps come from the remote
SkillPilot connector at `https://mcp-claude.skillpilot.com/mcp`. The two MCP
Apps are the goal image and flashcard practice. The Skill provides coaching
instructions only. The plugin contains the coaching Skill and the declaration
of that connector and uses the connector's tools and MCP Apps without copying
their schemas, resources or UI bytes into the plugin package.

## Privacy and your data

- Your SkillPilot learning record is pseudonymous.
- OAuth authorizes only the technical connection. Access to your learning
  record needs the learning session from skillpilot.com as well.
- Your answers and the coach's feedback stay in the Claude conversation.
  SkillPilot receives only structured learning results, such as a passed goal.
- Disconnecting the connector ends the technical connection; your learning
  record and your SkillPilot ID stay unchanged.
- Details are in the privacy notice at
  <https://mcp-claude.skillpilot.com/privacy>. Anthropic's terms and privacy
  policy apply to your Claude account and conversations.

## If something does not work

- The coach reports no current learning session: start a new one on
  <https://skillpilot.com/>.
- There is no learning record or curriculum yet: set it up on
  <https://skillpilot.com/>, then start a new learning session.
- You still have **SkillPilot Coach v1** installed: remove it, install
  SkillPilot Coach and connect its SkillPilot connector once. Your learning
  progress stays, because it belongs to your SkillPilot ID and not to the
  connection.
- For anything else, write to <mailto:support@skillpilot.com>.
