# SkillPilot Whitepaper (EN)
**Version:** 1.1.0 · **Project:** SkillPilot · *Some illustrations are AI-generated.*

---

**Knowledge you can build on. One learning goal at a time.**

Every learner has a next step. SkillPilot makes it visible: on a learning map where each goal builds on the foundations it needs, and with an AI coach that guides you there in conversation.

For Germany’s Gymnasium, across all 16 federal states, Mathematics, Physics, Chemistry, Biology, Economics, and Politics and Economics are fully developed. Two courses go beyond school.

![A learner works with the coach on her phone; a house of learning-goal building blocks illustrates solid progress in Mathematics and Physics](learning-house.webp)

Like a well-built house, each building block you understand supports what comes next. The coach guides you – the learning achievements are your own.

## Summary

**High educational expectations and individual support belong together.** SkillPilot turns existing curricula into a personal learning map. It connects three questions: What should I learn, which foundations do I need, and which step is within reach now? Expectations remain high; support follows the learner’s recorded progress.

The foundation is the **applicable curricula**, such as state curricula, module handbooks, or language standards. The **skill graph** derived from them connects specific learning goals to their prerequisites. In the web interface, learners select the scope that matches their educational context and subjects. These connections already cross subject boundaries: Physics goals build on the mathematical foundations they need (section 3.1).

**The coach supports work on the next goal; SkillPilot records progress.** The AI explains, offers hints, and discusses learners’ own attempts at a solution. SkillPilot manages learning state and determines which goals are reachable next. A **learning plan** adds a daily or weekly workload. It shows backlog or work ahead separately for each subject, turning the curriculum into manageable everyday learning (sections 3.2–3.4).

**A course is made of building blocks.** Each block teaches one idea and ends with its own closing task. Each of the six Gymnasium subjects has three shared courses that are not tied to a federal state: up to grade 10, basic course, and advanced course. They are built entirely from building blocks and have passed every level of machine quality assurance up to M9. Whether they prove themselves with real learners can only be shown by trials with people, which are reported separately (section 5.1).

**Additional materials** such as explanations, simulations, exercises, and idea comics can be added to the learning goals. The learning path works without them, too (section 5.2).

The [5-minute quickstart](https://skillpilot.com/quickstart/en) explains how to try SkillPilot. Section 6 describes access through Claude and ChatGPT and what each requires.

---

## 1. The Challenge: From a Shared Curriculum to an Individual Learning Path

Education follows curricula defined by the state or through **accreditation**. In practice, however, there is a gap between the curriculum and learners’ actual starting points:

- Learners **do not start at the same point** (prior knowledge, pace, gaps).
- Teachers still have to guide **many people in parallel**, often in large cohorts.
- Learning goals usually exist **as text**, but not as a **navigable structure** with dependencies and sensible next steps.

This leaves some learners overwhelmed and others bored, while making it laborious to track learning progress and next steps accurately.

**A shared curriculum. Your own learning path.**

![The idea behind SkillPilot: a shared curriculum, individual learning paths](comic-curriculum.en.webp)

The goals remain ambitious; the support adapts to each learner’s starting point.

**When learners struggle, the guiding principle is to improve support rather than lower expectations prematurely.** SkillPilot connects the shared curriculum to individual learning progress: instead of “Calculus is still difficult,” it becomes clear which specific abilities are documented, which foundations are missing, and which step is available next. Teachers retain responsibility for teaching and assessment.

---

## 2. The Division of Responsibilities: AI Explains, SkillPilot Manages Learning State

**The AI learning coach supports the dialogue; SkillPilot manages the learning path.** They have different responsibilities and work with the same learning goals.

Language-based AI can explain concepts, formulate tasks, discuss solutions, and respond to questions in natural language. In a learning dialogue, it offers different approaches to a topic and adapts explanations to the learner’s responses.

Reliable learning guidance also needs an authoritative foundation: which goals belong to the curriculum, which prerequisites are met, and which progress has been recorded? SkillPilot manages these facts and rules in the backend.

The learning coach accesses these **authoritative backend rules** through defined tools. SkillPilot calculates reachable learning goals and plan status, checks permitted state changes, and stores confirmed progress. Subject-specific assessment in the dialogue remains an AI judgment and can contain errors; technical validation of a state change is not independent proof that a solution is correct.

**Shared preparation, individual learning support:** The skill landscape is built before use, reviewed under defined quality procedures, and maintained continuously (section 5.1). Particularly capable AI systems can help with the demanding work of interpreting curricula. This reusable work benefits all learners. The AI used for the subsequent learning dialogue need not be the same; it must meet the subject-matter, pedagogical, and technical requirements for learning guidance.

The **plugin and adapter architecture decouples the subject-matter core from any particular AI provider**. Provider adapters expose tools through the **Model Context Protocol (MCP)**. A new AI integration must, among other things, load coach instructions, call tools reliably, handle authentication and learning sessions securely, and display the required images and flashcards. MCP standardizes tool access but does not guarantee these capabilities. Authoritative decisions about learning state, permissions, and navigation remain in the shared SkillPilot core; each specific integration is tested separately.

**The goal is freedom to choose among suitable AI environments.** In the future, this could include AI running locally on a learner’s own device, provided it has the required capabilities and a validated integration. Today’s access through Claude and ChatGPT is a concrete starting point, not a permanent architectural commitment to particular providers. This does not imply that a local learning-coach integration is already available.

---

## 3. The Product: How SkillPilot Works

Everyday learning brings four steps together: **choose a reachable goal, work on it, record progress, and plan further learning.** The following sections trace this path from the Personal Curriculum to the daily or weekly workload.

### 3.1 From Curriculum to the Next Learning Goal

The official curriculum sets the requirements. SkillPilot translates them into specific learning goals and prerequisites. This learning map, the selected personal scope, and recorded progress determine which goals are reachable next.

![The Physics Cockpit with 216 of 418 learning goals complete. The outline is on the left, lower secondary is almost entirely green. The highlighted introduction on the right shows a blue cart beside a tape measure and the “Start Learning” button.](current-cockpit.en.webp)

*Example data: 216 of 418 Physics goals are already complete. Upper secondary begins with the question of how far the cart could have travelled even though it is back at the same mark.*

#### From Curriculum to Learning Map

Curricula, module handbooks, and standards provide the authoritative requirements. The learning goals derived from them remain linked to their sources, sections, and versions. The **skill graph** makes these requirements actionable:

- **Learning goals and topics:** Individual, assessable abilities form atomic goals. Clusters group them into broader topics or modules.
- **Prerequisites (`requires`):** A goal refers to the foundations it needs.
- **Composition (`contains`):** A topic refers to the learning goals it includes.

This creates several possible learning paths rather than one fixed sequence. Formal checks safeguard the structure, for example against cycles. Content quality assurance also checks whether goals are correct in their subject and their prerequisites make educational sense (section 5.1). The [graph definition](https://enpasos.github.io/skillpilot/concept/skill-graph/graph-definition/) explains the formal model; changes are versioned and reviewed (section 6).

A course is made of **building blocks**. A building block is a learning unit that teaches one idea, holds at most eight learning goals, and ends with its own closing task. Blocks that share a larger question form a folder. At its end stands a task that connects them. School stages, grades, and half-years only order the course in time.

The **learning map** shows the course unit by unit, from the subject through school stage, grade, and topic area down to the individual goal. A subject and some topics begin with an introduction: it shows what lies ahead and what it is good for. The learning goals follow, and then the tasks in which learners apply what they have learned on their own. The arrows lead from preparation to application. “Explore the learning map” on the [start page](https://skillpilot.com) opens the map without signing in.

![Learning map of the folder “Predicting motion from measurements”: an introduction, three building blocks, and a connecting assessment, linked by arrows. The introduction is checked off, and one of three goals in the first block is complete.](learning-map-unit.en.webp)

*The folder “Predicting motion from measurements” on the learning map, with example data a few learning steps after the Cockpit above: the introduction is complete and the first building block has begun. At the end stands a task that connects the blocks.*

Each of the six fully developed subjects is cut once into building blocks, as a shared course. Anyone who learns by the curriculum of a federal state gets the learning goals that curriculum requires, in its own order in time, for example for the eight-year or nine-year track (section 5.1). Whether an individual goal still lacks a foundation always follows from its subject prerequisites.

#### Cross-Subject Prerequisites: Mathematics and Physics

**The learning map already connects Mathematics and Physics through specific `requires` links.** For example, the Physics goal “Uniform Motion and Velocity” requires “Measure Motions and Represent Them in a Time-Position Graph” and also the Mathematics goal “Describe linear functions”. Selecting a goal on the learning map shows at the edges what it needs from other units and where it is needed later.

![Learning map of the building block “Uniform motion on a position–time graph” with the goal “Uniform Motion and Velocity” selected. On the left, “Needs from other units” lists “Describe linear functions”; on the right, “Needed in other units” lists later building blocks.](learning-map-connections.en.webp)

*The first building block from the inside: two learning goals and the closing task “The mark on the paper tape”. On the left is the prerequisite from Mathematics; on the right are building blocks that need the selected goal later. “Whole path to here” shows all the learning goals that lead to it.*

The mathematical foundations retain their own learning-goal IDs and previously recorded progress. SkillPilot can therefore take that progress into account when learning Physics too. The personal selection also includes the prerequisites it needs. A mathematical foundation can therefore belong to learning Physics without selecting the entire Mathematics curriculum.

#### Four Levels of Personalization

The shared learning map becomes a personal learning path. SkillPilot distinguishes the lasting scope, the current step, and progress already achieved:

1. **Base Curriculum (Level 1):** The selected base curriculum, such as “Gymnasium (DE),” provides the available learning goals.
2. **Personal Curriculum (Level 2):** Federal state, school stage, subjects, and, where applicable, duration and course model determine the personal learning scope. Choosing “All federal states” means learning with the shared course. This selection is made in the SkillPilot web app, not in the coach chat.
3. **Learning Focus and Active Goal (Level 3):** A temporarily selected subset and exactly one current learning goal guide the ongoing work. The coach uses the options offered by the backend. Widening the focus requires consent; within confirmed plan-guided or autopilot learning, the next permitted goal can be selected automatically.
4. **Learning Progress / Mastery (Level 4):** Progress is stored against stable learning-goal IDs and is retained when the view or focus changes.

A subject-specific **composition view** arranges the shared goals for the selected educational context. The selected subject goals and their necessary prerequisites form the personal learning scope. An open lower-secondary foundation needed for an upper-secondary goal, or a mathematical foundation needed for Physics, requires an accessible place to learn within that scope and counts toward progress and completion. The subject role `prerequisiteOnly` identifies its preparatory purpose; it neither certifies mastery nor removes the foundation from the learning scope.

Foundations already achieved remain included as fulfilled. Changing school stage, choosing a new focus, or adding a cross-subject link creates no new evidence of competence. Unrelated topics from another subject do not enter the scope merely because one of its goals is needed.

#### Frontier: Which Goals Are Reachable Now

The backend calculates the **frontier** from the scope, current focus, and recorded progress: open goals whose effective prerequisites are met in the selected mode. Normal mode considers prerequisites within the focus; optional **Strict Mode** checks them globally. A narrower focus changes neither the lasting personal scope nor previously stored results.

This selection guides the coach’s regular learning recommendations. It reflects the recorded state and is not a psychological assessment of an individual’s learning potential. Offered assessments also have a direct entry route (section 3.3).

### 3.2 Learning Through Dialogue and Recording Progress

**Think for yourself. Get support. Explain it yourself.**

![A student develops her solution: first the problem sketch, then her own attempt with a hint from the coach, finally an explanation to a classmate](learning-moment.webp)

The moment of understanding belongs to the learner.

The **SkillPilot Learning Coach** supports work on the selected goal. It can explain a new concept, illustrate it with an example, answer a question, or offer a suitable exercise. It receives the current learning scope, frontier, and permitted transitions from the backend. Learners can ask for an initial explanation, follow up with questions, or discuss a case of their own. **They still do their own thinking**: for example, explaining an idea in their own words, developing a sketch, or solving a task with paper and pencil and discussing the feedback. AI should support the necessary effort effectively, not replace it.

#### Making Understanding Visible

When introducing a concept, the coach can build on what the learner already knows. For instantaneous speed, the coach might ask what a bicycle speedometer shows during a ride. Someone encountering the idea for the first time gets an explanation using that example. The learner can then describe in their own words how the reading differs from the average over the whole ride. A sketch, a question or a further task can bring out what is still unclear. This use of the **Feynman technique** helps the coach decide what to explain next. In an announced assessment, the learner’s independent work is judged against the criteria for the task.

#### Mastery: Recording Achieved Progress

Work on a task provides evidence of whether a learning goal has been understood. For ordinary learning goals, the coach makes a completion decision under the applicable evidence rules; SkillPilot checks and stores the permitted state change. The Cockpit shows the recorded progress, which is taken into account when selecting further learning goals.

This learning state is called **mastery**. Each learning goal has one outcome: achieved or not yet achieved. Assessment goals follow the same rule; a passed goal needs no additional qualification. Percentages for broader topics are weighted aggregates of achieved goals, not partial grades for individual goals. Orientation and memorization have their own completion rules (section 3.3).

The stored learning state remains separate from complete dialogues and additional artifacts. A passed closing task or assessment can credit the learning goals it covers as complete. This credit is not an additional observed individual performance and does not store a mastery success of its own. A regular learning goal that neither an assessment nor a card deck covers must be achieved itself. Institutions may require evidence outside the learning-goal state; this does not create a second outcome per goal in SkillPilot.

#### A Short Path from Feedback to Improvement

Does an explanation miss the point, is an exercise unclear, or does the coach behave differently than expected? **For supported subject-matter learning goals, you can give feedback directly in the Cockpit; the current goal is already linked to the feedback.** The feedback is critically reviewed during the next revision and considered for appropriate corrections. Learning experiences reach the place where the content and coaching can be improved. You do not need to be a Curriculum Champion to contribute. Please describe the specific problem without including private details or the full learning chat.

#### Learning Velocity

Learning Velocity shows how many **atomic goals** are newly recorded as mastered per week. It is an indicator of progress over time, not a measure of intelligence or a fixed trait of a child; learning goals can also require different amounts of effort. When new abilities become apparent after a longer initial learning phase, further steps can become available. **Recorded learning progress determines the next step — it is not a judgment of a child’s potential.** An earlier pace does not limit subsequent learning.

### 3.3 Understanding, Memorizing, and Applying Independently

The path to a learning goal depends on what needs to be learned. SkillPilot combines different forms of learning:

- **Understanding:** The coach explains concepts, supports learners’ own attempts at a solution, and asks for reasoning.
- **Memorization:** Vocabulary, notation, or selected formulas are reviewed as needed.
- **Independent application:** Practice and assessment tasks require independent work, for example on paper followed by a photo upload. The coach discusses and assesses solutions according to the requirements of each task.

A **building block** connects these forms of learning, as the learning map in section 3.1 shows: learners work through the learning goals in conversation with the coach, and the closing task requires independent application. Flashcards for a learning goal are added once that goal is complete. Prerequisites and the current learning state determine the next permitted step; there is no rigid sequence.

**Orientation** comes at the beginning of a subject and of some topics. An introduction shows what this part of the curriculum is about and what it is good for, and it is meant to spark curiosity. In the Cockpit in section 3.1 it asks how far a cart could have travelled when it is back at the same mark. An introduction does not test subject knowledge and fixes no direction: all the topic areas it names are learned. For this goal type, the existing mastery state means completed orientation, not subject mastery; no additional completion marker is stored.

For content that needs to be memorized, **spaced repetition** complements work with explanations and tasks: the flashcard system (SRS) schedules when cards are reviewed, while the skill graph determines the next learning goals. Ordinary flashcard practice changes only the review schedule. Mastery of a memorization goal is derived from server-side card state and the separate **Verified Recall**, an unaided recall check. This distinction also remains visible in the Cockpit.

**Practice and assessment tasks** lead to independent application. Each building block ends with a task on exactly its own learning goals. In upper secondary, exam-style and Abitur tasks are added and, at the end, complete Abitur papers. Their review status is part of the relevant curriculum QA. Further task formats, such as for programming, writing, or speaking, can be added.

Learners who already know the topic can go to the unit’s assessment goal and start an available assessment directly. Their performance provides the evidence. What a passed assessment establishes depends on the performance actually required and its assessment criteria. A written analysis, for example, does not establish that the learner carried out an experiment.

### 3.4 From Curriculum to Everyday Learning: Learning Plans and Coach Guidance

**Your progress stays connected.**

![The learner talks to the coach on her phone; SkillPilot connects learning-goal building blocks, recorded progress, and planning](learning-core.webp)

The coach explains through conversation; SkillPilot keeps the curriculum, confirmed learning progress, and planning connected. It stores learning state, not the conversation.

A navigable curriculum does not yet answer the everyday question: **“What do I need to learn today or this week, and how far have I got?”** A learning plan connects progress already made, goals still open, and time remaining. It makes deviations from the planned pace visible and provides a basis for agreeing on more learning time, additional support, or a different rhythm. Individual learning therefore does not mean learning without commitments to a time frame. **The plan guides learning, but must not prevent it.**

#### The Teacher Plans the Framework

The **Personal Curriculum** defines which competencies belong to the selected educational context. The **learning plan** specifies which topics or groups of learning goals should be addressed within which periods. It complements the skill graph without replacing its goals or prerequisites. To work through an entire curriculum, the plan must cover its intended scope; completing a partial plan does not automatically mean completing the curriculum. Instead of a schedule, a **learning focus** is also enough: freely chosen learning goals of one subject that someone concentrates on for a while, for example before a written exam.

Under **“Plan courses”**, teachers create their courses. Everyone they enter gets a ready-made SkillPilot ID that is already set up for this course; all IDs can be printed on one page for handing out. Each course has three areas: the learners with their progress, the planning, and the learning goals. Courses, names, and plans stay in the teacher’s browser. A SkillPilot ID opens the complete learning record, so a teacher uses it only with the learner’s consent and, for minors, that of their parents.

Planning covers learning sections, date ranges, buffer time, and milestones. Subject plans, for example for mathematics and physics, apply **together** but are evaluated **per subject**: each subject has its own daily or weekly target, and work ahead in one subject does not offset backlog in another. Switching the current subject does not deactivate another subject plan or impose an order such as “finish all of mathematics before physics.” Several plans of the same subject are merged; overlapping sections do not count the same goal twice. The learner chooses the time resolution in the Personal Curriculum learning configuration in the Cockpit.

A teacher who supports someone with their own SkillPilot ID can apply the plan for that person. Before that, a **preview** shows each subject’s daily or weekly target and an outlook over the next seven calendar days; in weekly mode, entries are grouped by calendar week. It uses the same calculation as the Cockpit and chat. Dates are scheduled on weekdays from Monday to Friday. Goal counts describe the workload, not learning minutes. The teacher reviews scope and workload and adjusts the plan when necessary.

Drafts initially remain on the planning device. Only explicit confirmation makes them effective for the learner; later draft edits do not silently alter ongoing learning. **Teaching coverage is not mastery:** recording “covered in class” does not establish individual competence.

#### Daily and Weekly Resolution

Learners choose between **1 day** and **1 week**. This setting applies consistently to the Cockpit, chat, learner-specific planning, and selection of the next planned goal:

- **Daily resolution:** The workload covers the current calendar day.
- **Weekly resolution:** The workload covers the current calendar week from Monday to Sunday. Learners can complete it at the start of the week, over the weekend, or spread it out. Earlier days within the same week do not create additional backlog.

The choice is saved for the SkillPilot ID; weekly resolution is the default. Switching changes the time frame of the evaluation while preserving plan dates and achieved learning progress.

#### Plan Status in the Cockpit: Workload, Learning Plan, and Plan Balance

In plan mode, the Cockpit displays **two gauges with needles** for each subject. They bring together three different measures: the current workload, progress in the learning plan, and work ahead or backlog against the plan.

![Plan status in the Cockpit in weekly view: Mathematics 2 of 4 this week, learning plan 83 of 108, 2 behind; Physics 2 of 2 this week, learning plan 46 of 55, 1 ahead](learning-plan-cockpit.en.png "width=360")

*Weekly view with example data: in Mathematics, half of the weekly workload is done, and there is a backlog of two learning goals. In Physics, the workload is complete and one learning goal is ahead. Mathematics is the current subject.*

- **Current workload — “Today” or “This week”:** The left gauge shows the completed share as “x of y.” Work already done ahead of schedule counts toward it, so the display does not count only goals newly completed during this period.
- **Progress in the learning plan — “Learning plan: x of y”:** The number above the right gauge counts the achieved learning goals of this plan. With a learning focus it reads “Learning focus: x of y.” Below it, the Cockpit shows progress across the whole subject, including goals completed before the plan began. Each goal counts once.
- **Plan balance — behind, on track, or ahead:** The right needle and the text below show progress against the subject plan. Work ahead is taken into account within the same subject.

**A completed daily or weekly workload can coexist with older backlog.** Conversely, a currently unfinished workload alone does not create additional backlog. Subject balances remain separate. The active goal, offered subject switches, and expandable **“Plan details”** complete the overview. The Cockpit and coach use the same values calculated by SkillPilot.

#### The Learner Works in Chat

With plan mode enabled and a valid learning session, SkillPilot handles the organization in the background:

1. **Orient:** The coach quotes the plan status formulated by SkillPilot verbatim: for each subject, the daily or weekly target and any backlog or work ahead. The Cockpit shows a short form of the plan balance beside the gauge; the coach does no arithmetic of its own. It announces the active learning goal separately, once, when the learning task begins.
2. **Resume automatically:** A valid ongoing goal is continued; otherwise, while the daily or weekly workload remains open, a due goal whose prerequisites permit learning is selected, if one is available. Joint activation can already select this first goal. No extra “Continue learning” click or manual goal search is needed.
3. **Learn and check progress:** The coach explains, sets tasks, and supports the work. Only progress recorded under the applicable evidence rules changes the learning state and thus the plan status. The plan-guided flow then leads to the next permitted step.
4. **Switch subjects or finish:** A request such as “Physics now” switches within the available subject options; other requirements remain in place. Once the period targets are reached, the coach acknowledges this and does not start another goal on its own. Reaching a daily or weekly target does not mean there is no backlog; in that case, the coach invites the learner to catch up without pressure. Further learning remains available on request, and future goals do not automatically become extra duties for the current period. The plan status explicitly identifies plans that cannot be evaluated instead of presenting them as complete.

A status-only question does not start a new task; a requested pause remains a pause. If prerequisites or invalid planning block open goals, the coach reports the blockage instead of inventing a completed daily or weekly workload or a replacement duty. Plan corrections remain on the planning side. An expired learning session still requires a fresh start through SkillPilot; chat guidance does not extend the session.

#### Example: Mathematics and Physics in One Week

The **example data** from the picture above: in mathematics, 87 plan goals are scheduled through the end of this week and 83 have been achieved; in physics, 45 are scheduled and 46 have been achieved. The **plan balance** also counts plan goals scheduled for later, but excludes goals already mastered when the plan was created. By contrast, progress across the whole subject includes those earlier achievements.

| Subject | Weekly workload | Additional plan status |
| --- | --- | --- |
| Mathematics | 2 of 4 | 2 learning goals behind |
| Physics | 2 of 2 | 1 learning goal ahead |

The two mathematics goals still open this week and the additional backlog are shown separately. Work ahead in physics does **not** offset the mathematics backlog. “Ahead” describes the amount of progress, not mastery of every item scheduled earlier; earlier open goals remain available for goal selection.

On a daily basis, the same rule applies to the amount due through today, the daily workload, and completions on that day, so the figures may differ. The coach names the active goal separately from plan status: **“Your active learning goal: …”**. Completing a daily or weekly workload does not prevent further learning.

This turns the curriculum into a guided learning path: **The teacher is responsible for scope and timing, SkillPilot calculates the next permitted steps, the coach leads the dialogue, and the learner concentrates on learning.**

---

## 4. Trust: Protecting Learning Data and Understanding Evidence

Anyone who entrusts their learning journey to a digital system should know which data goes where — and what the recorded evidence actually shows.

### 4.1 Which Data Goes Where

The data used in the learning process serve different purposes and require different protections. SkillPilot separates **permanent pseudonymous identity**, the **short-lived learning session**, **authorization of the AI integration**, and **authoritative learning state**. The chat service receives the learning context it needs, not the permanent SkillPilot ID.

#### Pseudonym Instead of Identity

Learning progress is managed under a permanent **pseudonymous SkillPilot ID**. This does not require registering a name or email address with SkillPilot. The ID also serves as a secret access key to the learning profile: it should be backed up as a protected ID file and must not be shared in chats or public feedback. The coach integration does not send it to the AI provider. The chat service requires its own account, and its access conditions also apply.

#### A Separate Session for the Learning Chat

Starting the **SkillPilot Learning Coach** from the SkillPilot web app creates a new random `learningSessionId` with an absolute lifetime of 24 hours. It connects the prepared chat to the confirmed learning context without exposing the permanent SkillPilot ID. The learner does not need to copy or manage any technical value. Its lifetime is extended neither by use nor by an OAuth refresh. The session uses the German or English communication language set in the confirmed context. OAuth authorizes the integration; the learning session determines the learning context.

Learner-specific access **through the coach integration** requires both an admitted, authenticated integration and a valid learning session. App authorization alone does not grant access to learning progress; a learning session alone does not authorize the app to access it. The SkillPilot web app has separate access paths for configuration, navigation, and data management.

#### Dialogue Content Is Decoupled

The learning-coach dialogue stays with the respective AI provider. Answers, solution steps, and free-text assessment explanations are not sent to the SkillPilot backend through the coach tools. To track learning progress, SkillPilot processes structured completion decisions and, where applicable, authorized numerical exam scores.

Conversely, the provider receives the learning context it needs, such as the current goal, relevant progress, and tool results. **Separating the ID does not mean that no learning data reaches the AI provider.** Its terms govern chat and context processing. Explicitly submitted learning-goal feedback is a separate process, not an automatic import of chat content.

**Recommendation for educational institutions:** Set clear guidelines on which data should not be shared in learning-coach chats (sensitive personal information) and how to support learners safely.

#### Mapping Inside the Institution (Local)

The mapping “who is which pseudonym?” stays with the institution or teacher and is stored **locally**, for example in protected storage — not centrally.

#### Separate Access for Each AI Provider

Claude and ChatGPT have separate adapters with their own authentication and session boundaries. Each provider is responsible for operating the chat and processing the dialogue. The shared SkillPilot core remains responsible for the curriculum, learning state, and learning rules.

A technical integration alone does not establish suitability in terms of data protection or institutional requirements. Each integration is tested separately against the requirements for tool access, privacy, session separation, and reliable learning guidance.

### 4.2 Backing Up Learning Progress: Integrity and Provenance Information

Learners can export their profile, including learning progress and learning plans. The server protects the export against modification using **HMAC-SHA256** and verifies this protection on import. This is server-verifiable integrity protection, not a signature that can be independently verified using a public key.

On import, existing source profiles and import timestamps can be retained as **provenance information**. This is not a complete history of every assessment or state change, and it does not include the underlying learning dialogues.

**An unchanged export does not prove that every recorded assessment is correct in its subject.** It supports backup, transfer, and traceability; institutional recognition requires its own rules and, where appropriate, additional evidence.

---

## 5. The Foundation: Reviewed Learning Goals and Suitable Materials

Protected data and traceable progress are one side of trust. Equally important is the quality of the goals on which the learning path is built. This section describes the review status achieved, the role of human trials, and the choice of additional materials.

### 5.1 Current Focus: Gymnasium in Germany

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

### 5.2 One Goal, Different Approaches: Finding Suitable Materials

A clearly described learning goal leaves room for the explanation or exercise that helps each person most. That is why additional materials can be added in SkillPilot.

**One learning goal. Different ways to understand.**

![A learner chooses between an explanation, an exercise, and a book; all three support the same learning-goal building block](learning-materials.webp)

**External learning materials are connected to the curriculum, not built into it.** A separate mapping layer connects explanations, tasks, simulations, and comics to suitable learning goals. The materials remain where they are already published. The shared competence structure remains independent of individual providers and resources.

**Learners choose in SkillPilot which material packages they want to use.** The links then appear at the matching learning goal. Examples are [Physik Libre](https://physikbuch.schule/), PhET simulations, and resources from LEIFIphysik. Each package fits particular learning goals; none covers a whole subject. The mapping is made by SkillPilot and implies no partnership with the providers.

**Idea comics and learning goal books are open to everyone without signing in.** An [idea comic](https://skillpilot.com/comics) explains one basic idea in four pictures and comes with a worksheet to print. In the Cockpit it stands right beside its learning goal, without having to be chosen. A [learning goal book](https://skillpilot.com/lernzielbuch) collects the learning goals of a subject or course, to read in the browser and as a PDF; the PDFs for the Gymnasium subjects are in German. Both are open educational resources under CC BY 4.0.

Selecting materials or switching providers changes neither curricular learning goals nor progress already recorded. The integration is optional; opening a resource is not evidence of competence. Free and paid resources use the same architectural framework. Selecting a resource grants neither additional usage rights nor automatic access to its contents by the AI.

**SkillPilot aims to support the purposeful use of existing educational resources, not take them over.** OER initiatives, publishers, educational portals, and other contributors with relevant expertise should be able to map their materials to suitable learning goals without providing a complete progress-management system themselves. Making open educational resources accessible and helping people actually build skills belong together.

Next, teachers should be able to put together materials that fit their lessons. We are developing mappings and exchange formats with real resources, together with the people who create and use those materials.

*Further reading: [Content integration architecture](https://github.com/enpasos/skillpilot/blob/main/docs/concept/skill-graph/content-integration.en.md).*

### 5.3 Beyond School

Two courses show that the approach works beyond school. Both are available in German and English, and both have reached M9:

- **Linear Algebra** is a university course aligned with MIT 18.06 ([MIT OpenCourseWare](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)), not affiliated with MIT. Its texts are written independently and link to the lectures without reproducing their material.
- **Planck’s Radiation Law** is a bonus course after school physics. It leads from the Boltzmann factor to the radiation law.

The repository also contains content for other school types, further higher-education curricula, and CEFR-based language learning. These illustrate how the approach transfers to other settings, but they are not the current development focus.

Bologna/EHEA sets the framework for **outcomes, transparency, recognition, and quality** in higher education. SkillPilot can support these goals, but it does not replace institutional decisions.

- **Learning outcomes / competencies:** Contribution: Make outcomes navigable as a skill graph and progress visible. Limits/prerequisites: Sound modeling, source references, and versioning.
- **Credits/workload (ECTS logic):** Contribution: Support paths, prerequisites, and workload transparency. Limits/prerequisites: **No credit awarding**; rules remain institutional.
- **Recognition/mobility:** Integrity-protected exports support the transfer of documented learning progress. They are not publicly verifiable achievement certificates; recognition remains an institutional process with its own evidence requirements (section 4.2).
- **Quality assurance:** Contribution: Signals about obstacles and paths to inform teaching development. Limits/prerequisites: QA processes and transparent AI rules are required.

## 6. Developing and Testing Together

**Better together. Join in.**

![Curriculum Champion comic](../comic3/champion.en.jpg)

Try it yourself, find the stumbling blocks, improve it together: feedback in the Cockpit is linked to the learning goal and reviewed during the next revision. Learners and Curriculum Champions bring the learning map into practice.

**An idea rooted in the open education movement.** SkillPilot’s original idea was presented and discussed at the OER conference in Berlin in 2013 under the theme “Education in a Landscape of Skills” (German: “Bildung in einer Landschaft aus Fähigkeiten”). Individual goals, existing knowledge, and skills that build on one another were already central to that approach. Today’s project revisits the idea using modern AI: connecting a shared knowledge foundation with individual learning support. The [2013 presentation](https://de.slideshare.net/slideshow/oer-2013-skillpilot/26948355) documents the original approach.

Openness extends beyond software: it and the technical infrastructure are available under **[Apache 2.0](https://github.com/enpasos/skillpilot/blob/main/LICENSE)**. We release our own skill landscapes, tasks, flashcards, curated link descriptions, educational media, and this whitepaper under **[CC BY 4.0](https://github.com/enpasos/skillpilot/blob/main/LICENSES/CC-BY-4.0.txt)**, to the extent the relevant rights exist and we can grant them. Third-party content and private user data are not covered by these grants; the [licensing scope](https://github.com/enpasos/skillpilot/blob/main/LICENSING.md) explains the boundaries. The aim is an openly inspectable educational infrastructure that can be developed collaboratively and that schools, specialists, and public institutions can build on.

- Institutions retain **sovereignty** over curricula and content.
- Reviewed visualizations, tasks, and memory decks can already be linked directly to learning goals; further content formats can be added.
- Open interfaces enable contributions and integration.

Changes to curricula and software are versioned and reviewed through **GitHub and pull requests**. The quality evidence and practical feedback described in section 5.1 provide the basis; additional institutional subject reviews can build on them.

Good individual learning support should not depend on how much help parents can provide themselves or afford privately.

**The long-term goal is age-appropriate learning support that is free for school students, including the AI it requires.** This needs suitable access arrangements and sustainable funding that does not depend on payments from families. The current trial access does not yet achieve that goal. Paid supplementary resources can remain an optional choice but must not become a prerequisite for a learning path that can be used free of charge.

**The next step is practical exploration together with learners, teachers, and educational partners.** It can begin with the access available today and develop through collaboration with OER initiatives, out-of-school education providers, and learning mentors. Research partners can support the study of educational effectiveness; companies and foundations can contribute as development or funding partners. These possibilities do not imply any partnerships have already been agreed.

School-led use remains an important application and requires suitable access, including age-appropriate arrangements. Across the different learning settings, evaluation must establish whether SkillPilot improves understanding, independent problem solving, and lasting learning, and whether it effectively supports learners whose potential has previously been underestimated. Technical functionality, initial user experiences, and completed curriculum QA do not establish that evidence in advance.

### Join the Beta: Claude or ChatGPT

**SkillPilot is free and in beta. To learn, you need your own account with the AI provider.**

- **Claude:** with a Claude Pro subscription, aged 18 or over. The age limit comes from the [requirements for personal Claude accounts](https://support.claude.com/en/articles/8114491-get-started-with-claude). You take out the subscription with Anthropic.
- **ChatGPT Desktop (Beta):** in the app for Windows, aged 13 or over and, under 18, with your parents’ consent. Some countries set a higher minimum age. Your account must be able to add a marketplace there.

The [FAQ](https://skillpilot.com/faq) always shows which ways of access exist right now, including ChatGPT in the browser or on a phone.

**With Claude you can learn on your phone, too — including Voice Mode.** Work on a task yourself with pen and paper, photograph your solution with your phone, and discuss it with the coach in chat. Typing, speaking, and showing your own work complement each other.

The [5-minute quickstart](https://skillpilot.com/quickstart/en) shows the setup. On skillpilot.com you choose your Personal Curriculum, see your progress, and start learning. **[Try it now](https://skillpilot.com/quickstart/en)** and help shape the beta.

**SkillPilot is not tied to one particular AI.** Plugins and dedicated provider adapters connect the independent subject-matter core to each AI chat. The [plugin guide](https://skillpilot.com/plugins) explains setup and updates. Further integrations depend on suitable interfaces and reliably supported capabilities at the provider.

**Initiator:** The organization behind SkillPilot is **enpasos GmbH**. We invite partners to develop SkillPilot further together — in subject content, teaching, and technology.

**More transparency:** [GitHub](https://github.com/enpasos/skillpilot) · [Documentation](https://enpasos.github.io/skillpilot/) · [Graph definition](https://enpasos.github.io/skillpilot/concept/skill-graph/graph-definition/)

---
