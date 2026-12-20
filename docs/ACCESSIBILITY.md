# Accessibility and Browser Compatibility

Raykit aims to provide usable keyboard interactions, clear focus states, reduced-motion support and accessible names for interactive controls. Accessibility work is verified through automated checks and manual review; neither alone proves full conformance.

## Automated coverage

The Playwright spec `tests/e2e/phase5-quality.spec.ts` uses `@axe-core/playwright` with the WCAG 2.0 and WCAG 2.1 Level A and AA rule tags.

The automated axe checks cover these routes:

- Turkish homepage: `/tr/`
- English homepage: `/en/`
- Tool directory: `/tr/tools`
- Image Compressor: `/tr/images/image-compressor`

Each route is checked in both light and dark themes. The tests assert that axe reports no violations for the selected rules and that the main content is visible.

The same spec includes:
- Keyboard operation of the homepage search, including opening results, arrow-key navigation and Enter selection.
- A reduced-motion preference check confirming the browser preference is recognized and the page remains usable.

## Browser matrix and known limits

| Browser project | Automated accessibility | Keyboard search | Reduced motion |
|---|---:|---:|---:|
| Chromium | Yes | Yes | Yes |
| Firefox | Yes | Yes | Yes |
| WebKit | Not run | Not run | Yes |

The WebKit Playwright project explicitly excludes tests matching `a11y` and `keyboard search`. Do not interpret the WebKit run as an axe accessibility pass or keyboard-search pass. Its current Phase 5 coverage is the reduced-motion test only.

Mobile layout smoke tests run in the separate `mobile-chromium` project using the Pixel 7 device profile. This is not equivalent to testing on a physical Android device or iOS Safari.

## Manual review checklist

Before release sign-off, manually verify:

1. All interactive controls can be reached and operated with a keyboard.
2. Focus is visible, logical and not obscured by sticky or overlay content.
3. Dialogs, menus, search suggestions and file-upload interactions expose appropriate names, roles, states and focus behavior.
4. Form errors and processing results are announced and understandable without relying on color alone.
5. Text, controls and focus indicators remain perceivable in both light and dark themes.
6. Zoom and narrow viewport layouts do not hide content or force unnecessary two-dimensional scrolling.
7. Reduced-motion preferences are respected by non-essential animation.
8. Representative workflows are usable with a screen reader.

Record actual manual results in [QA_CHECKLIST.md](./QA_CHECKLIST.md). Do not mark a scenario complete based only on source review or automated CI output.

## Running the checks

```bash
npm ci
npm run build
npm run test:e2e -- --project=chromium tests/e2e/phase5-quality.spec.ts
npm run test:e2e -- --project=firefox-compat
npm run test:e2e -- --project=webkit-compat
```

For the full CI browser matrix and additional test groups, see [TESTING.md](./TESTING.md).
