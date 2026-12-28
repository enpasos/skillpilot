# SkillPilot

### Every learner has a next step. Make it visible.

SkillPilot turns a curriculum into an open map of learning goals that build on each other. An AI coach guides you through it, one goal at a time. SkillPilot saves what you have shown you can do and works out which goals you are ready for.

It is open source. Anyone can build and share a map for another curriculum, and different AI coaches can work with it.

[**Explore a learning map**](https://skillpilot.com/explorer/93009908-73e0-50ad-823b-4ba5ed0d465c?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1) (no sign-in) · [Quickstart](https://skillpilot.com/quickstart/en) · [Choose a coach](https://skillpilot.com/plugins) · [Documentation](https://enpasos.github.io/skillpilot/) · [Contribute](#contribute)

[![The whole path to inertial and non-inertial reference frames: 40 learning goals from Year 5 mathematics to upper-school physics, drawn as one bright line with side branches. The label “Next step” moves along the line, and the goals behind it turn green. It stops at describing linear functions, with 32 goals mastered.](docs/readme/learning-path.en.webp)](https://skillpilot.com/path/inertial-and-non-inertial-reference-frames-00245a43)

*An example: 40 learning goals in mathematics and physics lead to inertial frames. The 32 green ones are mastered, so the next step is to describe linear functions. [Open this path](https://skillpilot.com/path/inertial-and-non-inertial-reference-frames-00245a43) without signing in. Every learning goal has one.*

## Why not just chat?

An AI is good at explaining. But in a plain chat it is up to you to know what to learn next and what you can already do. SkillPilot adds:

- **A map of the whole course.** It is made of small learning goals and shows what builds on what. You always see which goals you are ready for.
- **Learning by doing.** The coach explains one step, gives you a problem and checks your answer. A goal counts as mastered once you have shown that you can do it.
- **Progress that stays.** SkillPilot saves the goals you have mastered. Your next chat picks up from there, even with a different coach.

## An example

![A learning session in five steps: The coach explains how to read the components of a vector. The learner solves a problem and gets one sign wrong. The coach explains the slip and asks again. The goal is saved as mastered. The learning map shows the next goal.](docs/readme/learning-session.en.gif)

*Excerpt from a recorded test session in our Linear Algebra course. Claude is the coach, and the learner is simulated. The layout is ours, and waiting time is cut.*

**Real sessions are livelier.** We show a text chat here because it is easy to follow on a page. With Claude, for example, you can talk freely with your coach in voice mode. You can also upload a photo of your handwritten solution, and the coach checks it right away. [This short film](https://skillpilot.com/coaching/en) gives you an impression.

Zoomed out, the first part of that course looks like this. Each building block groups a few learning goals around one idea and ends with its own task. The arrows show what builds on what. [Open the map](https://skillpilot.com/explorer/93009908-73e0-50ad-823b-4ba5ed0d465c?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1) and look around:

[![The learning map of Part I: 15 building blocks connected by arrows, from the row and column picture to the four subspaces. The question above the map asks when a linear system has a solution and what all its solutions look like.](docs/readme/linear-algebra-map.en.webp)](https://skillpilot.com/explorer/93009908-73e0-50ad-823b-4ba5ed0d465c?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1)

## Open to other curricula and coaches

SkillPilot, not the AI, holds the map and your progress and works out the next step. So you can change the coach and keep what you have mastered.

A school curriculum, a university module handbook or a language standard can become a map. [This guide](docs/production-pipelines/skill-graph.md) describes how to build one from its source. AI coaches connect through the open Model Context Protocol (MCP).

What you can use today:

- **Linear Algebra.** A university course in 38 building blocks, in English and German. It is aligned with [MIT 18.06](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/) and links to Gilbert Strang’s lectures on MIT OpenCourseWare. SkillPilot is not affiliated with MIT, and MIT does not endorse this course.
- **German Gymnasium** (academic secondary school). Mathematics, physics, chemistry, biology and economics, based on the curricula of the German federal states.
- **Further curricula.** They range from primary school and languages to medicine and are [still experimental](https://skillpilot.com/curricula).
- **AI coaches.** Claude and ChatGPT Desktop, both in beta. The [setup guides](https://skillpilot.com/plugins) show how to connect them.

## Get started

The [quickstart](https://skillpilot.com/quickstart/en) takes you from the home page to your first problem. Its example is the Linear Algebra course with Claude, so you need a Claude Pro account and must be at least 18. For ChatGPT Desktop, follow the [setup guide](https://skillpilot.com/plugins#chatgpt-desktop).

## How it works

The curriculum becomes a graph of learning goals. The AI coach reaches the SkillPilot server through a plugin. The server knows the graph and your results and works out which goals are open to you. The coach explains, asks and checks your answers.

| Part | Where to find it |
| --- | --- |
| Skill graphs as JSON | [curricula](curricula) |
| Web app (React, TypeScript) | [app](app) |
| Server (Spring Boot, PostgreSQL) | [backend](backend) |
| Coach plugins | [ai](ai) |
| Concepts, architecture and guides | [Documentation](https://enpasos.github.io/skillpilot/) |

<details>
<summary>The idea as a comic, and pictures of the skill graph, the coach and the architecture</summary>

![A comic showing how SkillPilot helps learners find their next learning step](docs/comic1/SkillPilot_Comic.en.jpg)

![From curriculum documents to a connected skill graph](docs/whitepaper/SkillPilotProcess.png)

![The AI coach connects to backend-owned learning state and the skill graph](docs/whitepaper/SkillPilotLearningCoach.png)

![The SkillPilot Cockpit, Core, plugin, AI host, and model](docs/whitepaper/architecture.en.png)

</details>

## Contribute

- **You know a subject or a curriculum?** Work through a map as a learner and tell us what is missing or wrong. You do not need to write code.
- **You are a developer or designer?** Help with the app, the server, the coach plugins or a new curriculum.

[CONTRIBUTING.md](CONTRIBUTING.md) explains both ways.

---

Our software and technical infrastructure are available under [Apache 2.0](LICENSE). Our own skill-landscape content—including curriculum data, tasks, learning cards, curated annotations, educational images, and whitepapers—is available under [CC BY 4.0](LICENSES/CC-BY-4.0.txt), to the extent we can grant the necessary rights. Third-party materials and private user data are not covered by these grants; see the [licensing scope](LICENSING.md).

[Apache 2.0](LICENSE) · [CC BY 4.0](LICENSES/CC-BY-4.0.txt) · [Licensing scope](LICENSING.md) · [Legal](LEGAL.md) · [Security](docs/security/index.md)
