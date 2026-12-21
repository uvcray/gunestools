# Development Roadmap

## Completed engineering phases

- [x] Establish the revised 34-tool catalog and remove retired or consolidated tool entries.
- [x] Centralize tool metadata and compose the typed runtime registry with lazy workspace imports.
- [x] Modularize the PSD Editor as the pilot for complex tool workspaces.
- [x] Centralize English and Turkish localization and add automated i18n validation.
- [x] Redesign global file drag-and-drop around an explicit `File[]` handoff contract.
- [x] Measure representative file-processing workflows and document the evidence-based Web Worker strategy.
- [x] Add architecture decision records for the registry, PSD Editor, localization, file handoff and worker strategy.

## Ongoing quality and release work

- [ ] Complete real-file desktop and Android browser testing.
- [ ] Review keyboard operation and screen-reader behavior with manual assistive-technology testing.
- [ ] Repeat performance measurements on representative devices and real files before setting performance budgets or changing worker boundaries.
- [ ] Verify all documentation against the current implementation and CI configuration when behavior changes.
- [ ] Present the final change summary and test report for approval before any production release.

## Release gate

Do not merge or deploy a change until its required automated checks pass, including typecheck, lint, unit tests, dependency audit, production build and static export checks. Run the relevant Playwright coverage for changed workflows. CI success does not replace real-file browser verification.

Production deployment requires explicit approval. A successful merge or CI run is not deployment authorization.
