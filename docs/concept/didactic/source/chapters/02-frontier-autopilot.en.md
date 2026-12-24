## Frontier Goal Selection Strategies and Autopilot {#sec:frontier-autopilot}

A learner who can explain motion from a graph might want to calculate acceleration next. The backend checks whether that goal is already within reach. The **frontier** contains the goals available for the next step. The learning strategy orders suggestions. **AutoPilot** determines who chooses the next goal.

### Frontier goal selection strategies {#sec:selection-strategies}

The backend considers the Personal Curriculum, current focus, prerequisites and prior results. Standard mode checks prerequisites within the focus. In strict mode, unmet prerequisites outside the focus can also block entry. Narrowing the focus alone grants no credit for outside prerequisites. [Context and Views](repo:docs/concept/skill-graph/context-and-views.en.md)

#### Strategy 1: Random (*Abwechslung*)

The Cockpit shuffles the individual goals on display. This gives learners who like switching topics a varied list. The order on screen does not determine which goal the backend starts automatically.

#### Strategy 2: Sequential (*Schritt für Schritt*)

The Cockpit preserves the order of the offered goals. After completion during free study, AutoPilot first stays in the same section of the learning tree. The closing task of a block therefore comes before the next block begins. If the goals of the section still need prior knowledge, that knowledge comes next. After a preparation and between exam tasks it picks the goal of the section that is closest in subject matter. Recommended preparation can take priority. Once the section is finished, AutoPilot continues in the next larger section. After that, the first eligible goal on the ordered frontier is a candidate. Voluntary work starts only on request.

#### Strategy 3: Unit by Unit (*Einheit für Einheit* — target default; `F13` pending)

This proposed strategy would help learners finish a unit they have started, including its assessments. The `after` order between sibling units guides recommendations. It adds no prerequisites to the scope and blocks no eligible goal.

Starting at the root, the procedure considers only children with an eligible goal at each level. A unit that is both started and due next comes first. Other children due next follow, then other started units and finally the remaining candidates. The same order applies within the chosen unit. Completion covers the learner’s share of the unit, including its required assessments and card recall. Learner choice, a plan being followed and the rules for unit openings still apply. [Graph Definition on Unit by Unit](repo:docs/concept/skill-graph/learning-unit-progression.md#sec-unit-by-unit)

**Open proposal of 19 November.** A deliberate choice to enter a unit with outstanding prerequisites would apply only to that unit. The backend would check prerequisites again when making the next regular recommendation. The [frontier proposal](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release) discusses which skills demonstrated for a specific unit revision could count.

### Autopilot mode {#sec:autopilot-mode}

Once the Personal Curriculum is set up, the entire learning path must be available in coach chat, including study with a plan. The Cockpit and learning map are optional. [Product decision](repo:AGENTS.md#binding-product-decision-on-learning-entirely-in-coach-chat)

#### Current runtime behavior

- **AutoPilot off.** The coach offers the eligible goals. The learner chooses in chat. When following a plan, its next goal appears first. Without a plan, the Claude coach first names the goal that continues the current unit up to its closing task. “Continue” selects that goal. Naming just a subject switches focus and leaves the goal open.
- **AutoPilot on.** The backend chooses from the same frontier. When the learner follows a plan, plan continuation takes priority. The learner can still ask for another goal from the offer. Assessments and unit assignments have their own rules for continuing.
- **After completion.** Once the save is confirmed, the coach reports success and names the next goal if the backend has selected one. Even if that goal is already active, the learner has time for questions or a break. Teaching the new goal begins once the learner wants to continue.

Reading the coach context saves no goal choice. During free study, Claude and ChatGPT can receive the backend’s choice on entry when no goal is active. The coach then starts the marked goal in a separate step. The [coach interface](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.en.md) describes the conditions and version requirements.

#### Configuration and persistence

Learners can set their strategy, AutoPilot and strict mode in *Personal Curriculum*. The backend saves preferences in `Learner` across devices. A `PUT /api/ui/learners/{skillpilotId}/preferences` request can update `learningStrategy`, `autoPilot`, `strictMode` and `showGoalVisualizationsInChat` individually. Omitted fields keep their values.

See @ref{sec:plan-status-selection} for how the next study steps relate to a daily or weekly target.
