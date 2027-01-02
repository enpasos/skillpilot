## The Foundation: Reviewed Learning Goals and Suitable Materials {#sec:foundation}

Protected data and traceable progress are one side of trust. Equally important is the quality of the goals on which the learning path is built. This section describes the review status achieved, the role of human trials, and the choice of additional materials.

### Current Focus: Gymnasium in Germany {#sec:gymnasium-focus}

SkillPilot’s current development and content focus is **Gymnasium, Germany’s academic secondary school track, across all 16 federal states**. The shared “Gymnasium (DE)” entry provides access to subject-level skill graphs through state-specific mappings and views. Shared competencies are grouped by subject, while differences between state curricula, school stages, and course profiles remain represented. Shared learning goals are therefore maintained once rather than separately for every federal state; subject-specific improvements can benefit all state views built on those goals.

**Six subjects are fully developed: Mathematics, Physics, Chemistry, Biology, Economics, and Politics and Economics.** Each is maintained as a shared subject curriculum with mappings to the federal states and has three shared courses that are not tied to a federal state: up to grade 10, basic course, and advanced course. In every one of these subjects, all three have reached M9, the highest level of machine quality assurance. Other Gymnasium subjects are at varying stages of development and are being expanded gradually.

**Each federal state has views of its own with the learning goals of its curriculum.** In Biology, Economics, and Politics and Economics, they already consist largely of the building blocks of the shared courses. In Mathematics, Physics, and Chemistry, this step is still to come. M9 therefore applies to the shared courses and not automatically to the view of a federal state.

Coverage and quality are reported by subject, year group, and federal state. The [Curriculum Directory](https://skillpilot.com/curricula) and the generated quality status show the current state of the area you choose.

The machine-readable maturity levels range from **M0 to M9**. M0 to M7 examine the parts of a subject: sources, learning routes, learning goals, tasks, and flashcards. M8 and M9 examine the whole. A maturity level always applies only to the precisely named scope and content version.

**M7 completes the review of the individual learning goals.** In addition to continuing to meet M6, every current individual content goal (`curricularAtomic`) must satisfy all five gates:

- **D — Descriptions:** Two independent reviews with resolved decisions.
- **P — Understanding profiles:** Reviewed requirements for what demonstrates understanding of a goal. This is curriculum QA, not a retrospective review of individual chat answers.
- **A — Atomicity:** A subject-specific justification for treating the competence as a single learning goal.
- **M — Memory:** A justified decision on whether any content needs to be memorized and, if so, which content.
- **V — Visualizations:** A subject-specific AI image review of the current image with valid content bindings, or an explicitly permitted subject-specific exception.

What counts is the **intersection of all five gates across the current goal set**, together with passed final validation checks and no open M7 blockers. Evidence is bound to the reviewed content and context; changes may require targeted re-review.

**M8 “The map stands”** goes to a course that is cut completely into building blocks, each with one idea and its own closing task, whose order works, and that an independent reviewer has read from beginning to end.

**M9 “The learning holds”** is awarded to the single block first. For this it has been shown:

- The path leads from existing knowledge to independent application.
- Anyone who leaves out an indispensable part does not pass the closing task.
- Its level has been compared with real published tasks, in upper secondary with Abitur tasks.
- The block has been worked through in chat, with and without AutoPilot.
- It was approved by a reviewer who took no part in building it.

A course reaches M9 when it has M8, this holds for all its blocks, and the path through the whole course has been worked through as well. The [quality report](https://enpasos.github.io/skillpilot/qa-ci/status/curriculum-quality-status/) shows the current level of every course, and the [quality and human-trial concept](https://enpasos.github.io/skillpilot/concept/curriculum-quality-and-human-trial.en/) explains the binding rules.

**M9, too, is machine quality assurance, not human approval.** When a course is worked through, an AI model takes the learner’s role. The level means neither guaranteed freedom from errors nor demonstrated classroom effectiveness.

**How the reviewed goals work in actual learning is tested separately.** **Curriculum Champions** contribute their subject expertise to this process:

- Champions take responsibility for a curriculum or a **clearly scoped topic area**.
- They **work through learning goals themselves** and report errors or unclear content directly on the relevant goal wherever a feedback entry is available.
- Larger, cross-cutting or technical topics, and feedback on other curricula, are collected on GitHub.
- The Champion role is voluntary. Public goal feedback does not require Champion registration or a GitHub account.
- Champion profiles show learning progress and available quality status, not rankings by feedback volume or Issues/PRs.

**Human trials are a separate attribute, not a maturity level.** They can start at the core QA level M5 and do not have to wait for M7. Existing learning progress by an active Champion in the assigned scope, or an explicitly confirmed start, counts as “Human QA in progress,” provided the trial is not paused; the registration date is irrelevant. “Human-tested,” by contrast, requires evidence of a complete run-through, no open blocking findings, and explicit confirmation of completion. A maturity level alone does not meet these conditions.

The QA process covers more than curricula: the SkillPilot AI learning coach is continuously evaluated and improved in ongoing use to keep learning reliable and educationally meaningful across real curricula.

> A clearer learning route can begin with your feedback. Choose a manageable topic area, work through the goals yourself, and report where questions remain. **[Become a Curriculum Champion](https://skillpilot.com/curricula)** and contribute your subject expertise to our shared development work.

### One Goal, Different Approaches: Finding Suitable Materials {#sec:learning-materials}

A clearly described learning goal leaves room for the explanation or exercise that helps each person most. That is why additional materials can be added in SkillPilot.

**One learning goal. Different ways to understand.**

::figure{#fig:learning-materials}

**External learning materials are connected to the curriculum, not built into it.** A separate mapping layer connects explanations, tasks, simulations, and comics to suitable learning goals. The materials remain where they are already published. The shared competence structure remains independent of individual providers and resources.

**Learners choose in SkillPilot which material packages they want to use.** The links then appear at the matching learning goal. Examples are [Physik Libre](https://physikbuch.schule/), PhET simulations, and resources from LEIFIphysik. Each package fits particular learning goals; none covers a whole subject. The mapping is made by SkillPilot and implies no partnership with the providers.

**Idea comics and learning goal books are open to everyone without signing in.** An [idea comic](https://skillpilot.com/comics) explains one basic idea in four pictures and comes with a worksheet to print. In the Cockpit it stands right beside its learning goal, without having to be chosen. A [learning goal book](https://skillpilot.com/lernzielbuch) collects the learning goals of a subject or course, to read in the browser and as a PDF; the PDFs for the Gymnasium subjects are in German. Both are open educational resources under CC BY 4.0.

Selecting materials or switching providers changes neither curricular learning goals nor progress already recorded. The integration is optional; opening a resource is not evidence of competence. Free and paid resources use the same architectural framework. Selecting a resource grants neither additional usage rights nor automatic access to its contents by the AI.

**SkillPilot aims to support the purposeful use of existing educational resources, not take them over.** OER initiatives, publishers, educational portals, and other contributors with relevant expertise should be able to map their materials to suitable learning goals without providing a complete progress-management system themselves. Making open educational resources accessible and helping people actually build skills belong together.

Next, teachers should be able to put together materials that fit their lessons. We are developing mappings and exchange formats with real resources, together with the people who create and use those materials.

*Further reading: [Content integration architecture](https://github.com/enpasos/skillpilot/blob/main/docs/concept/skill-graph/content-integration.en.md).*

### Beyond School {#sec:higher-education}

Two courses show that the approach works beyond school. Both are available in German and English, and both have reached M9:

- **Linear Algebra** is a university course aligned with MIT 18.06 ([MIT OpenCourseWare](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)), not affiliated with MIT. Its texts are written independently and link to the lectures without reproducing their material.
- **Planck’s Radiation Law** is a bonus course after school physics. It leads from the Boltzmann factor to the radiation law.

The repository also contains content for other school types, further higher-education curricula, and CEFR-based language learning. These illustrate how the approach transfers to other settings, but they are not the current development focus.

Bologna/EHEA sets the framework for **outcomes, transparency, recognition, and quality** in higher education. SkillPilot can support these goals, but it does not replace institutional decisions.

- **Learning outcomes / competencies:** Contribution: Make outcomes navigable as a skill graph and progress visible. Limits/prerequisites: Sound modeling, source references, and versioning.
- **Credits/workload (ECTS logic):** Contribution: Support paths, prerequisites, and workload transparency. Limits/prerequisites: **No credit awarding**; rules remain institutional.
- **Recognition/mobility:** Integrity-protected exports support the transfer of documented learning progress. They are not publicly verifiable achievement certificates; recognition remains an institutional process with its own evidence requirements (section 4.2).
- **Quality assurance:** Contribution: Signals about obstacles and paths to inform teaching development. Limits/prerequisites: QA processes and transparent AI rules are required.
