#!/usr/bin/env bash
# From the repository root, replay the earlier first passes without accepting or altering them.
set -euo pipefail
dir="$(cd "$(dirname "$0")" && pwd)"
both=()
for step in first second; do
  if [[ "$step" == first ]]; then letter=a; else letter=b; fi
  round="$dir/round-$letter"
  both+=("--$step-bundle" "$dir/review-bundle-manifest.json"
         "--$step-input" "$dir/description-review-input.json"
         "--$step-campaign" "$round/description-review-campaign.json"
         "--$step-batches-dir" "$round/batches"
         "--$step-results-dir" "$round/results")
done
app/node_modules/.bin/tsx app/scripts/validateGoalDescriptionReviewDualRound.ts "${both[@]}" | cmp "$dir/comparison.json" -
