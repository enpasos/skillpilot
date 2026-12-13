# Understanding evidence for the vector refresher

The four records in [u0.jsonl](u0.jsonl) cover the four understanding goals of U0. Each has an observable performance in German and English, a variation and two worked transfer cases. The review uses the [mathematics criteria for positive understanding evidence](../../../../../../curricula/DE/Gymnasium/quality/goal-evidence/prompts/mathematik-positive-understanding-evidence-profile-criteria-v2.md) and the existing [v2 record format](../../../../../../contracts/goal-evidence/v2/goal-evidence-profile.schema.json). The records are AI candidates. The two goal books validate their current edition and display their review status.

## Learning path and assessment

At entry learners can work with signed numbers and solve a linear equation in one unknown. Reading coordinates then supplies the axis order used by all three calculation goals. Displacement, linear combination and dot product can be learned in any order after coordinates. In U1 these operations support the geometry of the row picture, combinations of columns and multiplication by a matrix. U0 has one core, one self-test and no recall deck. Its understanding goals are practised in the refresher and again in U1.

For example, the displacement lesson first forms the directed difference of two points. It then uses the endpoint and a known displacement to recover the start and checks the result by moving forward. The learner next works on new points without a supplied calculation. In the released self-test, the learner also reverses a three-dimensional displacement and accounts for its sign. The same progression from a worked calculation to a new inverse problem is present in the other three goals. The assessment supplies the data. It requires the learner to write the steps.

Each of the four skills has three rubric points. Omitting all work on any one skill leaves at most 9/12, below the pass mark of 10. For instance, giving the other nine correct answers while leaving the entire dot-product question empty earns 9. Two independent copying errors in otherwise mathematically correct work cost at most one point altogether, leaving at least 11. A correct method using endpoint plus the negative of the displacement is equivalent to subtracting that displacement. Omitting two one-point reverse questions while answering the rest correctly still earns 10. Feedback about individual reverse questions therefore follows the submitted answers.

## Review and scope

[Independent reading A](u0-review-a.md) and [independent reading B](u0-review-b.md) examine the four goal texts, scope, prerequisites and the two fresh cases per goal. Reading A found five prompts that needed to elicit their stated reasoning more clearly. The revised wording asks for the relevant component, sign or contribution and identifies which position remains fixed. Both readers checked the final data. A [visual review of the eight DE/EN placements](u0-visuals.md) checked the current text and figure together. It found and corrected the missing scale factor in the English screen-reader description of the linear combination. The [recall decisions](../recall/decisions.json) identify where each skill is retrieved in a problem.

Both book configurations include the same records. The course regression checks the four expected goal IDs in each built edition. From the repository root run `cd app && npx tsx scripts/testLinearAlgebraUnitsOnClusters.ts`.

The records describe performances to look for. Actual learner work, its score and its history belong to the separate learner record.
