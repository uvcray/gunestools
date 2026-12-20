# Security Policy

## Scope

Raykit is a browser-based utility collection. User-provided files and text are intended to be processed locally in the browser rather than uploaded to a Raykit application API. This does not mean that ordinary connection metadata is not processed by the hosting or network infrastructure. See the application's privacy information for the user-facing disclosure.

The security review should consider, among other things:

- File parsing, format validation, archive expansion and resource-exhaustion boundaries.
- Cross-site scripting, unsafe rendering and Content Security Policy regressions.
- Dependency vulnerabilities and compromised build dependencies.
- Accidental disclosure of file contents, passwords or private text through logs, analytics or error reporting.
- Incorrect claims about local processing or browser capabilities.

## Reporting a vulnerability

Please do not disclose suspected vulnerabilities in a public GitHub issue, discussion or pull request.

Use GitHub's private vulnerability reporting / security advisory flow for this repository when it is enabled. If private reporting is not available, contact the repository maintainer privately through their GitHub profile and request a secure reporting channel before sharing technical details.

When reporting, include:
- A concise description and affected route or component.
- The impact and realistic attack prerequisites.
- Reproduction steps or a minimal proof of concept that does not expose real user data.
- Affected browser, operating system and application revision, if known.
- Any suggested mitigation.

Do not include real personal files, passwords, access tokens or other secrets in a report.

## Response and disclosure

The maintainer will assess reports and coordinate remediation and disclosure with the reporter. No response-time SLA or bug-bounty program is promised by this policy. Please allow a reasonable period for investigation and remediation before public disclosure.

## Security checks

The repository's automated security checks include:
- `npm audit --audit-level=high` for published dependency advisories at high or critical severity.
- `npm run security:audit` for selected response-header and Content Security Policy configuration requirements.
- End-to-end checks for selected production security headers and browser-reported Content Security Policy violations.

These checks are useful guardrails, not a guarantee that the application is free of vulnerabilities. They do not replace security review, threat modeling or penetration testing.
