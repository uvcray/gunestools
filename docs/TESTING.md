# Testing and Quality Gates

This document describes the automated checks currently configured for Raykit. A passing automated suite is not a substitute for the real-file and assistive-technology checks listed in [QA_CHECKLIST.md](./QA_CHECKLIST.md).

## Requirements

- Node.js 22
- npm and the committed `package-lock.json`
- Playwright browser binaries for end-to-end tests

Install the exact locked dependencies:

```bash
npm ci
```

## Automated checks

Run the same validation commands used by the CI workflow:

```bash
npm audit --audit-level=high
npm run test
npm run i18n:check
npm run security:audit
npm run typecheck
npm run lint
npm run format:check
npm run build
npm run smoke:static
```

What each command covers:

| Command | Purpose |
|---|---|
| `npm audit --audit-level=high` | Fails on dependency advisories at high or critical severity. |
| `npm run test` | Runs Node.js unit tests for shared browser-file handling, file validation, tool inventory and tool logic. |
| `npm run i18n:check` | Checks the English and Turkish translation resources for consistency. |
| `npm run security:audit` | Checks required security response headers and selected Content Security Policy directives in `vercel.json`. |
| `npm run typecheck` | Runs TypeScript without emitting files. |
| `npm run lint` | Runs ESLint. |
| `npm run format:check` | Checks Prettier formatting. |
| `npm run build` | Builds the production application. |
| `npm run smoke:static` | Checks the generated static export and expected localized routes. |

The security configuration script is a static configuration check. It is not a penetration test, dynamic scanner or complete security assessment. The npm audit command checks published dependency advisories, not application-specific vulnerabilities.

## End-to-end tests

Install the browsers used by the project:

```bash
npx playwright install chromium firefox webkit
```

Build the application before running the E2E suite. Playwright starts the local static server defined in `playwright.config.ts`:

```bash
npm run build
npm run test:e2e
```

Available projects:

| Project | Coverage |
|---|---|
| `chromium` | Core navigation, PDF and image workflows, developer utilities, performance checks, Phase 5 quality checks and desktop scenarios. |
| `mobile-chromium` | Mobile layout and overflow smoke tests using the Pixel 7 device profile. |
| `firefox-compat` | Phase 5 accessibility, keyboard-search and reduced-motion compatibility tests. |
| `webkit-compat` | Reduced-motion compatibility test. Accessibility and keyboard-search tests are excluded in this project. |

Run a tagged group in Chromium:

```bash
npm run test:e2e -- --project=chromium --grep "\\[pdf\\]"
npm run test:e2e -- --project=chromium --grep "\\[images\\]"
npm run test:e2e -- --project=chromium --grep "\\[developer\\]"
npm run test:e2e -- --project=chromium --grep "\\[mobile\\]"
```

Run the Phase 5 quality spec in Chromium:

```bash
npm run test:e2e -- --project=chromium tests/e2e/phase5-quality.spec.ts
```

Playwright retains traces on failure and screenshots only on failure. CI uploads the `test-results/` directory as an artifact when available, with a seven-day retention period.

## CI behavior

The CI workflow runs on pushes to `main` and pull requests targeting `main`. It uses Node.js 22 and `npm ci`, then executes the validation commands listed above.

The E2E workflow runs on pushes to `main` and pull requests targeting `main`. It installs Chromium, Firefox and WebKit, builds the static site, then runs the configured desktop, mobile and browser-compatibility test groups.

A pull request is not release-ready until all required CI and E2E checks pass on its exact head commit. Review the run and job results rather than relying on a local result or an earlier commit.

## Test design and data handling

- Prefer deterministic fixtures and generated in-memory files over personal or production user files.
- Test malformed, unsupported and boundary inputs where the relevant workflow supports them.
- Verify downloaded output by parsing or inspecting its actual contents, not only by checking that a download event occurred.
- Do not add test telemetry or logging that exposes user file contents, passwords or private text.
- Keep unit-testable transformation logic separate from UI components where practical.
- Add regression coverage when fixing a defect.

## Manual verification

Automated checks do not establish that every tool works with real files on every device. Complete the applicable desktop, Android Chrome and iOS Safari scenarios in [QA_CHECKLIST.md](./QA_CHECKLIST.md), including keyboard and screen-reader checks, before release sign-off.
