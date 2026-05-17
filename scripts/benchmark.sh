#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
OUTPUT_DIR=${BENCHMARK_OUTPUT_DIR:-benchmark-results}

log() {
  printf '%s\n' "$*"
}

command_exists() {
  command -v "$1" >/dev/null 2>&1
}

check_safe_command() {
  command_text=$1
  lower_text=$(printf '%s' "$command_text" | tr '[:upper:]' '[:lower:]')

  case " $lower_text " in
    *" deploy"*|*" publish"*|*" install"*|*" migrate"*|*" migration"*|*" cleanup"*)
      printf 'Refusing unsafe benchmark command: %s\n' "$command_text" >&2
      return 1
      ;;
  esac

  return 0
}

json_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g; s/	/\\t/g'
}

timestamp_utc() {
  date -u '+%Y-%m-%dT%H:%M:%SZ'
}

timestamp_file() {
  date -u '+%Y-%m-%dT%H%M%SZ'
}

now_ms() {
  seconds=$(date -u '+%s')
  printf '%s000\n' "$seconds"
}

git_commit() {
  git -C "$ROOT_DIR" rev-parse --verify HEAD 2>/dev/null || printf '%s\n' uncommitted
}

git_branch() {
  git -C "$ROOT_DIR" branch --show-current 2>/dev/null || printf '%s\n' unknown
}

os_name() {
  uname -s 2>/dev/null || printf '%s\n' unknown
}

detect_node_package_manager() {
  [ -f "$ROOT_DIR/package.json" ] || return 1

  if [ -f "$ROOT_DIR/bun.lockb" ] || [ -f "$ROOT_DIR/bun.lock" ]; then
    command_exists bun && { printf '%s\n' bun; return 0; }
  fi
  if [ -f "$ROOT_DIR/pnpm-lock.yaml" ]; then
    command_exists pnpm && { printf '%s\n' pnpm; return 0; }
  fi
  if [ -f "$ROOT_DIR/yarn.lock" ]; then
    command_exists yarn && { printf '%s\n' yarn; return 0; }
  fi
  command_exists npm && { printf '%s\n' npm; return 0; }

  return 1
}

package_has_script() {
  script_name=$1
  [ -f "$ROOT_DIR/package.json" ] || return 1
  grep -Eq "\"$script_name\"[[:space:]]*:" "$ROOT_DIR/package.json"
}

make_has_target() {
  target=$1
  [ -f "$ROOT_DIR/Makefile" ] || [ -f "$ROOT_DIR/makefile" ] || return 1
  make -n "$target" >/dev/null 2>&1
}

detect_benchmark_command() {
  manager=$(detect_node_package_manager 2>/dev/null || true)
  if [ -n "$manager" ]; then
    if package_has_script benchmark; then
      printf '%s|%s\n' "node:benchmark" "$manager run benchmark"
      return 0
    fi
    if package_has_script bench; then
      printf '%s|%s\n' "node:bench" "$manager run bench"
      return 0
    fi
  fi

  if [ -f "$ROOT_DIR/Cargo.toml" ] && command_exists cargo && [ -d "$ROOT_DIR/benches" ]; then
    printf '%s|%s\n' "rust:cargo-bench" "cargo bench"
    return 0
  fi

  if [ -f "$ROOT_DIR/go.mod" ] && command_exists go &&
     find "$ROOT_DIR" -name '*_test.go' -type f -exec grep -q 'func Benchmark' {} \; -print -quit 2>/dev/null | grep -q .; then
    printf '%s|%s\n' "go:bench" "go test -bench=. ./... -run '^$'"
    return 0
  fi

  if [ -f "$ROOT_DIR/pyproject.toml" ] &&
     grep -q 'pytest-benchmark' "$ROOT_DIR/pyproject.toml" &&
     command_exists pytest; then
    printf '%s|%s\n' "python:pytest-benchmark" "pytest --benchmark-only"
    return 0
  fi

  if command_exists make && make_has_target benchmark; then
    printf '%s|%s\n' "make:benchmark" "make benchmark"
    return 0
  fi
  if command_exists make && make_has_target bench; then
    printf '%s|%s\n' "make:bench" "make bench"
    return 0
  fi

  return 1
}

write_record() {
  output_file=$1
  benchmark_name=$2
  command_text=$3
  status=$4
  duration_ms=$5
  notes=$6

  timestamp=$(timestamp_utc)
  commit=$(git_commit)
  branch=$(git_branch)
  os=$(os_name)
  shell_name=${SHELL:-sh}

  printf '{"schemaVersion":1,"timestamp":"%s","gitCommit":"%s","branch":"%s","benchmark":"%s","command":"%s","status":"%s","durationMs":%s,"unit":"ms","value":%s,"environment":{"os":"%s","shell":"%s"},"notes":"%s"}\n' \
    "$(json_escape "$timestamp")" \
    "$(json_escape "$commit")" \
    "$(json_escape "$branch")" \
    "$(json_escape "$benchmark_name")" \
    "$(json_escape "$command_text")" \
    "$(json_escape "$status")" \
    "$duration_ms" \
    "$duration_ms" \
    "$(json_escape "$os")" \
    "$(json_escape "$shell_name")" \
    "$(json_escape "$notes")" >> "$output_file"
}

mkdir -p "$ROOT_DIR/$OUTPUT_DIR"
output_file="$ROOT_DIR/$OUTPUT_DIR/$(timestamp_file).jsonl"

if [ -n "${BENCHMARK_CMD:-}" ]; then
  benchmark_name="custom:BENCHMARK_CMD"
  command_text=$BENCHMARK_CMD
else
  detected=$(detect_benchmark_command 2>/dev/null || true)
  if [ -n "$detected" ]; then
    benchmark_name=${detected%%|*}
    command_text=${detected#*|}
  else
    write_record "$output_file" "harness:skipped" "" "skipped" 0 "No benchmark command detected. Set BENCHMARK_CMD to record application benchmarks."
    log "No benchmark command detected; wrote skipped record to $OUTPUT_DIR/$(basename "$output_file")."
    exit 0
  fi
fi

check_safe_command "$command_text"
log "Running benchmark $benchmark_name: $command_text"

start_ms=$(now_ms)
set +e
(cd "$ROOT_DIR" && sh -c "$command_text")
exit_code=$?
set -e
end_ms=$(now_ms)
duration_ms=$((end_ms - start_ms))

if [ "$exit_code" -eq 0 ]; then
  write_record "$output_file" "$benchmark_name" "$command_text" "pass" "$duration_ms" "Benchmark command completed successfully."
  log "Benchmark passed; wrote result to $OUTPUT_DIR/$(basename "$output_file")."
else
  write_record "$output_file" "$benchmark_name" "$command_text" "fail" "$duration_ms" "Benchmark command exited with code $exit_code."
  log "Benchmark failed; wrote result to $OUTPUT_DIR/$(basename "$output_file")." >&2
  exit "$exit_code"
fi
