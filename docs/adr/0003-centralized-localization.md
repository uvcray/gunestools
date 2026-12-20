# ADR 0003: Centralized English and Turkish localization

- Status: Accepted
- Date: 2026-12-20

## Context

Tool titles, descriptions, route content and workspace controls must stay consistent across supported languages. Scattered inline translations and incomplete locale coverage create drift and can cause untranslated UI.

## Decision

- Use next-intl with the supported locales `en` and `tr`.
- Keep translated interface copy in the centralized message resources under `src/messages/`.
- Resolve localized tool metadata and page/workspace copy through the shared localization conventions.
- Keep locale routing and navigation definitions centralized in `src/i18n/`.
- Use the repository's i18n check in local development and CI to detect missing or inconsistent translation keys.
- Do not add another locale without an explicit product decision and complete resource coverage.

## Consequences

- Translation changes are reviewable in one predictable resource layer.
- Both locales are covered by a repeatable automated check.
- New UI copy must be added consistently to both supported locale resources.
- Locale support remains a product scope decision rather than an incidental routing change.

## Rejected alternatives

- Inline language conditionals in individual workspaces: duplicates copy and makes completeness difficult to audit.
- Adding locales based only on route configuration: risks exposing partially translated experiences.
