# Performance Regression Review Checklist

Use this checklist before approving a performance-sensitive change.

- [ ] The PR includes baseline and candidate benchmark records.
- [ ] The benchmark command is identical for baseline and candidate runs.
- [ ] The environment is comparable across runs.
- [ ] The result includes wall-clock duration or a clearly documented domain metric.
- [ ] The reviewer can reproduce the benchmark command locally.
- [ ] Any skipped benchmark is justified by the absence of application code or benchmark targets.
- [ ] The change avoids deploy, publish, install, migration, and cleanup commands during verification.
- [ ] The PR explains whether the change affects startup time, steady-state throughput, memory, I/O, or latency.
- [ ] A regression has an investigation note or follow-up issue before approval.
- [ ] Application optimization code is separated from harness-only changes unless the PR explicitly says otherwise.
