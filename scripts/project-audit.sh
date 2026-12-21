#!/usr/bin/env bash

set -uo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1

FAILURES=0

run_check() {
    printf '\n'
    echo "=================================================="
    echo "$1"
    echo "=================================================="

    shift

    if "$@"; then
        echo "[PASS]"
    else
        echo "[FAIL]"
        FAILURES=$((FAILURES + 1))
    fi
}

echo "=================================================="
echo " RAFTEC - RPTS PROJECT AUDIT"
echo "=================================================="

echo "Date: $(date -Iseconds)"
echo "Host: $(hostname)"
echo "Project: $(pwd)"

run_check "01 - NODE VERSION" node --version

run_check "02 - NPM VERSION" npm --version

run_check "03 - GIT BRANCH" git branch --show-current

run_check "04 - GIT STATUS" git status --short

run_check "05 - RECENT COMMITS" git log -8 --oneline

run_check "06 - DEPENDENCIES" npm list --depth=0

run_check "07 - TYPESCRIPT VALIDATION" npm run typecheck

run_check "08 - AUTOMATED TESTS" npm run test

run_check "09 - PRODUCTION BUILD" npm run build

run_check "10 - DOCKER VERSION" docker --version

run_check "11 - DOCKER COMPOSE VERSION" docker compose version

run_check "12 - DEVELOPMENT COMPOSE VALIDATION" \
    docker compose -f compose.dev.yaml config --quiet

run_check "13 - PRODUCTION COMPOSE VALIDATION" \
    docker compose -f compose.prod.yaml config --quiet

run_check "14 - DEVELOPMENT CONTAINERS" \
    docker compose -f compose.dev.yaml ps

run_check "15 - DEVELOPMENT HEALTH CHECK" \
    curl --fail --silent --show-error \
    --connect-timeout 3 \
    --max-time 10 \
    http://localhost:3200/api/health

run_check "16 - GIT DIFF VALIDATION" git diff --check

echo
echo "=================================================="
echo " AUDIT SUMMARY"
echo "=================================================="

echo "Failed checks: $FAILURES"

if [ "$FAILURES" -eq 0 ]; then
    echo "RESULT: PASSED"
    exit 0
else
    echo "RESULT: FAILED"
    exit 1
fi
