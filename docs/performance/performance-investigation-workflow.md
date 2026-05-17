# Performance Investigation Workflow

Follow this process before optimizing application code.

1. Reproduce the suspected regression or slow path with a command that can run locally.
2. Capture a baseline with `./scripts/benchmark.sh` on the current base commit.
3. Capture a candidate result with the same command and comparable machine load.
4. Confirm the result is repeatable enough to review. If results are noisy, run more samples and report the range.
5. Identify the affected dimension: startup time, throughput, latency, memory, I/O, CPU, bundle size, or build time.
6. Isolate one variable. Avoid combining refactors, dependency changes, and algorithm changes in the same measurement.
7. Form one hypothesis and test it with the smallest safe code or configuration change.
8. Keep the benchmark record and the command in the PR summary.
9. If the hypothesis fails, record what was ruled out before trying the next one.
10. Stop after repeated failed fixes and reassess the architecture instead of stacking speculative changes.

## Command Selection

Prefer project-native commands that are already present:

- Node: `npm`, `pnpm`, `yarn`, or `bun` benchmark scripts.
- Python: `pytest-benchmark` when declared by the project.
- Go: `go test -bench=. ./... -run '^$'` when benchmark tests exist.
- Rust: `cargo bench` when `benches/` exists.
- Make: `make benchmark` or `make bench` when those targets exist.

Set `BENCHMARK_CMD` when auto-detection does not match the project.
