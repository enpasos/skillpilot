# Memory-card deck source format 2

Every canonical German Gymnasium deck under `curricula/DE/Gymnasium/memory-decks/`
declares `"schemaVersion": 2` and conforms to
[memory-deck.schema.json](memory-deck.schema.json). Format 2 adds the card field
`originGoalIds`: the understanding goals of the card, that is the canonical
ordinary atomic goals whose learning the card supports. The list is non-empty,
free of duplicates and, as a set, equal to the `originGoalIds` of the card's kept
record in the active memory-card review ledger. A card without a review record
and without another source of the relation carries no field; the relation is
never inferred.

Earlier decks carried either no version marker or `"schemaVersion": 1`. Neither
was bound to a schema. Some of them already carried `originGoalIds`; others
encoded the relation as `goal:<id>` tags.

## The retired `goal:<id>` tags

The tag `goal:<id>` is the retired encoding of the same relation. Readers use
`originGoalIds` and fall back to `goal:` tags only for a card that does not carry
the field (`cardOriginGoalIds` in `app/src/utils/memoryCardOrigins.ts`).

Some Mathematics, Physics and Chemistry decks retain `goal:` tags. The
fingerprints of their kept card reviews (`memory-card-review-v1`) cover the
complete tag list. While a card keeps such tags they must name exactly the
set in `originGoalIds`. Removing them changes those fingerprints and therefore
needs refreshed review records in the affected subjects. A
new `goal:` tag without the same `originGoalIds` fails validation.

## Validation

- `python3 scripts/validate_schemas.py` validates every deck against the schema.
  It also requires unique card IDs, exact `goal:` tag mirrors and the same card
  IDs and `originGoalIds` in an `.en.json` variant as in its German deck.
- `npm --prefix app run quality:memory-card-review:check:all` compares each card
  of a format-2 deck with its kept review record. A missing or different
  `originGoalIds` set is a blocking issue.
- `npm --prefix app run check:memory-deck-origins` confirms that the decks equal
  the deterministic derivation from the active review ledgers.
  `npm --prefix app run sync:memory-deck-origins` writes it.

## Packages

The standalone curriculum packages through v1.5 use the closed card-deck
format `1.0`. Its runtime reads `goal:<id>` tags. The compiler omits the
source fields `schemaVersion` and `originGoalIds` and writes the exact origins
of each card in every language as tags. Existing mirrors stay unchanged.
Projection never infers an origin. The reviewed Mathematics release requires
each card to match its kept decision and every language to use the same
card identifiers in the same order. A missing decision or origin fails the build.

On cards that need generated tags, `skillpilot:origin-mirror` marks the added
tags as package metadata. The variant `skillpilot:origin-mirror-only` restores
an absent tag list. Both markers are reserved for the package. The backend
reads the origins before removing generated tags from practice fingerprints.
Both the backend and the app use only authored tags for card selection.
A change to an authored tag remains detectable and prior results stay valid. The compiler and its independent validator
also compare origins with the kept card review. The review evidence travels
separately and can be absent at runtime.

Older packages with missing origins need a rebuild. A package version with
its own `originGoalIds` field remains open in issue #192.

The subject export (`app/scripts/buildSkillpilotExportPackage.ts`) ships decks as
authored. Its `schemas/flashcard-deck.schema.json` declares `schemaVersion` and
`originGoalIds`, its validator requires every exported origin goal to resolve in
the exported landscape, and the MEM/FWU roundtrip carries the field as
`sp:originGoalId`.
