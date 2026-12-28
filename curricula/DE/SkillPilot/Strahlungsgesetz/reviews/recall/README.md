# Recall decisions for Planck's Radiation Law

This folder holds the recall decisions of the course and their check.

- [`decisions.json`](decisions.json) holds one decision for each of the 38 understanding goals: spaced recall with cards (30 goals) or retrieval in the closing task of the block (eight goals). Each decision gives its reason, its card ids and the digests of the texts it read. A changed goal text, task or deck fails the check until the decision is read again.
- [`check.py`](check.py) checks the ledger against the catalog and the decks.

A card asks for one thing that a learner needs again later: a relation, a reason in one sentence or the meaning of a symbol. An argument in several steps gets no card. The learner carries it out again in the closing task.

The cards are in two decks, one per part, with 11 and 19 cards. The deck is the last goal of its part, after the connecting building block. A card enters the learner's box only when every goal it recalls (`originGoalIds`) is passed or credited; the backend decides this. [Card release predicate](../../../../../../backend/src/main/java/com/skillpilot/backend/service/srs/SrsCardRelease.java)

## Reproduction

Run these commands from the repository root with the repository's backend Java toolchain configured.

```sh
python3 curricula/DE/SkillPilot/Strahlungsgesetz/reviews/recall/check.py
(cd backend && ./gradlew test --tests '*ClaudeV1PlanckWalkthroughIntegrationTest*')
```
