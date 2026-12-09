# SkillPilot OpenAI MCP App prototype

This directory contains the local Node prototype for the **single** SkillPilot
Coach V1 MCP App contract. It is an integration and UI test bed; the production
MCP endpoint is served by the shared Spring Boot process.

## Contract boundary

V1 has exactly one external identity:

- plugin identity: `skillpilot-coach-v1`
- server name: `skillpilot-coach-v1`
- MCP path: `/mcp`
- public origin: `https://mcp-coach-v1.skillpilot.com`
- public endpoint: `https://mcp-coach-v1.skillpilot.com/mcp`

Tool names, schemas, titles, descriptions, and server instructions are one
English protocol catalog. They are not the learner-facing language contract.
The authoritative learner-facing language comes from the SkillPilot session
state (`communicationLocale` in the production V1 contract). Backend payloads
and widget copy are already emitted in that language.

The prototype therefore keeps German and English only as localized demo data
and UI catalogs. They do not create separate MCP endpoints, plugin identities,
OAuth clients, tool names, or release lines.

## Run locally

```bash
cd "ai/openai app"
npm ci
npm test
npm start
```

Local surfaces:

- MCP contract: `http://127.0.0.1:8790/mcp`
- German demo preview: `http://127.0.0.1:8790/preview/de`
- English demo preview: `http://127.0.0.1:8790/preview/en`
- health: `http://127.0.0.1:8790/health`

The preview host adds `x-skillpilot-demo-locale` only to select one local
fixture catalog. This header is a prototype seam, not part of the product MCP
contract and not a replacement for backend-owned session locale.

`/mcp/de` and `/mcp/en` intentionally return 404.

## Layout

```text
server/
  contracts/v1.mjs       the one English V1 MCP contract and tool catalog
  contracts/de.mjs       German demo payload and widget copy only
  contracts/en.mjs       English demo payload and widget copy only
  contracts/index.mjs    exports the contract and localized catalogs
  create-mcp-server.mjs  registers the shared tools and app resource
  app-server.mjs         exposes one /mcp endpoint and local previews
  coach-store.mjs        local persistent demo state
  presentation.mjs       localized demo projections
widget/
  src/                    standards-first MCP Apps bridge and UI
scripts/
  build-widget.mjs       builds localized UI artifacts against shared tools
test/
  protocol.test.mjs      proves endpoint and tool-catalog singularity
```

## Shared prototype tools

The local prototype publishes one unsuffixed catalog:

- `open_skillpilot_coach`
- `choose_skillpilot_path`
- `submit_skillpilot_answer`
- `get_pending_skillpilot_answer`
- `record_skillpilot_evaluation`
- `get_skillpilot_context`

No tool accepts a language or locale argument. The production Spring contract
likewise derives language from the session, never from model-controlled tool
input.

## Widget domain

The one prototype widget origin defaults to
`https://mcp-coach-v1.skillpilot.com`. A local test deployment may override it
with one environment variable:

```bash
SKILLPILOT_WIDGET_DOMAIN=https://example.test npm start
```

It must be an HTTPS origin without path, query, credentials, or fragment.
There are no language-specific widget-domain variables.

## Goal visualization

The goal-visualization widget is one of two independently bound MCP Apps UI
resources and is built from `widget/src/goal-visualization-main.ts`. `npm run
build` copies the exact tested, self-contained artifacts into the Spring
resources. The unpublished V1 draft binds this active content-addressed image
resource only to `render_skillpilot_goal_visualization` through
`ui.resourceUri` plus the ChatGPT compatibility alias
`openai/outputTemplate`. The original version-addressed URI and all previously
advertised hash URIs remain byte-identical, passive resources for provider
caches. The memory-practice launcher binds its own separate active resource;
all ordinary coach tools remain UI-free.

The renderer returns a bounded structured `goalVisualization` projection to
the widget. The widget displays only the approved image after it has loaded;
it does not show the goal text or cockpit link. Bare MCP `ImageContent` is not
used as a visibility contract. Eligibility is derived from SkillPilot session
state and is not gated by `openai/userAgent` or another client-surface hint.

## Flashcard practice

The flashcard component is the second MCP Apps UI resource, built from
`widget/src/memory-card-practice-main.ts` and bound to
`start_skillpilot_memory_practice`. Three properties keep a running practice
usable while the conversation goes on (8 December 2026):

- **Keep in view.** On a loaded practice the component shows one control,
  "Im Blick behalten" / "Keep in view", while the host lists a display mode
  that stays visible beside the conversation. A click asks the host for `pip`
  where it is offered and for `fullscreen` otherwise; the same place then
  offers "Zurück in den Chat" / "Back to the chat". The component requests
  nothing without the learner's click, follows the mode the host grants, and
  does not look at the host's name.
- **Rebuilt instance.** A host may hide the iframe and build it anew later. The
  component restores card, side, ratings, progress and state version from the
  host's widget state whether the tool result arrives through the
  `window.openai` globals, through `openai:set_globals` or as an MCP Apps
  notification, and it writes no state before the learner acts. The state holds
  no card text, no learning session value and no review capability.
- **Refused rating.** When the server refuses a rating because the card is no
  longer due (private result marker
  `_meta.skillpilotMemoryCardError = "CARD_NOT_DUE"`) or because the state
  version is stale, the component records nothing, says so, and reads the due
  cards once at the version the refusal names. Only a successful receipt
  records a rating.

A formula on a card may scroll sideways when it is wider than the card, and
its vertical overflow is cut (`.math-inline` and `.math-display` in
`widget/src/memory-card-practice.css`, 9 December 2026). A browser computes
`overflow-y: auto` for an element that states only `overflow-x: auto`, and a
formula with indices or a fraction then showed a small vertical scroll bar
beside it, which the Product Owner saw in the desktop client. A small
vertical padding keeps the ink of a tall formula inside the clipping edge.

### What the Codex client does with the component

Read on 8 December 2026 from the webview bundle of the Codex VS Code extension
26.51201, which the desktop client shares; not observed in the running desktop
client.

- The thread is a virtualized list. In voice it is rebuilt as a timeline whose
  segments are split and moved while the coach speaks. The component's anchor
  disappears then, and the host sets the iframe to `display:none`. The instance
  and its widget state stay alive.
- After five minutes without a visible anchor the iframe is destroyed. When
  the anchor is back, a new iframe gets the original tool result with `_meta`
  and the stored widget state, through the globals and as MCP Apps
  notifications.
- The widget state is kept in memory only for local Codex threads: it is gone
  after a restart of the app.
- The host offers `inline` and `fullscreen` and refuses `pip`. `fullscreen` is
  a tab in the side panel beside the thread: the same iframe, outside the
  virtualized list, never destroyed for being off-screen.

Observed by the Product Owner in the desktop client on 9 December 2026 (his
report, no recorded trace): with voice on, the card view disappeared again,
"Keep in view" did not keep it usable, and the cards were properly visible
only after he turned voice off. The side panel therefore does not solve
practice during voice. Since that day the start result tells the coach what
its one sentence says in a spoken conversation: the cards are used on the
screen and the learner turns voice off for the practice and can turn it on
again afterwards. The FAQ of the web app carries the same advice (entry
`chatgpt-voice-flashcards`). Whether "Keep in view" helps in a written
conversation is not observed yet.

### Voice in the Codex client

Read on 9 December 2026 from the same extension; not observed in the running
client. The client can replace the prompts named here remotely.

- Voice runs two models. A speech model talks and has two tools: hand a
  request to the agent, or stay silent. The ordinary agent works behind it in
  the same thread. Only the agent sees the skill, the MCP server instructions
  and the tool results.
- The speech model cannot write into the thread. Its only visible text is the
  transcript of what it said. It receives the agent's answer as text and says
  the key point in its own words, so a formula in that answer reaches the chat
  as spoken words.
- When voice starts in an existing thread, the client tells the agent how to
  display exact Markdown during voice. A message written that way appears at
  once as its own block and is rendered like an ordinary answer, mathematics
  included.
- Mathematics is set between `\(` and `\)`, between `\[` and `\]`, between
  double dollar signs and in a `math` code fence. Text between single dollar
  signs is not set.
- A skill body is read by the agent when it decides to use the skill; the text
  of a tool result reaches it with that result. A rule that must hold in every
  turn therefore also stands in the context result (`policies`).

## Product plugin source

The installable V1 plugin source is maintained at
[`../openai plugin/skillpilot-coach-v1`](<../openai plugin/skillpilot-coach-v1/>).
Release snapshots are generated by `scripts/openai_plugin_release.mjs` from
that source and the Spring contract. The Node prototype is not packaged as a
second server or deployed as a separate language app.
