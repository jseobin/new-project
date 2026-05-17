# Benchmark Results Format

`scripts/benchmark.sh` writes newline-delimited JSON records to `benchmark-results/` by default. Set `BENCHMARK_OUTPUT_DIR` to write somewhere else.

Each line is one benchmark record. A skipped record is valid when no application benchmark exists yet.

```json
{
  "schemaVersion": 1,
  "timestamp": "2026-05-17T00:00:00Z",
  "gitCommit": "uncommitted",
  "branch": "master",
  "benchmark": "custom:BENCHMARK_CMD",
  "command": "npm run benchmark",
  "status": "pass",
  "durationMs": 1234,
  "unit": "ms",
  "value": 1234,
  "environment": {
    "os": "MINGW64_NT",
    "shell": "sh"
  },
  "notes": "Benchmark command completed successfully."
}
```

## Rules

- Compare records from the same machine class and similar load whenever possible.
- Include the command that produced the record in the PR.
- Keep raw JSONL output as review evidence.
- Treat `value` as wall-clock duration unless the benchmark command writes richer domain-specific metrics elsewhere.
- Use at least one baseline run and one candidate run before claiming an improvement.
