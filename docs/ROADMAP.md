# Raykit Development Roadmap

## Approved revision: active

- [x] Create an isolated feature branch and draft pull request.
- [x] Rebuild tool registries for the revised 41-tool catalog.
- [x] Replace the four office/PDF conversion entries with PDF text extraction and plain-text PDF creation.
- [x] Retire the PSD & AI Viewer while retaining PSD Editor.
- [x] Consolidate the CSV and JSON converters in the tool registry.
- [x] Consolidate percentage, discount, VAT and tip into one financial calculator entry.
- [x] Restrict locale routing and translation resources to English and Turkish.
- [x] Add the searchable, category-filtered `/tools` directory foundation.
- [x] Add first-pass PDF, financial, developer and text-cleaner workspaces.
- [x] Complete route wiring and remove stale tool implementations, imports and dependencies.
- [x] Complete PDF Editor page management, drawn/typed visual signatures, watermark and page numbers.
- [x] Implement image metadata/GPS removal and browser-side HEIC decoding.
- [x] Implement SHA-256 text/file hashing, JWT decoding, timestamp conversion and regex testing; add browser coverage.
- [x] Implement shared drag-and-drop for file-capable workspaces and add text-file/CSV file inputs.
- [x] Remove unused Office conversion dependencies and validate the updated lockfile with `npm ci`.
- [x] Update product docs, SEO metadata, sitemap and static route checks; retired routes are no longer generated.
- [ ] Run complete CI and fix all failures.
- [ ] Complete real-file desktop and Android browser testing.
- [ ] Review accessibility and keyboard operation.
- [ ] Present final change summary and test report for approval before any production release.

## Phase 6: Test, accessibility and security documentation

- [x] Document unit, end-to-end and CI test commands and coverage boundaries.
- [x] Document the automated accessibility checks and exact browser-project limitations.
- [x] Add a responsible vulnerability-reporting policy and explain the scope of automated security checks.
- [x] Link the quality and security documents from the project README.
- [x] Keep manual device, screen-reader and real-file QA items explicitly pending until performed.
- [ ] Verify all documentation against the final CI and E2E configuration on the pull request.

## Release gate

Do not merge or deploy until typecheck, lint, tests, dependency audit, production build and static export checks pass. Manually verify changed workflows on representative desktop and mobile browsers. No feature is considered complete solely because its route or registry entry exists.
