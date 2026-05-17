#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
failures=0

log() {
  printf '%s\n' "$*"
}

pass() {
  printf 'PASS: %s\n' "$*"
}

fail() {
  printf 'FAIL: %s\n' "$*" >&2
  failures=$((failures + 1))
}

check_safe_command() {
  command_text=$1
  lower_text=$(printf '%s' "$command_text" | tr '[:upper:]' '[:lower:]')

  case " $lower_text " in
    *" deploy"*|*" publish"*|*" install"*|*" migrate"*|*" migration"*|*" cleanup"*)
      printf 'Refusing unsafe smoke test command: %s\n' "$command_text" >&2
      return 1
      ;;
  esac

  return 0
}

check_file() {
  path=$1
  if [ -f "$ROOT_DIR/$path" ]; then
    pass "$path exists"
  else
    fail "$path is missing"
  fi
}

check_executable() {
  path=$1
  if [ -x "$ROOT_DIR/$path" ]; then
    pass "$path is executable"
  else
    fail "$path is not executable"
  fi
}

check_contains() {
  path=$1
  pattern=$2
  description=$3

  if [ -f "$ROOT_DIR/$path" ] && grep -q "$pattern" "$ROOT_DIR/$path"; then
    pass "$description"
  else
    fail "$description"
  fi
}

log "Running performance harness smoke test"

check_file "AGENTS.md"
check_file "scripts/smoke-test.sh"
check_file "scripts/verify.sh"
check_file "scripts/benchmark.sh"
check_file "docs/performance/benchmark-results.md"
check_file "docs/performance/benchmark-result.schema.json"
check_file "docs/performance/pr-summary-template.md"
check_file "docs/performance/regression-review-checklist.md"
check_file "docs/performance/performance-investigation-workflow.md"

check_executable "scripts/smoke-test.sh"
check_executable "scripts/verify.sh"
check_executable "scripts/benchmark.sh"

check_contains "AGENTS.md" "VERIFY_CMD" "AGENTS.md documents VERIFY_CMD"
check_contains "AGENTS.md" "BENCHMARK_CMD" "AGENTS.md documents BENCHMARK_CMD"
check_contains "AGENTS.md" "SMOKE_TEST_CMD" "AGENTS.md documents SMOKE_TEST_CMD"
check_contains "AGENTS.md" "BENCHMARK_OUTPUT_DIR" "AGENTS.md documents BENCHMARK_OUTPUT_DIR"
check_contains "docs/performance/benchmark-result.schema.json" "\"schemaVersion\"" "benchmark schema includes schemaVersion"
check_contains "docs/performance/benchmark-result.schema.json" "\"durationMs\"" "benchmark schema includes durationMs"

if [ "$failures" -ne 0 ]; then
  printf 'Smoke test failed with %s issue(s).\n' "$failures" >&2
  exit 1
fi

if [ -n "${SMOKE_TEST_CMD:-}" ]; then
  check_safe_command "$SMOKE_TEST_CMD"
  log "Running SMOKE_TEST_CMD: $SMOKE_TEST_CMD"
  (cd "$ROOT_DIR" && sh -c "$SMOKE_TEST_CMD")
fi

log "Smoke test passed."
