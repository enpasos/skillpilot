# SkillPilot Coach

SkillPilot Coach turns Claude into a learning coach for your SkillPilot
learning record. It works on the curriculum you set up on
<https://skillpilot.com/>: it explains your current learning goal, practises
with you, runs exams and flashcard practice and reports the status of your
learning plan.

SkillPilot, not Claude, decides and stores your progress. The coach saves a
result only through the SkillPilot connector and says that a result is saved
only after SkillPilot has confirmed it. It never invents goals, tasks or
results.

## Who it is for

SkillPilot Coach is for adult learners aged 18 or older who have a SkillPilot
learning record with a Personal Curriculum. You create and change that record
on <https://skillpilot.com/>; Claude coaches what you set up there.

## What you need

- A paid Claude plan that allows plugins and connectors, such as Claude Pro.
  The plugin is not available on Claude Free. On Team and Enterprise plans an
  administrator may first need to allow it.
- The SkillPilot connector at `https://mcp-claude.skillpilot.com/mcp`. It is
  included in this plugin; you connect it once and do not add it by hand.
- A learning session started on skillpilot.com. Each session is valid for
  exactly 24 hours.

## How to start

1. Install SkillPilot Coach in Claude and connect its SkillPilot connector
   once: sign in and approve the connection.
2. Open <https://skillpilot.com/> and choose **Start Learning**. Check your
   learning record and curriculum, choose the **Claude learning coach** and
   select **Start learning with Claude**. On the German page these read
   **Lernen starten**, **Claude-Lerncoach** and **Lernen mit Claude starten**.
3. SkillPilot opens a new chat in Claude on the web with a start message
   already filled in. Review it and send it.

Then say “continue” to go on, “switch to Physics” to change the subject, or
ask what is left for today. [SETUP.md](./SETUP.md) describes every step.

## What the coach does

- It explains your active learning goal, building on what you already know,
  and checks your understanding. When your work shows the goal, the coach
  saves it in SkillPilot and asks before it starts the next topic.
- An exam works like a written test: the coach shows the whole task at once,
  you work alone and hand in once, and only then does it grade your work and
  discuss it. A failed attempt changes nothing and can be repeated.
- Goal images and flashcard practice appear as interactive views in the chat.
- If you follow a learning plan, the coach quotes SkillPilot's status for each
  subject word for word. A plan sets priorities; it never stops you from
  learning more when you ask.
- The coach speaks your language. Learning content written in another language
  is translated faithfully, with formulas, numbers and units unchanged.

## Privacy

Your SkillPilot learning record is pseudonymous. The permanent SkillPilot ID
remains inside SkillPilot and never reaches Claude: Claude receives only a
random learning-session value, valid for exactly 24 hours. Your answers and the
coach's feedback stay in the Claude conversation; SkillPilot receives only
structured learning results. Details:
<https://mcp-claude.skillpilot.com/privacy>.

## If you still have SkillPilot Coach v1

Claude treats SkillPilot Coach as a different plugin from the earlier
**SkillPilot Coach v1** and does not update one to the other. Remove
SkillPilot Coach v1, install SkillPilot Coach and connect its SkillPilot
connector once. Your learning progress stays, because it belongs to your
SkillPilot ID and not to the connection.

## Changes in 1.2.2

This README and the setup guide now describe the plugin for learners. The
coaching is unchanged.

## Links

- SkillPilot: <https://skillpilot.com/>
- Privacy: <https://mcp-claude.skillpilot.com/privacy>
- Terms: <https://skillpilot.com/legal>
- Support: <mailto:support@skillpilot.com>
- Source: <https://github.com/enpasos/skillpilot>

## License

SkillPilot Coach is published by enpasos under the Apache-2.0 license.
