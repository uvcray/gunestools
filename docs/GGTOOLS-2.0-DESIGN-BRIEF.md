# Ggtools 2.0 Product Experience and Design Brief

## Status

Proposed redesign direction. This document is the product and UX baseline for the first Ggtools 2.0 implementation phase. It does not authorize a production deployment.

## Product objective

Move gunestools from a collection of online utilities toward a coherent, premium-feeling product for everyday digital work. The redesign must create a recognizable product identity and make the right tool or workflow easier to discover and use.

This is a structural product redesign, not a cosmetic refresh. Do not treat color, spacing, typography, shadows, or hover states as sufficient completion.

## Product principles

1. **Task-first, not catalog-first.** Organize the experience around what people want to accomplish, while retaining a complete searchable tool directory.
2. **Show the product.** Use credible interface previews and workflow examples rather than generic decorative cards.
3. **Purpose-built workspaces.** The workspace layout should reflect the type of work, not force every tool into one generic card pattern.
4. **Privacy as product behavior.** Explain local/browser processing accurately and contextually. Never imply that every operation is local unless verified.
5. **Quiet confidence.** Use a restrained visual language, strong hierarchy, precise alignment, deliberate whitespace, and a small number of meaningful accents.
6. **Responsive by design.** Mobile is a deliberate composition with clear task entry and reachable controls, not a compressed desktop layout.

## Three workspace families

The three families are a core Ggtools 2.0 product decision.

### 1. PDF Workspace

Designed around document structure and page-level work.

- Clear document canvas or page preview as the primary visual anchor.
- Page thumbnails or page navigation when the operation supports them.
- A contextual action rail or inspector for editing, organizing, converting, and output settings.
- Visible file state, page count, processing status, and export action.
- For simple one-step PDF utilities, retain a focused mode rather than adding irrelevant editor chrome.

### 2. Visual Workspace

Designed around image inspection and visual transformation.

- Large, dominant image preview with a neutral checkerboard or canvas where appropriate.
- Before/after comparison for transformations where it adds value.
- Contextual controls for dimensions, format, quality, crop, and metadata depending on the tool.
- Zoom, fit, and reset affordances where supported.
- Output size and quality feedback should be visible without competing with the image.

### 3. Data Workspace

Designed around structured text and developer/data workflows.

- Split input/output layout on wide screens, with a clear stacked flow on narrow screens.
- Monospaced editor surfaces and syntax-aware presentation where supported.
- Explicit source/target format and conversion direction.
- Validation feedback close to the relevant input and clear copy/download actions.
- Avoid claiming full IDE capabilities where the tool only provides a basic text area.

## Information architecture and homepage

The homepage should communicate the product and guide the user into a task before presenting the full catalog.

Required structure to explore and validate:

1. **Distinctive hero:** concise value proposition, primary search/task entry, and a real product preview. Avoid repeating the same message in multiple adjacent elements.
2. **Task-led discovery:** a small set of high-intent starting points and clear category paths.
3. **Product/workspace showcase:** demonstrate the PDF, Visual, and Data families with materially different interface previews. These should be useful previews, not generic illustrations.
4. **Trust and privacy explanation:** concise, accurate statements about no account requirement and browser-side processing where applicable.
5. **Complete tool directory entry:** searchable catalog remains easy to reach without dominating the first impression.

The existing homepage already contains a product showcase and featured tool cards. The redesign must replace or substantially recompose these sections, not simply add another showcase below them.

## Visual direction

Use an editorial, premium utility aesthetic with disciplined composition.

- Strong typographic hierarchy and intentional line lengths.
- Restrained neutral foundation with a limited, purposeful accent system.
- Distinctive layout rhythm and grid; avoid a generic SaaS dashboard template.
- Realistic product UI previews that demonstrate each workspace family.
- Subtle motion only when it communicates state or improves orientation.
- High contrast, visible focus states, and accessible interaction targets.
- Avoid excessive gradients, floating glass cards, decorative orbits, and ornamental UI that does not explain product behavior.

The previously explored ivory/charcoal/bronze direction may inform exploration, but it is not a locked palette. The design must be evaluated as a complete composition before colors are finalized.

## Mobile experience

- Search and task entry remain immediately accessible.
- Workspace previews become useful, readable compositions rather than tiny desktop mockups.
- PDF page navigation and contextual controls must not crowd the document.
- Visual preview retains priority; controls move into a clear compact panel or sheet when appropriate.
- Data input/output changes to a deliberate vertical sequence with clear switching.
- No horizontal overflow at supported viewport widths.

## Implementation boundaries

- Preserve existing tool behavior, file validation, processing limits, privacy guarantees, routes, SEO metadata, and locale support unless a separately reviewed change explicitly requires otherwise.
- Do not change the 34-tool catalog as part of visual redesign.
- Reuse existing workspace logic; separate presentation changes from processing logic.
- Keep English and Turkish parity.
- Do not introduce new dependencies unless a concrete need is documented.
- Keep each major phase in a separate PR.
- Do not merge a visual implementation solely because CI passes. A reviewable preview and desktop/mobile visual inspection are required.
- Production deployment requires explicit user approval.

## Acceptance criteria for the redesign phase

- The homepage composition is recognizably and structurally different from the current page.
- The product value proposition and primary task entry are clear without scrolling.
- PDF, Visual, and Data workspace families are visibly distinct in both the homepage previews and relevant tool experiences.
- Featured tool cards are not the only discovery mechanism.
- Mobile layouts are intentionally composed and pass responsive checks.
- Keyboard focus, contrast, semantics, and touch targets remain accessible.
- English and Turkish content remain complete and balanced.
- Existing tool workflows and file handling continue to pass their relevant automated tests.
- A preview is reviewed before merge; no production deployment occurs without explicit approval.

## Delivery sequence

1. Complete the product and visual direction, then implement the homepage and workspace-family presentation as the first Ggtools 2.0 PR.
2. Audit and improve tool architecture, beginning with the highest-value complex workspace and avoiding duplicate refactors already completed.
3. Finish any remaining localization gaps.
4. Validate and improve global file handoff only where current code or tests show a real issue.
5. Re-measure performance on representative devices and files; change worker boundaries only with evidence.
6. Reconcile documentation and ADRs with the final implementation.

Each phase is a separate PR with relevant CI and browser verification. Merge and production deployment are separate decisions.
