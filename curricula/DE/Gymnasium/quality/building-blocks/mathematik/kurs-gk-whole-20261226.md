# Mathematics, the basic course of the upper secondary, as one course

Read on 2026-12-26 by claude-opus-5-6 in fresh sessions without tools. The reader took no part in cutting or writing the course. First every half-year or grade was read completely, with all lessons, exercises and closing tasks. Then the whole course was read from beginning to end in short form, with the closing tasks of the folders and the tasks at its end. The first readings gave 30 findings. The authors changed the course or gave a reason for each of them, and the last reading checked these decisions.

## The course

The course opens with rates of change, moves from the average rate through the instantaneous rate to the derivative function, and uses the water balance to look back from a rate to a stock. The rest of E1 builds the stock of functions (roots, powers, polynomials, sine, logarithm, exponential with a base amount) and adds a first strand on data, simulation and spread as well as positions in space. E2 turns the derivative into a tool: rules, monotonicity, extrema, curvature and the full investigation of a polynomial, then tangents, optimisation and reconstruction, before vectors lead to straight-line motion with a time parameter. Q1 starts with composing functions, which prepares the chain and product rules for exponential and sine models and for curves built from conditions; it then moves to linear systems and lines in space, transition matrices, and multi-stage chance up to the binomial coefficient. Q2 reverses the opening idea by recovering the net change from the rate through the integral, extends lines to planes with the scalar product, builds the binomial distribution on the counting from Q1, and gathers the calculus in models with parameters. Q3 uses the perpendicular to a plane for volumes of tilted solids, and takes the binomial model on to sampling without replacement, estimating a proportion and the idea of a hypothesis test. Changes of topic are real changes of strand, but each strand resumes where it stopped, and the cistern at the end returns to the stock and rate of the first building blocks.

## Prerequisites first

No building block depends on something central that is taught only later: composition now comes before the chain rule, the binomial coefficient before the binomial formula, the normal vector before angles and perpendiculars, and the binomial standard deviation before the spread of estimates. What remains is wording in single learning goals, such as integrals in becdd912, inflection points of sine curves in f6241e00 before E2, and linear maps in 41ac3082. The course also relies on exponential functions and tree diagrams from earlier school years, which the text above does not show.

## The folders

All 17 folders have a question of their own that is larger than the questions of their building blocks, and each closing task leads to an answer. The folders reported as unanswered are now closed: „Potenz- und Wurzelgraphen“ treats a shifted reciprocal curve with its gap and limiting height, „Von Vorgaben zur Kurvengleichung“ combines joining conditions with the lowest and steepest points, and „Wechsel zwischen Gruppen“ calculates back through two transitions. „Richtungen und Ebenen“ now goes from three measured points to the angle, and „Modelle mit Parametern“ needs a parameter-dependent extremum with a case distinction. In „Wachstum und Dämpfung“ the limiting temperature from the second building block is hardly used in the closing task, which does not affect the answer to the question of the folder.

## The end

The Abitur paper adds up correctly (25 + 55 = 80 BE, pass mark 36 BE = 45 per cent), I found every task solvable with the content of the course, and it covers calculus, geometry and stochastics, including reasoning, judging claims and a decision rule. The cistern review checks rate, stock, integral and initial value together; its maximum of 32.5 cubic metres narrowly exceeds the 32 cubic metres on offer, so the decision really depends on the calculation. Volumes of solids and estimating a proportion are not tested at the very end, but the closing tasks of their folders test them thoroughly.

## Both languages

The English titles and questions say the same as the German ones, and all 17 folders and all building blocks have a counterpart. Differences are only in word choice, for example trolley and cart for Wagen, gradient and slope for Steigung, or tank in the title and cistern in the question of 1b8ff538. None of them changes the mathematics or the question.

## The findings of the first readings

I recalculated the closing tasks changed after the findings, and they work: in ff177394 the reflected copy has its gap at x = -3 and approaches -2 from below; in 3d865c99 the contacts are ±2 and ±3, and for the second run 1, 2 and -3; in a3ab424b 104 kg leads back to 110 and then 121 kg, while 176 kg leads to 242 and then an impossible 363 kg. In 07f61693 the lowest point is 62.5 mm high at 5 mm from the left seam and the steepest point is the right seam; in 679ac012 the three points give the normal (4; -1; 4); in 5805979c only b = 4 meets the requirement, because the colleague's value gives only about 192 mm. The new position of 1e144cff and the new idea of b18c180c are visible in the text and resolve their findings. Changes inside lessons cannot be seen above, so I could only judge the reasons given for them, and these are sound. The four rejections are acceptable, although two rest on building blocks from grade 8 and 10 and one on an image that I cannot see here.

Not accepted as findings:

- E1: 92f2cb68 should come before the folder „Potenz- und Wurzelgraphen“ because properties of exponential functions are used earlier. I follow the authors: ff177394 and ef8fd5d8 need only the growth factor and the basic graph, which the authors place in grade 10. The logarithm mentioned in 92f2cb68 has already been taught in ef8fd5d8. The grade 10 building blocks themselves are not shown above.
- E2: The lesson in 92551433 refers to a target image that does not exist. The authors name the image, its learning goal and its points A(1|2|1) and B(4|3|3), and state that it is shown in the chat. The finding came from reading the text without images; I cannot check the image myself.
- Q1: 41ac3082 uses tree diagrams and path rules before 6951b525. According to the authors, multiplying along a path and adding separate paths are taught in grade 8. Moreover, a5f78be8 already calculates new states as sums of products of proportions, so the step is prepared within the course.
- Q3: Points and pass mark appear in only some closing tasks. This is a matter of presentation, not of content. According to the authors, the marking sheet for every task contains both, so assessment is secured; it stays on the list of known points.

## Known points

- The learning goal on digital tools in becdd912 names integrals, which are not taught until Q2.
- The learning goals of f6241e00 mention inflection points of sine curves, but inflection points are not introduced until efb18bcb.
- A learning goal in 41ac3082 speaks of linear maps, although the course only introduces matrices for tables and transitions.
- The model solution in 3eba91d0 writes an interval with a comma instead of a semicolon.
- Some references back are missing: 0f32634e to cell references, 320da62a to 059a8c71, and 3827bb10 and b0caf04f to the logarithm explained earlier.
- Some closing tasks state points and a pass mark and others do not, so learners working alone do not always see when they have passed.
- Volumes of solids and estimating a proportion do not appear in the final tasks, and transition matrices appear only in an optional one.
- The English wording varies between trolley and cart, gradient and slope, and tank and cistern.

Map reviewed `sha256:db3f4b903225bdeba190a6c65c515d2c30885ea1e66bafbba84cb33c519c067a`.

Result: confirmed

## The same day

After this reading one closing task lost a prerequisite that another prerequisite of it already contains. No text and no place in the course changed. The new edition of the map is sha256:db3f4b903225bdeba190a6c65c515d2c30885ea1e66bafbba84cb33c519c067a.
