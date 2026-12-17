## Designing Building Blocks: Criteria and Examples {#sec:sga-unit-design}

A ball is thrown straight up and returns to its starting height after four seconds. Its average vertical velocity was zero. How can that be when it travelled so far? And at what instant was its velocity actually zero?

Questions like these give the **canonical learning flow** its direction. Learners encounter an idea, understand what it explains and later use it independently in a new situation. To design a [building block](repo:docs/concept/skill-graph/learning-units.md#sec-building-blocks), we first ask which question it answers, which idea it teaches and how to recognise the new ability. We then match existing goals and tasks to that purpose.

This chapter shows the approach through examples. The chapter [From Goal to Course](repo:docs/concept/skill-graph/learning-units.md) explains what a building block, a folder and a course are. Where this chapter speaks of a unit, the statement holds for each of them.

### Canonical Learning Flow in Mathematics and Physics {#sec:sga-ud-foundation anchors="1-establish-a-secure-foundation"}

Physics asks how we can describe and predict the motion of the ball. Mathematics asks a more general question. How can we use changes over intervals to find the rate of change at a point? Each subject pursues questions of its own. The two meet where an idea from one enables an explanation or prediction in the other.

| Conceptual step | What learners can do with the example of the ball |
| --- | --- |
| Observe | Describe the ascent, the turn and the descent. Recognise equal heights at different times. |
| Measure and calculate | Divide the signed change in height by elapsed time. Over the whole flight the changes cancel. The distances travelled add up. |
| Represent | Interpret the slope of a secant over an interval on a position–time graph and investigate how it changes as intervals shrink. |
| Generalise | Interpret the tangent slope as a local rate of change and build the derivative function from slopes at individual points. |
| Apply | Explain the horizontal tangent at the top and why acceleration still points downwards when $v=0$. |
| Model and test | For a throw from a platform, choose initial values and the direction of the axis, predict the flight time and check it against measurements. |
{cols="30%,70%"}

These steps can span several school years. When an idea returns, the opening shows what the familiar model already explains and where it reaches its limits. Average velocity describes an interval. Finding the time of the turn calls for a statement about individual instants. Section~@ref{sec:sga-ud-phys-math} takes the reverse journey from velocity to displacement, initially without integration.

**Mathematics takes the question further.** With the positive axis pointing upwards, $v=0$ and $a<0$ at the highest point. Does a horizontal tangent alone imply a local maximum or minimum? At an interior point with $f'(x_0)=0$, a negative $f''(x_0)$ guarantees a local maximum and a positive $f''(x_0)$ a local minimum. If $f''(x_0)=0$, the test is inconclusive. For both $f(x)=x^3$ and $g(x)=x^4$, the first and second derivatives vanish at zero. Only the derivative of $g$ changes from negative to positive there. That explains why only $g$ has a local minimum there.

**Physics tests the model.** Reversing the positive direction of the axis for the same throw changes the signs of the velocities and acceleration. The predicted flight time must stay the same. This variation reveals whether learners can connect measurements, representations and a model independently.

### Drawing a Sensible Boundary for a Block {#sec:sga-ud-boundary anchors="2-recognising-a-meaningful-boundary"}

The learning promise determines what belongs together. For a graphical introduction to the derivative it might read “Given an unfamiliar graph, I can explain how average rates of change lead to the slope at a point.” A task that requires a symbolic limit calculation asks for more. Either the promise explicitly includes the calculation or the common core needs a task that can be solved graphically.

**From core to extension.** An extension adds a skill. It can be compulsory in a given course. To test the core, we check its prerequisites and work through every step needed to pass the assessment without the extension or material from later units. A fitting title and a formally valid sequence can hide a gap here.

**From subject to course.** The same skill keeps its goal identity across subjects. The second derivative test for extrema can be a regular target with its own assessment in one course and serve only as preparation for choosing a method in another. Preparation does not automatically bring its assessment into scope. We therefore also check the learning path in a course where the goal has a different role (Section~@ref{sec:sga-vp-units}). In conversation it helps to name the immediate use. “The slope will tell you how fast the ball is moving at that instant.”

**From block to block.** Comparing a mass on a spring with an electrical oscillator requires both models. Does explaining the circuit itself already require the mechanical oscillator? A test decides: we solve the closing task on the circuit and leave out everything that only the block on the mechanical oscillator teaches. If the solution succeeds, there is no arrow. That both tasks call for reasoning or a diagram does not count. Such general abilities grow in every block.

**From topic to folder.** A topic such as mechanics recurs at several points in a course. It is an attribute of the blocks and not yet a folder. Blocks form a folder when they answer a larger question together and end with a connecting block. If a group shares only a keyword, its blocks stand directly one level higher.

How can we test the boundary? We solve the closing task of the first unit using only the knowledge available at that point. If it calls for a later unit, we review the structure and prerequisites against the learning promise. Each prerequisite change needs its own subject-matter justification.

#### The Knowledge Context of a Unit {#sec:sga-ud-frame anchors="the-knowledge-context-of-a-unit"}

The [knowledge context](repo:docs/concept/skill-graph/knowledge-context.md) shows which prior knowledge the graph establishes for each goal. A view of the entire unit helps with design. An explanation draws on the prerequisites of the goal at hand. An assessment relies on its own prerequisites, including in the sample solution and scoring rubric.

For example, a unit might introduce differentiation of polynomials. An example with $\sin x$ or $e^x$ requires further knowledge. Until that is available, we choose a polynomial example. If the promised performance itself requires more prior knowledge, we review the prerequisite path or the unit boundary.

### Learn, Demonstrate, and Continue Learning {#sec:sga-ud-loop anchors="3-learn-demonstrate-and-continue-learning"}

“A ball rolls off a table. Where will it land?” The opening question gives a purpose to learning. The coach can explain horizontal motion and falling with one example, demonstrate how to draw the situation, and gradually withdraw help in the next example. An exercise at the end of the path gives learners a chance to predict the landing point independently.

A direct entrant sees the learning promise and the performances required. In a task on superposition, the learner must decide independently how to relate the two motions in time. Whether they must actually perform the experiment depends on the claim. Analysing supplied data may leave experimental execution unobserved.

When a gap emerges, the coach returns to the open question and gradually withdraws support. Learners may retry the same task. After seeing a solution, a sufficiently different case gives better evidence of independent model choice. The existing [rules for assessment attempts](repo:docs/concept/skill-graph/context-and-views.en.md#sec-exams) still apply.

From the opening to completion, learners should be able to study, pause and resume in coach chat. In a trial, we ask them to pick up the open question after a pause and explain what they can now decide on their own in a changed situation. A formal graph check alone cannot tell us this.

### Main Example: Motion with Constant Acceleration (Upper-Secondary Physics) {#sec:sga-ud-physics anchors="4-main-example-motion-with-constant-acceleration-upper-secondary-physics"}

#### Learning Promise and Coherence {#sec:sga-ud-phys-promise anchors="learning-promise-and-coherence"}

**Candidate:** "I can independently model, calculate, and explain a one-dimensional motion with constant acceleration." Learners choose an axis and signs, take initial position and initial velocity into account, and connect position, velocity, and acceleration in formulas and graphs.

The guiding question can be: "How do I describe a thrown ball from release to impact with a single model?" Free fall from rest and vertical throws are cases of the same model here. They are not split into two single-goal units merely because they carry different names. Different initial conditions make the common relationship visible.

For the time from the chosen start onwards, constant acceleration gives:

$$
x(t)=x_0+v_0t+\tfrac12at^2,\qquad v(t)=v_0+at,\qquad a(t)=a.
$$

In a course where derivatives are already available, learners can use them to check and physically interpret the relationships from $x$ to $v$ and from $v$ to $a$. This is not a blanket assumption about every entry course. The quadratic equation of motion can be developed without integral calculus or provided as a model equation; the entry described here requires no formal integral calculus.

The following simplified values illustrate the relationship for a vertical throw from release height ($x_0=0$, $v_0=+20\,\mathrm{m/s}$, $a=-10\,\mathrm{m/s^2}$, no air resistance, up to the return to release height):

| $t$ in $\mathrm{s}$ | $x$ in $\mathrm{m}$ | $v$ in $\mathrm{m/s}$ | $a$ in $\mathrm{m/s^2}$ |
| --- | --- | --- | --- |
| $0$ | $0$ | $+20$ | $-10$ |
| $1$ | $15$ | $+10$ | $-10$ |
| $2$ | $20$ | $0$ | $-10$ |
| $3$ | $15$ | $-10$ | $-10$ |
| $4$ | $0$ | $-20$ | $-10$ |
{cols="25%,25%,25%,25%"}

At $t=2\,\mathrm{s}$ the position reaches its maximum and the velocity is zero, while the acceleration remains $-10\,\mathrm{m/s^2}$. The table serves the concept review only; it is not an approved assessment task.

#### Entry and Continuation {#sec:sga-ud-phys-entry anchors="entry-and-continuation"}

What is needed are the mathematical skills these tasks actually require: using terms and units and solving equations, including the quadratic equations that occur. If the chosen task demands derivatives, those must be available beforehand as well. An application visible in the physics task does not prove the complete corresponding mathematics goals across the board; their own meaning and valid evidence count for that.

The knowledge context of this example secures the description of motion in diagrams, uniform motion, and average and instantaneous velocity, together with linear functions and the reading of graphs. Vectors and motion in two dimensions, forces as causes, and derivatives and integrals are not secured. Finding the impact time for a throw from a platform also calls for solving a quadratic equation. Neither goal secures this prior knowledge. We therefore review the prerequisite path and the demands of the task.

Uniform motion can form a sensible subject-matter entry, for example to distinguish velocity from acceleration. This creates no obligation to complete every physics unit that comes earlier in the calendar first.

Force-and-motion tasks that actually build on this, or later applications with energy and motion curves, can follow. Forces and energy are new concepts there and are not already mastered through this kinematics evidence. The candidate claims neither an official order that is binding everywhere nor a lock on all other physics topics.

#### What an Independent Assessment Must Reveal {#sec:sga-ud-phys-assessment anchors="what-an-independent-assessment-must-reveal"}

A possible task describes a ball thrown vertically upwards from a raised platform. Without a given solution path, learners set up the model, determine the highest point and a later impact, and explain suitable position, velocity, and acceleration graphs. Air resistance is explicitly neglected; the time interval considered ends at the first impact.

A complementary variant changes the release height or prescribes the positive axis pointing downwards. The point is whether initial conditions and signs are derived from the situation instead of being copied from a familiar sequence of numbers. Not every single task must repeat every aspect; the relevant task set must cover the complete claimed learning promise.

| Observation | Meaning for the Claimed Evidence |
| --- | --- |
| "At the highest point $v=0$, so $a=0$ as well." | The central distinction is missing; the complete motion model is not yet demonstrated. |
| A correctly set-up model contains a single calculation error with consistent follow-up working. | Not automatically counter-evidence against understanding the model; judge it by the applicable ordinary grading rule. |
| After an axis change the signs change, but the predicted impact stays physically consistent. | Indication of transferable understanding rather than mere formula use. |
{cols="42%,58%"}

An ordinary pass rule under which the first misconception could be fully compensated by other points does not fit the claimed evidence. Conversely, this requirement implies no duty of flawlessness. It must be implemented in the ordinary task and rubric, without a hidden additional pass condition. If the existing total-score grading cannot carry the claim, the assessment or the claimed coverage must be revised before release. The task sketches and counterexamples do not yet replace a worked-out, independently reviewed production rubric.

For the misconception at the highest point, learning continues exactly there: for instance by comparing the velocity immediately before and after, with suitable graphs and the distinction between an instantaneous value and a rate of change. A fresh situation then tests the same distinction independently.

#### A Larger Candidate: Kinematics Including Superposition {#sec:sga-ud-phys-larger anchors="a-larger-candidate-kinematics-including-superposition"}

The Hessian E.1 learning map for G8 and G9 links measurement and one-dimensional motion models to predicting a horizontal projectile. The projectile comes from curricular topic E.3 and has its learning placement in E.1. This grouping provides a case for assessing how several skills work together in a larger unit.

A possible course leads from representations of position, velocity, and acceleration through uniform and uniformly accelerated motion to independent components and their composition. For an idealised projectile without air resistance, horizontal and vertical motion are described separately in a fixed frame of reference and recombined at the **same time**. Independence follows from this model; it does not hold for arbitrary superposed motions.

The learning map starts with “Uniform motion”. Parts A and D appear in “Free fall of heavy balls”, C in “Ball and feather, air and vacuum” and B in “Two motions at once”. All four sections have their own openings. The explicitly selected E.1 assignment requires all four passes for the relevant version. Learners who pass A, B and C still have to draw motion graphs in D and distinguish displacement from distance travelled after a reversal. [Parts, thresholds and planning effect (§13)](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-unit-assessment-example)

#### What E.1 evidence means for later learning {#sec:sga-ud-phys-recognition anchors="recognition-inside-a-larger-unit"}

Of the twelve content goals in the E.1 contract, only accelerated motion is eligible for planning credit. A pass on D suffices if the receipt was bound to the reviewed release at grading. For the other eleven the observed performance samples only part of the skill or leaves it unobserved: someone who correctly interprets supplied fall data has yet to demonstrate performing a fall experiment. The E.1 route can be complete while a separately assigned experiment remains open. Subject reviewers judge whether the four performances support the agreed promise and whether a different promise could be demonstrated with fewer required parts. [Goal-by-goal review](repo:curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/coverage-review.actual.json)

#### What Textbook Structures Show {#sec:sga-ud-phys-textbooks anchors="what-textbook-structures-show"}

Textbooks are examined for how they justify coherence, prior knowledge, inner order, and conclusions. Our own drafts arise from this; tasks, texts, or chapter structures are not adopted as templates. The following first observations date from November 2026:

- The published assignment of **Impulse Physik Oberstufe** to Hessen (Klett, 2022, PDF pages 2--3) leads, within the first book chapter, from linear motion through free fall and two-dimensional motion to projectiles and circular motion. Forces follow in the second chapter. This shows a larger thematic bracket with inner learning steps. [Publisher document](https://asset.klett.de/assets/1fe831bc/Stoffverteilungsplan_Impulse_Physik_Oberstufe_HE.pdf)
- **OpenStax Physics**, chapter 5, explains its order explicitly: vector operations prepare several two-dimensional applications. The coherence is therefore a shared method. The chapter also includes other applications; its boundary is not simply our proposed kinematics boundary. [Chapter introduction](https://openstax.org/books/physics/pages/5-introduction)
- In the section on projectile motion, component decomposition and the shared time are central. Teaching notes combine comprehension questions with a targeted return to difficulties. This is a pointer towards inner comprehension checks. [Section 5.3](https://openstax.org/books/physics/pages/5-3-projectile-motion)

**Our conclusion:** a topic can form a larger unit and at the same time need important inner checkpoints. A book chapter provides a justifiable candidate, but not yet evidence of a complete SkillPilot application assessment. A textbook's linear reading order is not a prerequisite graph, and neither a chapter number nor a large end-of-chapter test fixes the only sensible boundary of our units and intermediate assessments. The sources cited prove neither the effectiveness of our cut nor a currently binding curriculum.

#### Mathematical Methods Must Be Available in Time {#sec:sga-ud-phys-math anchors="mathematical-methods-must-be-available-in-time"}

Tangents, derivatives, or area methods may be used only if the skills they need were acquired beforehand or are explicitly developed in the unit. "Planned for the same school year" is not sufficient. For every dependent activity it must be clarified whether the method is actually available at that point. Possible solutions are timely joint subject planning, explicit development of the missing method, or a suitable different approach with an unchanged competence claim.

For the entry described here, a subject-correct route without formal integration suffices: for a linear velocity, rectangles and triangles yield the signed change of position. Areas below the time axis count negatively; at a sign change the area is split. The distance travelled must be distinguished from this. This approach claims no corresponding complete method for arbitrary velocity curves. None of this silently credits mathematics mastery or changes existing prerequisites or goal scopes.

### Second Example: Number Sense in Grade 5 Mathematics {#sec:sga-ud-math5 anchors="5-preliminary-comparison-number-sense-in-grade-5-mathematics"}

The [canonical mathematics graph](repo:curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json) contains the following five goals; they are also referenced in the Hessian G9 composition views. This selection is not a partition of the whole year. The goal titles are given in English translation; the stable IDs identify the authored German goals.

| Existing Goal (Translated Title) | Meaning to Be Preserved Completely |
| --- | --- |
| Explain and compare the decimal system as a place-value system | Explain the decimal place-value system, decompose numbers into place values, and compare it with a given other number system. |
| Represent natural numbers and locate them on the number line | Represent natural numbers in digits and words and locate them, with justification, on a scaled number line. |
| Order and compare natural numbers | Compare and order natural numbers with justification and use relation signs. |
| Round natural numbers | Round to a given or contextually appropriate place and explain the resulting approximation. |
| Justify the unboundedness of the natural numbers with the successor principle | Justify with the generalised successor principle that there is no largest natural number. |
{cols="38%,62%"}

For comparison with the graph, the stable IDs in this order are `624764d6-becd-5f9b-ada3-0d4f9d143073`, `cf474eab-1379-4877-907e-58b0892ce734`, `9ef6c4fa-b97a-5d7a-86c1-96690f02d916`, `fe07241a-b779-5f35-a82d-7aa51ae74f42`, and `1a25ef44-f310-4c23-9ba8-44baec60d3b0`.

The learning promise reads: "I understand the structure of the natural numbers, can switch between representations, and estimate orders of magnitude with justification." The five goals are thus connected by one theme. The existing subject-matter paths are sparse, however: representation leads to ordering; place value leads to rounding and to unboundedness. Representation and place value additionally require the existing shared orientation entry, which is not subject-matter evidence. The five goals acquire no additional inherited subject prerequisites through this.

Under compatibility contract 1.2, these five goals together with two associated assessments already form an initial leaf unit. When the subject is cut into building blocks, subject review still examines whether the five goals carry one idea or two, whether "number sense" and natural-number arithmetic form a shared folder with a question of its own, and whether each block fits into the timeline of all 16 Bundesländer in one piece. Independent applications, actual downstream demand, and boundary justifiability must be weighed against each other; the count of five decides this question as little as the existence of two branches does.

A shopping problem calls for estimating quantities. A child can succeed without being able to justify the unboundedness of natural numbers using the successor principle. If a new qualifying version is meant to support that claim, it needs a suitable task and an effective passing criterion. If the justification is dispensable to a narrower overall judgment, the goal remains open for later planning. The two existing assessments retain their agreed scope.

The existing edge from the goal "Use multiplication and integer division as inverse operations" (`cafd6520-c4af-4109-9863-cc49ba6fad4d`) to the unboundedness goal is a reason for a subject review of its necessity, not an already decided correction. The calculation goal explicitly covers natural **and integer** numbers, signs, and the conditions of admissible division. Its scope must not be narrowed for the comparison with a unit on natural numbers.

### How unit order, evidence and recommendations fit together {#sec:sga-ud-validity anchors="6-consistency-with-the-recognition-model-and-the-unit-validity-rules"}

In the target model the [ordering rules E1–E4](repo:docs/concept/skill-graph/learning-unit-progression.md) apply separately to the subject structure and to each Land plan. The task, scoring and reviewed coverage determine what a pass demonstrates. For each Land, review checks whether its selection of blocks is complete and its order works out. Preparations without an assessment of their own count as well.

- **E1.** Units are nested or disjoint. Each goal has exactly one learning placement in the full plan.
- **E2.** The actual prerequisites of all goals, including assessments, must fit the intended sequence. If the first unit’s assessment requires a goal in the second and the second follows the first, the first cannot be studied as a block. A synthesis across subjects may need a later placement.
- **E3.** For a dependency between two child units, the declared sibling order must put the preparatory unit before the dependent one.
- **E4.** An order already implied through other siblings needs no further `after`.

A feasible sequence leaves learners free to choose among reachable goals. `after` adds nothing to the learning scope or knowledge context and grants no recognition.

**What applies today.** The [recognition rules R1–R5](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough) specify when an ordinary goal a unit owns can be recognised before the whole unit is complete. A [recognised goal](repo:docs/concept/skill-graph/completion-semantics-clarification-2026-11-04.md) retains its meaning in other subjects. Work may also cease to be necessary in a particular scope because no outstanding obligation needs it. This creates no new individual evidence.

**What prior work demonstrates.** Interpreting the initial value and growth factor of an exponential function leaves the ability to calculate doubling time untested. Before merging similarly named goals, compare the performances required and the scoring rules that applied at the time. Earlier results retain their original meaning. Additional requirements still need evidence.

**What remains open.** A [proposal for expert review](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release) would distinguish a judgement about the whole unit from the release of individual goals for later planning. Alongside individual evidence, only reviewed releases of a unit’s own content goals from a fully passed unit version would count. A child unit could release its goals while the parent route was still open.

### Short Design Sheet {#sec:sga-ud-sheet anchors="7-short-design-sheet"}

1. **Learning promise.** Which one idea does the building block teach, and which question arouses curiosity? What can learners then do on their own?
2. **Prior knowledge.** Which action needs which prerequisite? What is first taught here? Is the [order](repo:docs/concept/skill-graph/learning-unit-progression.md#sec-declared-unit-order) justified, with any purely pedagogical `after` explained in the quality card?
3. **Course.** Can learners complete the core and its assessment without the extension? If a goal serves only as preparation, which next step needs it?
4. **Learning path.** How does the coach build on familiar ideas? Where does support fade? What can learners see about requirements and prior achievements before a direct attempt?
5. **Evidence.** Which part of the closing task reverses the question, and in which do learners interpret a finished approach? Which answer should pass? Which central misconception must surface even when the arithmetic is correct? Which goals do the task and scoring actually cover?
6. **Continuing.** How can learners resume after a mistake or a pause? What new situation can we use with learners to test whether they can transfer the idea?
