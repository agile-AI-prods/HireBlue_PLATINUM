<!--
Thanks for contributing to HireBlue Lion!
Please fill out this template so reviewers can land your change quickly and safely.
-->

## Summary

<!-- One or two sentences: what does this PR do, and why? -->

## Linked issues

<!-- e.g. "Closes #123", "Refs #456". Use "Closes" to auto-close on merge. -->

## Type of change

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to change)
- [ ] Refactor / internal cleanup (no user-visible behavior change)
- [ ] Documentation
- [ ] Build, CI, or tooling
- [ ] Performance
- [ ] Security

## Checklist

- [ ] I have read [CONTRIBUTING.md](../CONTRIBUTING.md)
- [ ] My branch is up to date with `main`
- [ ] Code follows the existing style (`npm run lint` passes)
- [ ] Type checks pass (`npm run type-check` / `tsc --noEmit`)
- [ ] Unit / integration tests pass locally (`npm test`)
- [ ] New code is covered by tests where reasonable
- [ ] I have manually exercised the golden path in the browser (UI changes only)
- [ ] Self-review of the diff is complete
- [ ] Docs / README / inline comments updated where relevant
- [ ] No secrets, credentials, or PII committed

## Schema / data changes

<!-- Required if this PR touches prisma/schema.prisma, migrations, or seed data. Delete this section otherwise. -->

- [ ] Prisma schema changed — migration generated via `npx prisma migrate dev --name <descriptive-name>`
- [ ] Migration is **forward-only** and safe to run on production data
- [ ] Backfill strategy documented below (or N/A)
- [ ] Rollback plan documented below (or N/A)
- [ ] Affected indexes / constraints reviewed for lock impact on large tables
- [ ] `prisma generate` re-run; generated client checked in if applicable
- [ ] Seed scripts updated where needed

**Migration name(s):**

**Backfill plan:**

**Rollback plan:**

## Risk assessment

**Blast radius:** <!-- which features, surfaces, or user roles (candidate / employer / agency / admin) are affected? -->

**Risk level:**

- [ ] Low — isolated change, well-covered by tests
- [ ] Medium — touches shared code paths or user-visible flows
- [ ] High — schema migration, auth, matching algorithm, billing/invoicing, or compliance-tracking surfaces

**Things reviewers should look at extra carefully:**

<!-- e.g. concurrency, match-score weighting changes, MSA workflow, license/cert validation, payment paths -->

**Rollback strategy if this misbehaves in production:**

<!-- Revert the PR? Feature flag? Manual data fix-up? -->

## Screenshots / recordings

<!-- For UI changes, include before/after screenshots or a short clip. Delete this section otherwise. -->

## Additional notes

<!-- Anything else reviewers should know — follow-ups, known gaps, deferred work. -->
