# ADR 0002: Modular PSD Editor workspace

- Status: Accepted
- Date: 2026-12-20

## Context

PSD editing has more state and processing concerns than a simple single-operation tool. Keeping parsing, layer state, canvas interaction, export and UI concerns in one large workspace makes changes harder to isolate and test.

## Decision

- Keep the PSD Editor as a dedicated tool with its own workspace and supporting modules under the tool-specific directory.
- Separate PSD document operations and state/interaction concerns from the route-level tool registry and shared site shell.
- Keep PSD parsing and serialization in the browser; do not introduce a server-side file-processing dependency.
- Preserve the existing PSD-specific file and dimension limits and explicit error handling.
- Treat the modular PSD Editor as the pilot pattern for future complex workspaces, not as a mandate to split every small tool into many files.

## Consequences

- PSD-specific changes can be reviewed without expanding shared application components.
- The registry only needs to know the workspace entry point.
- The browser remains responsible for PSD processing, so memory pressure and synchronous processing remain relevant constraints.
- Future module boundaries should follow cohesive responsibilities and measurable maintenance needs.

## Rejected alternatives

- Moving PSD parsing to an application backend: conflicts with the local-processing product principle and adds infrastructure and privacy complexity.
- Applying the same multi-module structure to every small utility: adds indirection without a demonstrated benefit.
