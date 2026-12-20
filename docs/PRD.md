# Raykit Product Requirements

**Product:** Raykit  
**Status:** Active MVP revision  
**Markets:** Türkiye and global  
**Supported UI and tool locales:** Turkish and English

## 1. Product vision

Raykit is a collection of focused browser-based utilities that help people complete everyday digital tasks quickly, accurately and with minimal friction.

The primary job to be done is: “Help me complete this small task safely, without installing software or creating an account.”

## 2. Target audiences

- General users completing one-off tasks
- Students and office workers handling documents and text
- Creators preparing and optimizing images
- Small-business users performing everyday calculations
- Developers formatting and converting data

## 3. Product principles

- Correctness before tool count
- No account required for basic tools
- Local-first file and text processing where practical
- Clear limits, assumptions, errors and privacy disclosures
- Mobile-responsive and keyboard-accessible interfaces
- No misleading claims about conversion fidelity or compression results
- Useful localized pages rather than thin translated placeholders

## 4. Revised tool scope

The target catalog contains **34 tools** in five categories. `src/tools/catalog.ts` is the source of truth; `src/tools/registry.ts` composes metadata with lazy workspace loaders.

| Category | Count |
|---|---:|
| PDF & Documents | 8 |
| Images | 5 |
| Text | 4 |
| Calculators | 7 |
| Developer Tools | 10 |
| **Total** | **34** |

## 5. Functional requirements

### Global experience

- Discover tools through a searchable, category-filtered `/tools` directory.
- Search by localized title, description and slug.
- Use tools without registration.
- Switch between English and Turkish and switch theme.
- Provide clear empty, processing, success and error states.
- Provide related-tool links where relevant.

### Tool requirements

Every tool should have:
- Stable route and registry entry
- Accurate localized title and description
- Clear instructions and supported input formats
- Input validation and meaningful error messages
- Processing and result states
- Reset or clear action where appropriate
- Download/copy action where relevant
- Core logic tests and boundary-case coverage
- Mobile and keyboard accessibility

### File-processing requirements

- Provide drag-and-drop and conventional file selection for every supported file workflow.
- Validate file size, type and content before parsing.
- Do not trust the extension or browser MIME type alone.
- Publish file-size, page-count and pixel limits.
- Process locally by default where technically practical.
- Do not silently upload or retain user files.
- Revoke object URLs and release memory after use.
- Handle encrypted, malformed, oversized and unsupported files.
- Provide progress and cancellation for long operations where practical.

### Calculator requirements

Percentage, discount, VAT and tip calculations share one tabbed workspace. Validate finite numeric input and valid ranges, make units and rounding visible, disclose assumptions and avoid implying professional financial, tax or legal advice.

## 6. Known product limitations

- PDF text extraction does not perform OCR.
- Plain-text PDF generation does not preserve rich formatting from office documents.
- PDF compression only recompresses eligible embedded images.
- HEIC decoding uses a dedicated browser-side decoder loaded only when needed.
- QR live scanning depends on browser support for the Barcode Detection API.
- JWT decoding does not verify signatures.
- GIF input in the generic image workspace is processed as a still image.

## 7. Privacy and analytics

- Never collect file contents, passwords, private text or raw JSON in analytics.
- Keep analytics aggregate and privacy-conscious if introduced.
- Disclose hosting infrastructure request metadata and any future third-party services.
- Update the privacy policy whenever data collection or processing behavior changes.

## 8. Release acceptance

A release is ready only when typecheck, lint, tests, dependency audit and production build pass; changed workflows are manually checked; file limits and privacy disclosures are accurate; and no known critical defect remains.
