# SkillPilot

**SkillPilot turns Claude into a learning coach: it follows a map of the whole course, saves what you have mastered and shows you what comes next.**

Open source. Start with **Linear Algebra** in English or German, or with the curricula of the **German Gymnasium**.

[**Explore the linear algebra map**](https://skillpilot.com/explorer/93009908-73e0-50ad-823b-4ba5ed0d465c?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1) (no sign-in) · [Start learning](https://skillpilot.com/quickstart/en) · [Documentation](https://enpasos.github.io/skillpilot/) · [Contribute](https://enpasos.github.io/skillpilot/#contribute)

[![A learning session in five steps: Claude explains how to read the components of a vector. The learner solves a problem and gets one sign wrong. The coach explains the slip and asks again. The goal is saved as mastered. The learning map shows the next goal.](docs/readme/learning-session.en.gif)](https://skillpilot.com/quickstart/en)

*Excerpt from a real session with Claude as the coach and a test learner. You learn in Claude’s own chat; the layout here is ours, and waiting time is cut.*

## Why not just chat?

In a plain chat you have to know what to ask next, and nobody keeps track of what you can already do. SkillPilot adds both:

- **A map of the course.** It is made of small learning goals and shows what builds on what. You always see which goals you are ready for.
- **Learning by doing.** The coach explains one step, gives you a problem and checks your answer. A goal counts as mastered once you have shown that you can do it.
- **Progress that stays.** SkillPilot saves your results, so your next chat continues where you stopped.

## What you can learn

### Linear Algebra

A university course in 38 building blocks, from vector arithmetic to eigenvalues and the singular value decomposition, in English and German. Every block explains one idea with examples and ends with its own task.

[![The learning map of Part I: 15 building blocks connected by arrows, from the row and column picture to the four subspaces. The question above the map asks when a linear system has a solution and what all its solutions look like.](docs/readme/linear-algebra-map.en.webp)](https://skillpilot.com/explorer/93009908-73e0-50ad-823b-4ba5ed0d465c?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1)

The course is aligned with [MIT 18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/) and links to Gilbert Strang’s lectures on MIT OpenCourseWare. SkillPilot is not affiliated with MIT, and MIT does not endorse this course.

### German Gymnasium

Mathematics, physics, chemistry, biology and more for German secondary school, in German. The learning goals follow the published curricula of the federal states.

## Get started

You need a Claude Pro account and must be at least 18. The [quickstart](https://skillpilot.com/quickstart/en) takes you from the home page to your first problem. SkillPilot is also available for ChatGPT Desktop as a beta. The [setup guides](https://skillpilot.com/plugins) cover every coach.

## How it works

SkillPilot turns a curriculum into a graph of learning goals. Claude reaches the SkillPilot server through a plugin and the Model Context Protocol (MCP). The server knows the graph and your results and works out which goals are open to you. Claude explains, asks and checks your answers.

| Part | Where to find it |
| --- | --- |
| Skill graphs as JSON | [curricula](curricula) |
| Web app (React, TypeScript) | [app](app) |
| Server (Spring Boot, PostgreSQL) | [backend](backend) |
| Coach plugins | [ai](ai) |
| Concepts, architecture and guides | [Documentation](https://enpasos.github.io/skillpilot/) |

<details>
<summary>Pictures: the idea, the skill graph, the coach and the architecture</summary>

![A comic showing how SkillPilot helps learners find their next learning step](docs/comic1/SkillPilot_Comic.en.jpg)

![From curriculum documents to a connected skill graph](docs/whitepaper/SkillPilotProcess.png)

![The AI coach connects to backend-owned learning state and the skill graph](docs/whitepaper/SkillPilotLearningCoach.png)

![The SkillPilot Cockpit, Core, plugin, AI host, and model](docs/whitepaper/architecture.en.png)

</details>

---

Our software and technical infrastructure are available under [Apache 2.0](LICENSE). Our own skill-landscape content—including curriculum data, tasks, learning cards, curated annotations, educational images, and whitepapers—is available under [CC BY 4.0](LICENSES/CC-BY-4.0.txt), to the extent we can grant the necessary rights. Third-party materials and private user data are not covered by these grants; see the [licensing scope](LICENSING.md).

[Apache 2.0](LICENSE) · [CC BY 4.0](LICENSES/CC-BY-4.0.txt) · [Licensing scope](LICENSING.md) · [Legal](LEGAL.md) · [Security](docs/security/index.md)
