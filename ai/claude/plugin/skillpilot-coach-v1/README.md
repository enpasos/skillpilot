# SkillPilot Coach

SkillPilot Coach is the public-plugin candidate for curriculum-grounded
SkillPilot learning coaching. Its product scope is limited to eligible paid
Claude Chat on the Web. Version 1.2.0 is the sole current replacement
candidate. Local preparation does not establish deployment, Marketplace
publication or real-client acceptance. The published 1.1.16 Marketplace
package and website download remain immutable; older packages are not a
fallback for testing this candidate.

Claude Pro Android chat remains the goal but is deferred: it is not claimed
for the first submission and will be tried later on a real device, with its
own acceptance record (Product Owner, 28 November 2026). Earlier
direct-install packages were demonstrated in paid Claude Web chat, and the
Product Owner used an earlier account-level direct installation with a Claude
Pro account in the native Claude app on Android. Those observations are
history and do not transfer to the 1.2.0 candidate. Exact-candidate
direct-install and public-listing installation in paid Claude Web chat remain
pending until they are verified for 1.2.0. iOS, Claude Desktop Chat, Cowork
and public Claude Code remain outside this candidate's claims.

## Install and start

1. During the approved pilot, install and enable the supplied **SkillPilot
   Coach** package for an eligible paid Claude account. After publication,
   use the official listing and verify that a fresh listing installation on
   the same account reaches paid Claude Web chat.
2. Connect the bundled **SkillPilot** connector through its OAuth flow.
3. Start every learning session at <https://skillpilot.com/>. There you choose
   the SkillPilot ID and Personal Curriculum that should be used, and then
   explicitly select **Mit Claude starten**.
4. SkillPilot opens the current Claude Web handoff with a fresh start message.
   Review and send it.

The first-party start creates an opaque `spc_...` learning-session value that
is valid for exactly 24 hours. The permanent SkillPilot ID remains inside
SkillPilot and is not copied into Claude. See [SETUP.md](./SETUP.md) for the
complete installation and security boundary.

## Changes in 1.2.0

Version 1.2.0 changes the plugin's name and the address of its connector. The
coaching is unchanged.

The plugin is now called SkillPilot Coach (`skillpilot-coach`). Claude treats
it as a new plugin and does not update an installed **SkillPilot Coach v1**
(`skillpilot-coach-v1`) to it. Remove that earlier plugin, install this one and
connect its SkillPilot connector once. Learning progress stays, because it
belongs to the SkillPilot ID and not to the connection.

The connector has one permanent address,
`https://mcp-claude.skillpilot.com/mcp`. The earlier address
`https://mcp-claude-v1.skillpilot.com/mcp` is no alias of it: from the cutover
on it no longer answers, and packages up to 1.1.16 stop working.

Version 1.2.0 retains the two rules of 1.1.16 for exams and for the
conversation language. An exam runs like a written test. The coach presents the whole task with all
its parts at once. The learner works alone and hands in once: before that, the
coach checks, confirms or discusses no part, even on request, and gives no
hint. For a partial submission it only acknowledges receipt and asks whether
more follows. A learner who is stuck may hand in what they have or leave the
exam without a score. Feedback on single points follows the evaluation.

The coach speaks the learner's language. It begins in the session language
and switches only when the learner clearly uses or asks for another one. A
course may be written in another language than the conversation: the coach
then translates goal titles, tasks, cards and solutions faithfully. Formulas,
numbers, units and the numbering of parts stay unchanged, and nothing is
added, omitted or simplified. A translated goal title is named once with its
original title in parentheses. The backend's plan status is quoted verbatim
and translated faithfully only for another conversation language. The Claude
connector's server instructions and exam context carry the same two rules in
the current backend source; test this candidate against a backend that
includes them.

## Package boundary

The plugin contains the SkillPilot coaching Skill and one declaration for the
remote SkillPilot connector. The fourteen base MCP tools, the two optional assessment-completion tools and both interactive MCP Apps
come from that connector; the plugin does not duplicate their schemas,
resources, or UI bytes.

Version 1.2.0 retains the immediate explanation of a new concept in an ordinary
understanding goal, building on what the learner already knows. Questions,
restating an idea and optional practice remain available; evidence and exam
rules still apply. Use this candidate with the updated local Claude backend.
The historical Connector Directory baseline is retained unchanged; focused
backend contract tests validate the updated server guidance separately.

In a learning unit the coach uses its opening question, learning promise and relevant prerequisites. Individual evidence and section-specific planning credit guide the conversation. Learners can practise a credited goal on request and choose separately whether to include such goals in their plan.

Version 1.2.0 retains deliberate assessment-shortcut entry from the coach. Ask which
assessments are available; the coach offers only current reviewed choices by
their exact titles. An explicit choice starts the assessment in the same
learning session without preliminary section selection. Inspection starts
nothing and reveals no task or solution. Section-specific waived preparation
never becomes global mastery. These optional tools require the current server
contract. Learners can return to the regular learning path during an attempt.

Version 1.2.0 retains the evidence check before reporting task or goal completion. It
keeps internal assessment deliberation out of learner-facing text and speech.
For an ordinary goal or a passed exam, the coach decides privately from the
learner's work and saves demonstrated mastery immediately. After the write is
confirmed, it says the goal is mastered and saved, offers the next topic if
available, and waits for the learner's answer before starting it. If no next
action exists, it offers a fitting close. It never offers mastery
as a choice before the evidence is sufficient. A learner who wants to stay may
ask questions or practice without reversing the saved result. A failed exam
does not change mastery and may be repeated. A plan
guides and prioritizes; it must never prevent explicitly requested learning.
The Skill owns the common coaching flow and the complete exam procedure inline;
task and goal closure and Verified Recall use conditional references. Load the
closure reference whenever a learner may finish a task or goal. Starting an exam requires
neither a separate Skill invocation nor an evaluation-material load. Protected
evaluation is requested only after a complete submission, using the current
tool schema without write-only arguments. Local regression checks do not establish
successful execution in a user's Claude account.

The retained 1.1.4 privacy correction deliberately removes assessment prose from tool
inputs. Claude judges the work privately and writes concise feedback in the
chat. Mastery calls carry only the structured completion decision; Verified
Recall carries only the required card identifiers and pass/fail results, never
answers, reasoning, `workFeedback`, `outcomeFeedback` or Recall `feedback`.
This is an intentional input-contract contraction, not backward compatibility.
Use the corrected backend together with refreshed connector tools and this
plugin version. Old cached inputs are rejected; they must not be reintroduced
to make an old installation work. OAuth, learner-session, tool identity and
backend-owned progression boundaries remain unchanged.

Version 1.2.0 keeps the chat plan-first with a compact plan status formulated by
the backend. Claude quotes `learningPlanToday.text` verbatim and adds no counts
or judgement of its own, for example:
“Mathematik: Tagesziel 2 von 3 · im Plan” and
“Physik: Heute kein Tagesziel · 2 Lernziele im Rückstand”. The active learning
goal is announced separately, once, when teaching begins. The backend merges all plans of a subject, evaluates the
learner's chosen day or week basis, formulates the text in the session language
and names unevaluable plans instead of reporting them as zero. The same text
appears in the SkillPilot cockpit. Automatic continuation stops when the period
targets are reached; further learning follows an explicit learner request and is
celebrated as voluntary extra work. If backlog remains, the coach offers a
pressure-free chance to catch up with one next open goal, while pausing stays
possible. Without backlog, it offers voluntary continuation or a pause.
Zero daily quota, an empty backlog, future plan dates or an exhausted plan never
block explicitly requested learning. The backend continues an active unmastered
goal or selects a reachable open target from the Personal Curriculum, preserving
prerequisites and the learner's current authorized choices. Only completion of
the whole Personal Curriculum ends its learning content; temporary blockers
must not be presented as completion.
Continue or resume the backend-selected goal without requiring a Web-app
button. Existing plan dates, base tools and learner-session boundaries
remain in place.
An explicit request such as “switch to Physics” changes the current planned
subject through the connector while every valid subject plan continues to
contribute to the day's requirements. The backend parks an unfinished goal and
selects a reachable open goal for the requested subject without exposing plan or goal
identifiers.

Within a valid learning session, the learner can simply return to the chat and
say “weiter” or “now Physics”. Claude starts the next concrete explanation or
task and repeats the plan status only after a status-relevant change. A status question reports the
plan without changing the current subject. After an ordinary goal or Verified
Recall finishes, Claude uses the refreshed progress and backend-selected
successor. When the period targets are reached, it celebrates them;
this does not mean that the entire plan or all remaining backlog is complete.
Blocked or unavailable work is not presented as completed.

When teaching a goal with an approved visualization, the coach requests that
goal's image using the current context. After a mastered goal, it waits for the
learner to choose continuation before requesting the successor's image. The
image must be checked in the Claude chat; a successful renderer response alone
does not prove that the learner saw it.

SkillPilot Coach does not claim support for Claude Free, iOS, installation
from inside the Android app, Claude Desktop Chat, Cowork, hooks, subagents, or
public Claude Code. Those surfaces require their own acceptance evidence and a
later reviewed release before SkillPilot can advertise them.

The historical direct-install observations are not evidence for 1.2.0 or for
a public listing. Submission readiness requires the paid Claude Web acceptance
and the other release gates of this candidate. Both listings, the SkillPilot
connector and this plugin, go through Anthropic's developer portal at
<https://claude.ai/directory/manage>, where any paid Claude plan can submit;
nothing has been submitted. Public-listing reach remains a publication
verification, not a circular pre-submission requirement.

## Public information

- Product: <https://skillpilot.com/>
- Privacy: <https://mcp-claude.skillpilot.com/privacy>
- Terms: <https://skillpilot.com/legal>
- Support: <mailto:support@skillpilot.com>
- Source: <https://github.com/enpasos/skillpilot>
- Anthropic submission documentation: <https://claude.com/docs/plugins/submit>
- Anthropic plugin overview: <https://claude.com/docs/plugins/overview>
