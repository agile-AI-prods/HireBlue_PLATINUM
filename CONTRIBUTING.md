# Contributing to HireBlue Lion

First off — thank you for considering contributing! HireBlue Lion is an open-source predictive staffing platform, and contributions from the community keep it moving forward.

This guide explains how to report issues, propose changes, set up your development environment, and submit pull requests.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Ways to Contribute](#ways-to-contribute)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)
- [Development Setup](#development-setup)
- [Branching & Commit Conventions](#branching--commit-conventions)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Pull Request Process](#pull-request-process)
- [Security Issues](#security-issues)
- [Recognition](#recognition)

---

## Code of Conduct

This project adheres to the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold it. Please report unacceptable behavior to the maintainers.

---

## Ways to Contribute

You don't need to write code to help:

- **Bug reports** — file an issue using the bug template
- **Feature ideas** — file an issue using the feature template
- **Documentation** — fix typos, add examples, clarify setup steps
- **Test coverage** — add Jest tests for under-covered code paths
- **Triage** — comment on open issues, reproduce bugs, suggest fixes
- **Code** — pick up a [`good first issue`](https://github.com/agile-AI-prods/HireBlue_PLATINUM/issues?q=is%3Aopen+is%3Aissue+label%3A%22good+first+issue%22) or open a PR for something on the roadmap

---

## Reporting Bugs

Before opening a bug report:

1. **Search existing issues** — your bug may already be tracked
2. **Reproduce on `main`** — confirm the bug exists in the latest code
3. **Use the bug template** — it captures the info maintainers need

A good bug report includes:

- A clear, descriptive title
- Steps to reproduce (numbered)
- What you expected to happen
- What actually happened (errors, screenshots, logs)
- Your environment (Node version, OS, browser, DB version)
- Relevant code snippets or links

---

## Suggesting Features

Open a feature-request issue describing:

- **The problem** you're trying to solve (not the solution)
- **Who it affects** — candidates, employers, recruiters, admins?
- **Why now** — what makes it valuable?
- **Possible approaches** — optional, but helpful

For large features, please discuss in an issue **before** opening a PR. We don't want you to spend hours on something that doesn't align with the project direction.

---

## Development Setup

### Prerequisites

- Node.js 18.x or 20.x LTS
- PostgreSQL 14+
- npm 9+ (or yarn/pnpm)

### Local setup

```bash
# Fork the repo on GitHub, then clone your fork
git clone https://github.com/<your-username>/HireBlue_PLATINUM.git
cd HireBlue_PLATINUM

# Add the upstream remote
git remote add upstream https://github.com/agile-AI-prods/HireBlue_PLATINUM.git

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# edit .env.local with your local DB connection and secrets

# Apply schema
npx prisma migrate deploy

# Start the dev server
npm run dev
```

The app runs at **http://localhost:3000**.

### Keeping your fork in sync

```bash
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

---

## Branching & Commit Conventions

### Branch names

Use one of these prefixes:

- `feat/` — new feature (`feat/employer-pipeline-view`)
- `fix/` — bug fix (`fix/match-score-rounding`)
- `docs/` — documentation (`docs/setup-windows`)
- `refactor/` — refactor without behavior change
- `test/` — adding or updating tests
- `chore/` — tooling, deps, build config

### Commit messages

We loosely follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>

<optional body explaining what and why, not how>

<optional footer with breaking-change notes or issue refs>
```

Examples:

```
feat(matching): add per-trade weight override support
fix(api/applications): handle missing resume blob gracefully
docs(readme): clarify env var setup for SendGrid
```

Keep commits **small and focused** — one logical change per commit. Squash noise commits before opening a PR.

---

## Coding Standards

### TypeScript

- Strict mode is enabled — fix type errors, don't `// @ts-ignore` them
- Prefer explicit return types on exported functions
- Avoid `any`; use `unknown` and narrow

### React / Next.js

- Use the **App Router** patterns (server components by default, `'use client'` only when needed)
- Co-locate components with their styles where possible
- Keep components focused; extract hooks for reusable logic
- Use Tailwind utility classes; reach for Sass only when Tailwind can't express it

### API Routes

- Validate inputs at the boundary — trust nothing from the client
- Return consistent JSON shapes (`{ data, error }`)
- Use Prisma transactions for multi-table writes
- Never log secrets, tokens, or PII

### Database / Prisma

- Schema changes require a migration: `npx prisma migrate dev --name <descriptive_name>`
- Don't edit existing migrations — create new ones
- Keep migrations reviewable: one logical change per migration

### Linting & formatting

```bash
npm run lint
```

Fix lint errors before opening a PR. Editor integration with ESLint is recommended.

### What we don't want

- Unrelated changes bundled into one PR
- Commented-out code blocks (delete them — `git` remembers)
- Dead code, unused imports, or stray `console.log`s
- Adding dependencies "just in case" — justify every new package

---

## Testing

```bash
npm test                # full Jest run
npm run test:watch      # watch mode while developing
npm run test:coverage   # coverage report
```

### When tests are required

PRs **must** include tests for:

- New utility functions in `lib/`
- New API route logic
- Bug fixes (a regression test that fails before your fix, passes after)

Tests are encouraged for:

- New React components (rendering + key interactions)
- Schema changes (migration round-trip)

### Where tests live

```
__tests__/
  api/         # API route tests
  components/  # React component tests
  utils/       # Pure-function tests
```

Follow existing patterns. Use Testing Library queries that mirror how a user interacts (`getByRole`, `getByLabelText`) rather than implementation details.

---

## Pull Request Process

1. **Create a branch** from `main` using the naming convention above
2. **Make your changes** in small, focused commits
3. **Run the checks locally**:
   ```bash
   npm run lint
   npm test
   npm run build
   ```
4. **Push your branch** and open a PR against `main`
5. **Fill out the PR template** completely — it exists to save reviewer time
6. **Link related issues** (`Closes #123`, `Refs #456`)
7. **Respond to review feedback** — push fixup commits; squash before merge if asked

### What to expect

- A maintainer will review within ~1 week for most PRs
- Small fixes (typos, doc tweaks) often merge same-day
- Larger features may need discussion before approval
- CI must pass before merge
- At least one maintainer approval is required

### After merge

- Delete your branch
- Pull `upstream/main` to stay in sync
- Celebrate — you're now a contributor 🎉

---

## Security Issues

**Do not open a public issue for security vulnerabilities.** See [SECURITY.md](SECURITY.md) for our private disclosure process.

---

## Recognition

All contributors are credited in release notes and the contributor graph. Significant contributions may earn maintainer status — we're always looking for trusted, consistent collaborators.

---

## Questions?

- Open a [Discussion](https://github.com/agile-AI-prods/HireBlue_PLATINUM/discussions) for general questions
- Comment on an existing issue for issue-specific questions
- For private questions, email the maintainers (see [SECURITY.md](SECURITY.md))

Thank you for helping build HireBlue Lion!
