#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
commands_run=0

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
      printf 'Refusing unsafe verification command: %s\n' "$command_text" >&2
      return 1
      ;;
  esac

  return 0
}

run_checked() {
  name=$1
  command_text=$2

  check_safe_command "$command_text"
  commands_run=$((commands_run + 1))
  log "Running $name: $command_text"
  (cd "$ROOT_DIR" && sh -c "$command_text")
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

run_node_checks() {
  manager=$(detect_node_package_manager 2>/dev/null || true)
  [ -n "$manager" ] || return 0

  if package_has_script test; then
    run_checked "node tests" "$manager run test"
  fi
  if package_has_script build; then
    run_checked "node build" "$manager run build"
  fi
}

run_python_checks() {
  if [ ! -f "$ROOT_DIR/pyproject.toml" ] &&
     [ ! -f "$ROOT_DIR/pytest.ini" ] &&
     [ ! -d "$ROOT_DIR/tests" ]; then
    return 0
  fi

  if [ -f "$ROOT_DIR/uv.lock" ] && command_exists uv; then
    run_checked "python tests via uv" "uv run --no-sync pytest"
  elif [ -f "$ROOT_DIR/poetry.lock" ] && command_exists poetry; then
    run_checked "python tests via poetry" "poetry run pytest"
  elif command_exists pytest; then
    run_checked "python tests" "pytest"
  fi
}

run_go_checks() {
  if [ -f "$ROOT_DIR/go.mod" ] && command_exists go; then
    run_checked "go tests" "go test ./..."
  fi
}

run_rust_checks() {
  if [ -f "$ROOT_DIR/Cargo.toml" ] && command_exists cargo; then
    run_checked "rust tests" "cargo test"
  fi
}

run_make_checks() {
  command_exists make || return 0

  if make_has_target test; then
    run_checked "make test" "make test"
  fi
  if make_has_target build; then
    run_checked "make build" "make build"
  fi
}

log "Running repository verification"

if [ -n "${VERIFY_CMD:-}" ]; then
  run_checked "VERIFY_CMD" "$VERIFY_CMD"
else
  run_checked "harness smoke test" "./scripts/smoke-test.sh"
  run_node_checks
  run_python_checks
  run_go_checks
  run_rust_checks
  run_make_checks
fi

if [ "$commands_run" -eq 1 ] && [ -z "${VERIFY_CMD:-}" ]; then
  log "No application checks detected; harness verification passed with app checks skipped."
fi

log "Verification finished."
