# gunestools

A privacy-first collection of useful tools that process user inputs locally in the browser.

## Product direction

- Markets: Türkiye and global
- Supported interface and tool languages: Turkish and English
- Themes: light and dark
- Core principle: no accounts, no application backend, no uploads of user inputs.

## Current target tool inventory

The revised catalog contains **34 published tools across five tool categories**, plus the separate **Analysis** workspace for the upcoming analysis suite.

| Category | Count | Tools |
|---|---:|---|
| PDF & Documents | 8 | PDF Merger, PDF Splitter, PDF Compressor, PDF Editor, Extract Text from PDF, PDF Rotate, PDF to Image, Image to PDF |
| Images | 5 | Image Compressor, Image Resizer, Image Converter (including HEIC/HEIF), PSD Editor, Image Metadata Cleaner |
| Text | 4 | Word Counter, Case Converter, Text Diff, Text Cleaner |
| Calculators | 7 | Financial Calculators, Date Difference, Compound Interest, Unit Converter, Age, Loan, Business Days |
| Developer Tools | 10 | JSON Formatter, Base64 Encoder/Decoder, CSV ⇄ JSON, QR Code Tools, Password Generator, UUID Generator, SHA-256 Hash, JWT Decoder, Timestamp Converter, Regex Tester |
| Analysis | 0 published | Analysis workspace foundation; individual tools appear only when ready |

`src/tools/catalog.ts` is the source of truth for published tool slugs, titles and descriptions; `src/tools/registry.ts` connects metadata to lazy workspace loaders and category routes. Analysis tools are added only after they are ready for use.

## Architecture and technology

- Next.js App Router, TypeScript strict mode and React
- Tailwind CSS and next-intl
- pdf-lib and PDF.js for PDF operations
- Browser Canvas APIs for image operations
- ag-psd for local PSD parsing
- heic-to for on-demand HEIC/HEIF decoding (LGPL-3.0; separately loaded on conversion)
- JSZip for ZIP input/output
- Web Crypto API for SHA-256
- Vercel static hosting target

No application API routes, database, account system or server-side file processing are used. User files and text are processed in the browser and are not uploaded to a gunestools application server. Hosting infrastructure still handles ordinary connection metadata.

## Development

Requirements: Node.js 22 or a compatible supported version.

```bash
npm ci
npm run dev
```

Quality checks:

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

End-to-end browser tests are run with Playwright after building the static site:

```bash
npx playwright install chromium firefox webkit
npm run test:e2e
```

Manual browser testing is tracked in [docs/QA_CHECKLIST.md](docs/QA_CHECKLIST.md). CI success does not replace real-file browser verification.

## Known product limitations

- PDF text extraction does not perform OCR. Scanned PDFs without a text layer return no selectable text.
- PDF compression targets eligible embedded images and may not reduce every document's size.
- HEIC decoding uses a dedicated browser-side WebAssembly decoder that is loaded only when the conversion runs.
- QR live scanning depends on browser support for the Barcode Detection API.
- GIF input in the generic image workspace is handled as a still image, not as an animated sequence.
- JWT decoding displays header and payload only; it does not verify signatures.

## Development principles

1. Correctness before tool count.
2. No registration for basic utilities.
3. User content is processed locally, not uploaded.
4. Clear limits, errors and privacy disclosures.
5. Every published tool must have meaningful guidance.
6. Tests must cover core transformations and file-processing boundaries.

## Project documentation

- `docs/PRD.md`: product requirements and scope
- `docs/ARCHITECTURE.md`: technical architecture
- `docs/ROADMAP.md`: implementation priorities
- `docs/QA_CHECKLIST.md`: manual test scenarios and release sign-off
- `docs/TESTING.md`: unit, E2E and CI test instructions
- `docs/ACCESSIBILITY.md`: automated accessibility coverage, browser matrix and manual review
- `docs/PERFORMANCE.md`: file-processing limits, CI performance snapshot and worker decision criteria
- `SECURITY.md`: vulnerability reporting and security-check scope

## Brand and domain

The public brand used in the application is **gunestools**. 

## Canonical domain

- Canonical public URL: `https://gunestools.vercel.app`.
- `raykit.online` permanently redirects to the matching path on the canonical domain `gunestools.vercel.app`.
- Set `NEXT_PUBLIC_SITE_URL=https://gunestools.vercel.app` in each Vercel environment. The value is read at build time and is the single source for canonical metadata, robots, sitemap and structured data.
- For multi-file PDF merge, the downloaded file uses the first selected PDF's base name followed by `-merged.pdf`. For multi-file split, the ZIP uses the first selected PDF's base name, an `-and-N-more` suffix when applicable, and `-split-pages.zip`.
