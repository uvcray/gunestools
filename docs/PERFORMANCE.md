# Performance and Worker Strategy

## Purpose

This document records the current browser-side processing limits, the available performance measurements, and the criteria for moving work into Web Workers. It is a decision record, not a performance guarantee. The application remains client-side: file contents are processed in the browser and are not uploaded to a processing backend.

## Current safety limits

Values below are enforced by `src/lib/file-validation.ts` unless a tool-specific limit is listed.

| Resource | Current limit |
| --- | ---: |
| Single PDF | 50 MiB |
| Single image | 20 MiB |
| Combined multi-file input | 100 MiB |
| Files in one batch | 20 |
| PDF pages accepted | 500 |
| PDF pages rendered by a workspace | 30 |
| Image pixel count | 40,000,000 |
| ZIP input file | 25 MiB |
| ZIP entries | 100 |
| ZIP expanded size | 100 MiB |
| Images imported from one ZIP | 50 |

PSD Editor has a separate tool-specific limit: 100 MiB per PSD, 30,000 pixels per dimension, and 40,000,000 total pixels. These limits protect against malformed dimensions and unexpectedly large allocations; they are not estimates of available device memory.

## Existing worker usage

| Tool / operation | Current execution path | Notes |
| --- | --- | --- |
| Image Compressor | Dedicated Web Worker with OffscreenCanvas | ImageBitmap is transferred to the worker where supported. The workspace retains worker failure handling and cleanup. |
| PDF Merger, Splitter and Rotate | Dedicated PDF transform worker when available | The workspace has a main-thread fallback for supported operations when worker creation or transfer is unavailable. |
| PDF Compressor | Main thread with OffscreenCanvas | OffscreenCanvas alone does not move work off the main thread. |
| PSD Editor | Main thread | `readPsd` and `writePsd` are synchronous operations in the workspace. |
| Image Resizer and Converter | Main thread canvas operations | Image loading, canvas drawing and encoding are currently coordinated by the workspace. |
| Image Metadata / HEIC | Main thread image decoding and canvas processing | Uses browser image decoding and canvas APIs; no dedicated worker is currently wired in. |

## Historical CI performance snapshot

The Playwright performance suite is `tests/e2e/phase4-performance.spec.ts`. One completed GitHub Actions run on 2026-12-20 emitted the following historical sample measurements. Image Cropper and standalone HEIC to JPG were separate tools at the time; the Cropper has since been retired and HEIC/HEIF support is now part of Image Converter. The current HEIC benchmark uses the consolidated Image Converter route, so its results should be compared with the older standalone HEIC sample only as a historical baseline:

| Scenario | Test input | Elapsed time | Heartbeat ticks | Main heap delta |
| --- | --- | ---: | ---: | ---: |
| Text Diff | 197,794 characters | 1,210 ms | 23 | +4,986,206 bytes |
| PDF Merge | 80 pages, 18,251 input bytes | 523 ms | Not recorded | +3,162,784 bytes |
| Image Compressor | 2,400 × 2,400 PNG, 6,415,925 input bytes | 1,263 ms | Not recorded | -4,916,540 bytes |
| PDF Compressor | 4-page PDF, 2,400 × 2,400 embedded PNG, 1,009,016 input bytes | 446 ms | 26 | +6,963,950 bytes |
| PSD Editor | 1,000 × 1,000 PSD, 4 layers, 12,228,664 input bytes | 38 ms | 5 | -187,032,857 bytes |
| Image Resizer | 1,800 × 1,800 PNG to 1,200 × 1,200, 11,148,231 input bytes | 287 ms | 23 | +2,046,424 bytes |
| Image Converter | 1,800 × 1,800 PNG to 1,800 × 1,800 JPEG, 11,148,231 input bytes | 287 ms | 20 | +1,753,569 bytes |
| Image Cropper | 1,800 × 1,800 PNG to 1,200 × 1,200, 11,148,231 input bytes | 257 ms | 21 | +1,836,918 bytes |
| Image Metadata Cleaner | 1,800 × 1,800 PNG re-encoded to JPEG, 11,148,138 input bytes | 499 ms | 43 | -228,404,284 bytes |
| HEIC to JPG | 4,032 × 3,024 tiled HEIC, 802,404 input bytes | 2,982 ms | 279 | +57,134,605 bytes |

Runs: [Initial CI performance snapshot #50653754888](https://github.com/uvcray/gunestools/actions/runs/50653754888), [PDF Compressor benchmark #50659106756](https://github.com/uvcray/gunestools/actions/runs/50659106756), [PSD Editor benchmark #50663594748](https://github.com/uvcray/gunestools/actions/runs/50663594748), [Image Resizer / Converter / Cropper benchmarks #50667368922](https://github.com/uvcray/gunestools/actions/runs/50667368922), [Image Metadata Cleaner benchmark #50668872843](https://github.com/uvcray/gunestools/actions/runs/50668872843), and [HEIC to JPG benchmark #50670245047](https://github.com/uvcray/gunestools/actions/runs/50670245047).

These are single-run observations from the CI browser environment, not stable device-independent benchmarks. The current suite records measurements but does not enforce elapsed-time budgets. The PSD sample is a synthetic generated four-layer file and measures open/parse plus layer preview, not real-world PSD diversity or edit/export operations. The image transform samples use one synthetic 1,800 × 1,800 PNG with deterministic pixel noise and record one end-to-end run per tool, including decode, transform, encode and output preview; they are not repeated-run medians. The Image Metadata Cleaner sample also uses a synthetic PNG without embedded EXIF, so it measures decode/re-encode overhead rather than removal from an EXIF-rich source. Its large negative heap delta likely reflects garbage collection and must not be interpreted as zero allocation or a memory improvement. Heap delta is a before/after observation, not peak memory usage; a negative value can reflect garbage collection and must not be interpreted as zero allocation. The heartbeat metric is currently recorded only for Text Diff. The suite runs in the desktop Chromium project and does not represent mobile-device performance.

## Measurement protocol

Before introducing a worker or changing a processing path:

1. Use representative small, medium and near-limit files. Record exact dimensions, byte size, page count and format.
2. Measure elapsed time, main-thread responsiveness (heartbeat or Long Task observations), and memory where the browser exposes a usable metric.
3. Repeat each scenario several times and report median and range. Do not promote a single CI sample into a performance budget.
4. Compare the same input and browser environment before and after the change.
5. Include worker startup, transfer, encoding and cleanup in the end-to-end measurement. Measuring only the worker function can hide transfer overhead.
6. Test cancellation, worker errors, unsupported APIs, and the fallback path.

## Worker decision criteria

A worker is justified when measurements show meaningful main-thread blocking, repeated long tasks, or UI responsiveness problems on representative inputs. A large file size alone is not sufficient evidence.

When a worker is introduced:

- Prefer transferable ArrayBuffer and ImageBitmap values over structured-cloning large pixel buffers.
- Bound concurrent work and avoid creating one worker per file.
- Provide cancellation and deterministic worker termination.
- Keep validation and resource limits in place on both sides of the worker boundary.
- Preserve a tested fallback when browser support or worker initialization is unavailable.
- Revoke object URLs and release ImageBitmap, canvas and worker resources after completion or cancellation.
- Measure peak-memory risk as well as elapsed time; workers can increase total memory if data is copied.

## Candidate order

The following are candidates for measurement, not approved worker migrations:

1. **PSD Editor**: synchronous PSD parsing and serialization can block the main thread. Measure open, layer update and export separately with representative layered PSD files.
2. **PDF Compressor**: canvas rasterization and re-encoding currently run in the main thread. Measure per-page duration, page count scaling, responsiveness and memory before selecting a worker boundary.
3. **Image Resizer / Converter**: measure decode, transform and encode separately, including large images near the 40-megapixel limit.
4. **Image Metadata / HEIC**: measure HEIC decode and metadata removal separately; verify transferable input/output support before moving the pipeline.

Do not add workers solely to increase the worker count. Keep the current worker paths unless measurements show a regression or a concrete responsiveness benefit from changing them.

## Phase 4 worker decision

The historical samples do not justify adding another worker yet. Image Resizer, Converter and the now-retired Cropper completed in 257–287 ms with 20–23 heartbeat ticks; Image Metadata Cleaner completed in 499 ms with 43 ticks; standalone HEIC to JPG completed in 2,982 ms with 279 ticks. HEIC/HEIF decoding is now integrated into Image Converter and its benchmark has been moved to the consolidated route. The older HEIC timing remains historical and should be refreshed against the integrated workflow before drawing a new performance conclusion. The heartbeat continued throughout the old standalone conversion, so that CI sample did not show a sustained main-thread freeze.

This is a provisional decision, not a device-wide guarantee. Repeat runs, real user files, mobile-device measurements and peak-memory observations are still needed before setting budgets or revisiting worker boundaries. The reported heap deltas are before/after samples and are not peak memory.

## Current gaps

- The performance suite has no repeated-run median or percentile reporting.
- There are no enforced elapsed-time or memory budgets.
- Mobile-device performance is not measured by the current benchmark project.
- `performance.memory` is browser-specific and does not expose reliable peak process memory.
- Real-file PSD, HEIC, large PDF and near-limit image measurements still need representative fixtures and device coverage.
- HEIC measurement uses a 12 MP tiled CC0 fixture downloaded from heic.fyi with a pinned SHA-256. It is one CI sample, not a repeated-run benchmark.
