# Technical Architecture

## Current stack

- Next.js App Router and React
- TypeScript strict mode
- Tailwind CSS
- next-intl locale routing (English and Turkish)
- next-themes for theme persistence
- pdf-lib and PDF.js for PDF operations
- Canvas APIs for image operations
- heic-to for on-demand browser-side HEIC/HEIF decoding (LGPL-3.0; see `THIRD_PARTY_NOTICES.md`)
- JSZip for ZIP input/output
- Web Crypto API for cryptographic hashing
- Lucide icons
- Vercel static hosting target

Supabase and server-side file processing are intentionally deferred. Do not add an account or backend dependency until a concrete product requirement justifies it.

## Repository structure

```
src/
  app/[locale]/
    tools/
    calculators/
    images/
    developer/
    about/
    privacy/
    terms/
  components/
    *-workspace.tsx
    site-header.tsx
    site-footer.tsx
    tool-search.tsx
    tool-directory.tsx
  config/
    categories.ts
    text-tools.ts
    calculator-tools.ts
    image-tools.ts
    pdf-tools.ts
    developer-tools.ts
  i18n/
    routing.ts
    request.ts
    navigation.ts
  messages/
    en.json
    tr.json
  tools/
    catalog.ts
    registry.ts
    <tool-name>/
      meta.ts
      workspace.tsx
      logic.ts (where applicable)
  lib/
    file-validation.ts
    global-file-drop.ts
    seo.ts
```

The tree above is a conceptual map, not an exhaustive file listing. Tool-specific modules vary with each tool's complexity.

## Tool inventory and registry

The category metadata collections in the catalog/config layer define tool slugs and localized metadata. `src/tools/registry.ts` composes those collections with typed, lazy workspace imports. Route lookup and category listings are derived from the composed registry. The current target inventory is **34 tools** across PDF & Documents (8), Images (5), Text (4), Calculators (7) and Developer Tools (10).

Keep catalog metadata, workspace entry points and route behavior aligned. Do not introduce runtime plugin discovery for this fixed catalog.

## Rendering and execution

- Prefer Server Components for static content, metadata and localized guidance.
- Use Client Components only for interactive workspaces.
- Dynamically load large processing libraries only when the corresponding tool runs.
- Keep file bytes in browser memory; do not upload files to application routes by default.
- Apply shared file, PDF page, image pixel and ZIP expansion limits before expensive processing.
- Revoke Blob URLs and release object references when no longer needed.
- Handle cancellation, malformed files and browser capability gaps explicitly.
- Keep complex workspaces modular around cohesive responsibilities; avoid splitting small tools without a maintenance or testability benefit.

## Global file handoff

The locale-level global dropzone dispatches an explicit `File[]` payload through the shared contract in `src/lib/global-file-drop.ts`. File-capable workspaces subscribe using `useGlobalFileDrop` and pass received files through their own validation and processing paths. The optional target reference distinguishes workflows such as opening a document versus inserting pages into an existing document.

The handoff does not discover inputs through global DOM selectors and does not assign synthetic `DataTransfer` objects to input elements. See [ADR 0004](adr/0004-explicit-global-file-handoff.md).

## Localization and routing

Supported locale routes are `en` and `tr`. Translation resources are centralized in `src/messages/en.json` and `src/messages/tr.json`; routing and navigation are centralized in `src/i18n/`. Every active page, tool title, description and workspace interface must use the selected locale. No additional locale resources or routes should be introduced without an explicit product decision.

The root HTML element must carry the active locale in `lang`. Locale switching should preserve equivalent routes only when the target page exists.

## Navigation

The product has three navigation layers:
1. Home page.
2. `/tools`, a searchable and category-filtered directory.
3. Category listings and individual tool pages.

## Privacy and file security

- Do not transmit local file contents, passwords, private text or raw JSON to analytics or logs.
- Treat all uploaded files and archive entries as untrusted input.
- Validate size, format, PDF signature, page count, image pixel dimensions and ZIP expansion metadata before processing where supported.
- Do not trust file extensions or MIME types as proof of content.
- Never execute uploaded content.
- Handle encrypted, corrupt and unsupported files with clear errors.
- Keep privacy disclosures aligned with actual implementation and hosting infrastructure.

## Quality gates

Before a commit is release-ready:
1. `npm run test` passes.
2. `npm run i18n:check` passes.
3. `npm run security:audit` passes.
4. `npm run typecheck` passes.
5. `npm run lint` passes.
6. Dependency audit passes at the configured severity.
7. Production build and static-export smoke tests pass.
8. Representative browser workflows, mobile, keyboard and accessibility checks are completed.

CI uses Node.js 22, a committed npm lockfile and `npm ci` for deterministic installation.

## Architecture decision records

The following records explain the major architectural choices and their trade-offs:

- [ADR 0001: Tool catalog and lazy workspace registry](adr/0001-tool-registry-and-lazy-workspaces.md)
- [ADR 0002: Modular PSD Editor workspace](adr/0002-modular-psd-editor.md)
- [ADR 0003: Centralized English and Turkish localization](adr/0003-centralized-localization.md)
- [ADR 0004: Explicit global file-drop handoff](adr/0004-explicit-global-file-handoff.md)
- [ADR 0005: Measurement-driven Web Worker strategy](adr/0005-measurement-driven-worker-strategy.md)
