# Security Policy

## Supported Versions

Security updates are applied to the latest minor release on the `main` branch. Older releases may receive patches at the maintainers' discretion.

| Version | Supported |
|---------|-----------|
| Latest `main` | Yes |
| Tagged releases (latest minor) | Yes |
| Older releases | Best effort |

## Reporting a Vulnerability

**Please do not open a public GitHub issue for security reports.**

If you believe you've found a security vulnerability in HireBlue Lion, report it privately using one of the following channels:

1. **GitHub Private Advisory** (preferred)
   Open a [private security advisory](https://github.com/agile-AI-prods/HireBlue_PLATINUM/security/advisories/new) on the repository.

2. **Email**
   Send a report to the maintainers (see repository `MAINTAINERS` or commit history for current contact). Please use a descriptive subject line such as `[SECURITY] <short summary>`.

### What to include

To help us triage quickly, please include:

- A clear description of the issue and the affected component
- Steps to reproduce (proof-of-concept is appreciated)
- The impact you believe it has (data exposure, privilege escalation, etc.)
- Your assessment of severity, if you have one
- Any suggested remediation

### What to expect

- **Acknowledgement** within 3 business days
- **Initial triage** within 7 business days
- **Fix timeline** depends on severity:
  - Critical: targeted within 14 days
  - High: targeted within 30 days
  - Medium / Low: addressed in the next regular release cycle

We will keep you informed throughout the process and credit you in the release notes once a fix is published (unless you prefer to remain anonymous).

## Scope

In-scope:

- The HireBlue Lion application code in this repository
- Database schema and migration logic
- Authentication and authorization flows
- API endpoints under `app/api/`

Out-of-scope:

- Issues in third-party dependencies (please report those upstream)
- Self-hosted deployments running modified code
- Social engineering, physical attacks, or denial-of-service from network volume alone

## Safe Harbor

We will not pursue legal action against researchers who:

- Report findings in good faith via the private channels above
- Avoid privacy violations, data destruction, or service disruption
- Give us reasonable time to resolve the issue before public disclosure

Thank you for helping keep HireBlue Lion and its users safe.
