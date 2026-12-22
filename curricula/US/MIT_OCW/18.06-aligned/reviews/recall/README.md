# Recall decisions for Linear Algebra

This folder holds the recall decisions of the course and their check.

- [`decisions.json`](decisions.json) holds one decision for each of the 115 understanding goals: spaced recall with cards (106 goals) or retrieval in a named course problem (nine goals). Each decision gives its reason, its card ids and the digests of the texts it read. A changed goal text, task or deck fails the check until the decision is read again.
- [`check.py`](check.py) checks the ledger against the catalog and the decks.
- [`u6.md`](u6.md) is a recall review of the edition of 13 December 2026.
- [`cards-2026-12-18-reading.md`](cards-2026-12-18-reading.md) is the independent reading of the cards and the 18 decisions changed by the findings fix of 18 December 2026. Its [correction reading](../understanding/cards-and-pivots-correction-reading.md) confirmed the decisions, the counts and the cards except one sentence on card `dcb4ddbc`. That sentence was changed afterwards in the words it prescribed, and a [later reading](../understanding/whole-course-second-correction-reading.md) confirmed it.

The [review of roots of unity](../understanding/further-goals-2026-12-20.md) and the [review of 15 more cards](../understanding/recall-2026-12-20.md) cover the bilingual changes of 20 December 2026.

On 21 December 2026 the English lesson on elimination gained the definitions of *augmented matrix* and *multiplier*. Its decision was read again and stays: the card asks for exactly the quotient that the lesson now names, and its "augmented row" is a row of the matrix the lesson now defines. This was read by the agent that made the change, not by an independent reader.

The cards of the course are in three decks, one per part, with 49, 31 and 37 cards, 117 in all. The deck is the last goal of its part, after the connecting building block. A card enters the learner's box only when every goal it recalls (`originGoalIds`) is passed or credited; the backend decides this. [Card release predicate](../../../../../../backend/src/main/java/com/skillpilot/backend/service/srs/SrsCardRelease.java)

**Older names.** Records and texts that name units U0 to U15 and U6b, among them the `unitId` fields of the ledger, refer to the edition of 13 December 2026. The [course README](../../README.md#notes-on-the-edition-of-13-december-2026) gives the building blocks of each unit. Every card kept its id.

## Reproduction

Run these commands from the repository root with the repository's backend Java toolchain configured.

```sh
python3 curricula/US/MIT_OCW/18.06-aligned/reviews/recall/check.py
(cd backend && ./gradlew test --tests '*ClaudeV1LinearAlgebraWalkthroughIntegrationTest.bothDeckEditionsReleaseEachCardOnlyAfterEveryOriginIsMastered')
```

The backend test reads the learner-facing locks of every deck with no goal passed, all goals passed and each single goal missing in turn, in both languages.
