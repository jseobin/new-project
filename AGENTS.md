# Repository Agent Instructions

## Performance Harness

This repository includes a stack-agnostic performance harness. Use it before and after performance work so changes are repeatable, measurable, and reviewable.

Run these commands from the repository root:

```sh
./scripts/smoke-test.sh
./scripts/verify.sh
./scripts/benchmark.sh
```

The scripts are POSIX-compatible where practical and declare `#!/usr/bin/env sh`.

## Environment Overrides

Use overrides when auto-detection is not enough:

- `SMOKE_TEST_CMD`: extra project smoke test command.
- `VERIFY_CMD`: project verification command.
- `BENCHMARK_CMD`: benchmark command to time and record.
- `BENCHMARK_OUTPUT_DIR`: directory for JSONL benchmark output. Defaults to `benchmark-results`.

Examples:

```sh
VERIFY_CMD="npm test" ./scripts/verify.sh
BENCHMARK_CMD="npm run benchmark" ./scripts/benchmark.sh
BENCHMARK_OUTPUT_DIR="tmp/perf-results" ./scripts/benchmark.sh
```

## Safety Rules

Do not run deploy, publish, install, migration, or cleanup commands as part of verification or benchmarking. The harness refuses override commands containing these words. Auto-detection only runs common local verification and benchmark commands such as tests, builds, and benchmark targets.

Do not optimize application code in a harness-only change. Performance PRs should separate harness updates, measurements, and application optimizations unless the PR explicitly scopes them together.

## Review Expectations

Every performance PR should include:

- Baseline and candidate benchmark commands.
- Baseline and candidate JSONL result files or pasted records.
- A short explanation of measurement noise and environment.
- A regression review using `docs/performance/regression-review-checklist.md`.
- A summary based on `docs/performance/pr-summary-template.md`.

When a benchmark fails or regresses, follow `docs/performance/performance-investigation-workflow.md` before changing application code.
