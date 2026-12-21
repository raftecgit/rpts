#!/usr/bin/env bash
# RPTS Sprint 02 release-candidate local validation.
# Does not install dependencies, alter source, build/start containers,
# commit, push, tag or publish anything. Tests/build can create ignored artifacts.
set -euo pipefail

usage() {
  printf 'Usage: bash scripts/validate-sprint-02.sh [--engine-only]\n'
}

engine_only=false
case "${1:-}" in
  '') ;;
  --engine-only) engine_only=true ;;
  -h|--help) usage; exit 0 ;;
  *) usage >&2; exit 2 ;;
esac
if (( $# > 1 )); then usage >&2; exit 2; fi

cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
root="$PWD"

run() {
  printf '\n>>>'
  printf ' %q' "$@"
  printf '\n'
  "$@"
}

echo '===================================================='
echo ' RPTS — Sprint 02 — Release Candidate Validation'
echo '===================================================='
printf 'Repository: %s\n' "$root"

for executable in node npm git sha256sum find sort; do
  command -v "$executable" >/dev/null || {
    echo "ERROR: Missing command: $executable" >&2
    exit 1
  }
done

run node -v
run npm -v

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  run git status --short --branch
  run git diff --check
  run git diff --cached --check
elif [[ "$engine_only" == false ]]; then
  echo 'ERROR: Run full validation inside the RPTS Git repository.' >&2
  exit 1
fi

manifest='docs/testing/sprint-02-checkpoint-files.sha256'
if ! sha256sum --check --quiet "$manifest"; then
  echo 'ERROR: One or more checkpoint files differ from the packaged baseline.' >&2
  echo 'Review the differences; do not overwrite deliberate local edits automatically.' >&2
  exit 1
fi
echo 'Checkpoint integrity: all 60 baseline files match.'

if [[ ! -x node_modules/.bin/tsc || ! -x node_modules/.bin/vitest ]]; then
  echo 'ERROR: Local dependencies are missing. Install using npm ci, then rerun.' >&2
  exit 1
fi

# Include every simulation engine test (including spatial tests).
mapfile -d '' -t engine_tests < <(
  find tests/unit/engine tests/integration/simulation -type f -name '*.test.ts' -print0 | sort -z
)

if (( ${#engine_tests[@]} == 0 )); then
  echo 'ERROR: No engine test files found.' >&2
  exit 1
fi

run ./node_modules/.bin/tsc --noEmit --ignoreConfig --strict \
  --target es2022 --module esnext --moduleResolution bundler \
  --lib es2022 --skipLibCheck \
  engine/core/index.ts engine/events/index.ts engine/scheduler/index.ts \
  engine/entities/index.ts engine/resources/index.ts engine/jobs/index.ts \
  engine/simulation/index.ts "${engine_tests[@]}"

run npm run test:coverage

if [[ "$engine_only" == true ]]; then
  printf '\nPASS: Checkpoint integrity, standalone engine TypeScript and Vitest regression.\n'
  echo 'SKIPPED: Full Nuxt build, browser E2E and Compose validation.'
  exit 0
fi

run npm run typecheck
run npm run build
run npm run test:e2e

command -v docker >/dev/null || {
  echo 'ERROR: Docker command is missing.' >&2
  exit 1
}

run docker compose -f compose.dev.yaml config --quiet
run docker compose -f compose.prod.yaml config --quiet
run git status --short --branch

printf '\nPASS: Full local source/test/build/Compose configuration checks.\n'
echo 'PENDING: Rebuild/start the intended production container, check HTTP health'
echo 'and execute GitHub CI/release validation separately.'
