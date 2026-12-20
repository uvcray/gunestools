# Release QA Checklist

This checklist records real browser verification. A checked item means the workflow was executed with representative files, not merely code-reviewed or built.

## Global checks

- [x] CI: dependency audit, unit tests, i18n check, security audit, TypeScript, ESLint and production build.
- [x] Static export smoke test covers all active English and Turkish routes.
- [ ] Every file tool supports drag-and-drop and standard file selection.
- [ ] File size, format, signature and processing limits are enforced.
- [ ] Page is usable at 360 px and desktop widths without horizontal overflow.
- [ ] Controls are keyboard accessible and have visible focus.
- [ ] No user file or tool input is sent to an application API.
- [ ] Desktop Chromium, Android Chrome and iOS Safari are checked.

## Automated accessibility coverage

The current automated axe checks cover the Turkish homepage, English homepage, tool directory and Image Compressor in light and dark themes. The configured axe rule tags cover WCAG 2.0 and WCAG 2.1 Level A and AA. Keyboard search and reduced-motion checks are also present.

Browser coverage is not identical: Chromium and Firefox run the axe and keyboard-search tests; WebKit currently runs the reduced-motion test only. See [ACCESSIBILITY.md](./ACCESSIBILITY.md) for the exact project matrix and limitations.

These automated checks do not complete the manual keyboard, screen-reader, physical-device or full-tool verification items below. Leave those items unchecked until they have actually been performed.

## PDF & Documents (9)

| Tool | Scenario | Expected result | Status |
|---|---|---|---|
| PDF Merger | Merge two PDFs | One valid PDF with correct page order | [ ] |
| PDF Splitter | Split a multi-page PDF | ZIP contains one valid PDF per page | [ ] |
| PDF Compressor | Compress image-heavy and text-only PDFs | Accurate output size and no-gain behavior | [ ] |
| PDF Editor | Reorder, remove and insert pages; add signature, watermark and page numbers | Valid output with correct placement and page order | [ ] |
| Extract Text from PDF | Extract a multi-page text PDF | Page-by-page preview, copy and TXT download; scanned PDF explains OCR limitation | [ ] |
| Plain Text to PDF | Generate multi-page Turkish and English text | Valid PDF with page size, orientation, margins and font settings | [ ] |
| PDF Rotate | Rotate multi-page PDF | Every page has the requested rotation | [ ] |
| PDF to Image | Render short and maximum-supported PDFs | ZIP contains correctly named page images | [ ] |
| Image to PDF | Combine PNG, JPEG and WebP | Valid PDF with one page per image | [ ] |

## Images (9)

| Tool | Scenario | Expected result | Status |
|---|---|---|---|
| Image Compressor | Compress large JPEG/PNG and ZIP batch | JPEG/PNG preserved, WebP/GIF/BMP converted to JPEG, 6 MB default target and accurate status | [ ] |
| Image Resizer | Portrait and landscape images with aspect ratio on/off | Exact dimensions and safe limits | [ ] |
| Image Converter | Convert supported raster formats | BMP/GIF inputs convert to JPEG; only JPEG/PNG outputs with matching MIME and extension | [ ] |
| Image Cropper | Drag handles and enter crop values | Output matches selected rectangle | [ ] |
| PSD Editor | Edit layer visibility/order and dimensions | Exported PSD opens and retains supported layers | [ ] |
| Color Picker | Pick known pixels | HEX and RGB values match source | [ ] |
| QR Code Scanner | Static image and live camera | Exact payload; permissions and unsupported APIs handled | [ ] |
| Image Metadata Cleaner | Remove EXIF and GPS metadata | Exported image contains no location metadata | [ ] |
| HEIC to JPG | Convert HEIC/HEIF photos | Valid JPG with correct extension and orientation | [ ] |

## Text (4)

| Tool | Scenario | Expected result | Status |
|---|---|---|---|
| Word Counter | English, Turkish, emoji and multi-paragraph text | Counts follow documented rules | [ ] |
| Case Converter | Turkish dotted/dotless I and punctuation | Locale-aware transformations | [ ] |
| Text Diff | Insert, delete, reorder and replace lines | Correct alignment and copy output | [ ] |
| Text Cleaner | Repeated spaces, blank/duplicate lines and control characters | Only selected cleanup rules are applied | [ ] |

## Calculators (8)

| Tool | Scenario | Expected result | Status |
|---|---|---|---|
| Financial Calculators | Percentage, discount, VAT add/extract and tip split | Correct values and range validation | [ ] |
| Date Difference | Same day, month boundary, leap day and reversed dates | Correct elapsed days | [ ] |
| Compound Interest | Zero rate and multiple compounding frequencies | Correct principal, interest and total | [ ] |
| Unit Converter | Length, weight, volume, area, speed and storage | Correct conversion factors | [ ] |
| Age | Birthday boundaries and leap-day birth | Correct years, months and days | [ ] |
| Loan | Zero interest, normal rate, zero term and large principal | Correct installment and invalid-input handling | [ ] |
| Business Days | Weekend-only interval and same day | Weekdays counted correctly | [ ] |
| Time Duration | Same-day and overnight intervals | Correct duration and documented equal-time behavior | [ ] |

## Developer Tools (11)

| Tool | Scenario | Expected result | Status |
|---|---|---|---|
| JSON Formatter | Nested, malformed and empty JSON | Valid formatting and clear parse errors | [ ] |
| Base64 Encoder/Decoder | Turkish text, emoji and invalid input | UTF-8 round-trip; invalid input rejected | [ ] |
| URL Encoder/Decoder | Reserved characters and Unicode | Correct component encoding and decoding | [ ] |
| CSV ⇄ JSON | Quoted delimiters, embedded newlines and Unicode | Correct structure in both directions | [ ] |
| QR Code Generator | URL and Unicode payloads | Downloadable QR scans to exact payload | [ ] |
| Password Generator | Character group and length boundaries | Secure random output meets settings | [ ] |
| UUID Generator | Generate 1 and 100 identifiers | UUID v4 format and no duplicates in sample | [ ] |
| SHA-256 Hash | Text and file inputs | Output matches independent SHA-256 implementation | [ ] |
| JWT Decoder | Valid, malformed and incomplete tokens | Header/payload shown; signature verification disclaimer visible | [ ] |
| Timestamp Converter | Seconds, milliseconds, negative and invalid values | Correct UTC and local date output | [ ] |
| Regex Tester | Flags, capture groups, invalid patterns and zero-width matches | Correct bounded match results without UI lockup | [ ] |

## Release sign-off

- [ ] All manual scenarios completed on desktop.
- [ ] Critical file workflows completed on Android Chrome.
- [ ] Critical file workflows completed on iOS Safari.
- [ ] Keyboard and screen-reader pass completed.
- [ ] No unresolved high-severity security or data-loss issue.
- [ ] CI checks pass on the exact release commit.
- [ ] Production deployment and representative routes are verified only after explicit release approval.
