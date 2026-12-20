# ADR 0004: Explicit global file-drop handoff

- Status: Accepted
- Date: 2026-12-20

## Context

The global dropzone must deliver dropped files to the active tool without searching the DOM for file inputs or assigning synthetic files to input elements. Different workspaces may have different validation and file-selection rules, and the PDF Editor has a secondary insertion target.

## Decision

- Represent the handoff as an explicit `File[]` payload.
- Dispatch the payload through the shared global file-drop event contract in `src/lib/global-file-drop.ts`.
- Let eligible workspaces subscribe through the shared `useGlobalFileDrop` hook.
- Route received files through each workspace's existing validation and processing path.
- Carry an optional originating target reference for workflows that distinguish a primary open action from a secondary insertion action.
- Do not use global DOM selectors, synthetic `DataTransfer` assignment or implicit input discovery as the integration contract.

## Consequences

- The global dropzone is decoupled from individual input element structure.
- Each workspace retains ownership of its file validation and error handling.
- The event contract is explicit and can be tested independently of the UI.
- Consumers must manage subscription lifecycle and ensure callbacks remain current.
- The target reference is an in-page routing hint, not a serialized or persistent identifier.

## Rejected alternatives

- Finding the first matching input with a global selector: ambiguous when a workspace has multiple file targets and tightly couples the dropzone to markup.
- Assigning files to an input with a synthetic `DataTransfer`: bypasses the workspace's explicit event contract and depends on DOM input behavior.
