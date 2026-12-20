# ADR 0001: Tool catalog and lazy workspace registry

- Status: Accepted
- Date: 2026-12-20

## Context

The application contains a fixed, curated catalog of browser-based tools. Tool metadata, category listings, localized routes and interactive workspaces must remain aligned as tools are added or maintained. Eagerly importing every workspace would also increase the initial JavaScript cost.

## Decision

- Keep the five category metadata collections in the catalog/config layer as the source of truth for tool slugs and localized metadata.
- Compose the runtime registry from those collections in `src/tools/registry.ts`.
- Map each tool slug to a typed, lazily imported workspace.
- Use TypeScript record constraints so missing or unexpected workspace mappings are caught during type checking.
- Derive category listings and route lookup from the composed registry rather than maintaining a second independent list.

## Consequences

- Tool metadata and workspace wiring remain separate concerns.
- Workspace code is loaded on demand instead of being eagerly imported with the registry.
- Adding or removing a tool requires updating its catalog metadata and workspace mapping, with type checking providing a consistency guard.
- The registry remains explicit and reviewable; this decision does not introduce runtime plugin discovery or user-installed tools.

## Rejected alternatives

- A single untyped list containing metadata and eager component imports: simpler initially, but increases coupling and weakens lazy-loading boundaries.
- Runtime filesystem discovery: unnecessary for a fixed static catalog and less explicit for route generation.
