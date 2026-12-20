# ADR 0005: Measurement-driven Web Worker strategy

- Status: Accepted
- Date: 2026-12-20

## Context

Moving file processing into Web Workers can improve responsiveness, but introduces transfer costs, worker lifecycle complexity, cancellation requirements and potentially higher memory use. File size alone does not prove that a worker is beneficial.

## Decision

- Keep existing workers where already justified and tested.
- Before adding or moving an operation to a worker, measure representative inputs and record end-to-end duration, main-thread responsiveness and available memory observations.
- Compare equivalent inputs and browser environments, including worker startup, data transfer, processing, encoding and cleanup.
- Prefer repeated measurements with medians and ranges over single-run observations.
- Require a meaningful responsiveness or long-task improvement to justify the added worker boundary.
- Preserve validation, resource limits, cancellation, cleanup and a supported fallback where practical.
- Treat the current CI performance snapshot as observational evidence, not a device-independent performance guarantee.

## Consequences

- Worker count is not a success metric.
- Some expensive operations may remain on the main thread until evidence supports a change.
- Benchmark coverage and representative real-device measurements remain important follow-up work.
- Worker migrations must include lifecycle and failure-path tests, not only happy-path timing.

## Rejected alternatives

- Moving every large-file operation into a worker based only on file size: ignores transfer overhead, memory duplication and actual responsiveness.
- Optimizing solely for a lower elapsed time in one CI run: does not establish repeatability or user-perceived responsiveness.
