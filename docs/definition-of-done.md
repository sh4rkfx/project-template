# Definition of Done

A story is done when every point below is fulfilled and backed by evidence. Features, epics and releases each have a short list of their own.

## Story

### Tests

- Every acceptance criterion has at least one automated test at the fitting level. The criterion's ID is part of the test name.
- Every new test has failed once without the implementation.
- A bug is first reproduced by a test, then fixed.
- No test is skipped, deleted or weakened to get CI green. If an existing test changes, the pull request names the reason.
- Every test carries a description in Given/When/Then form.

### CI

- Lint, formatting, type check and build run without new warnings.
- All tests pass in CI. Coverage is not below the coverage on `main`.
- The scans for dependencies, secrets and code report no new findings.
- The test dashboard is regenerated and contains the new tests.

### Security

- The pull request contains a review against OWASP Top 10:2025: for each category either "affected" or "not affected", with a reason.
- The repository contains no secrets and no real personal data, including test data. Repository and dashboard are public.
- Every new dependency is justified in the pull request.

### Traceability

- The branch name starts with the issue number. The pull request closes the story with `Closes #n`.
- In the issue, every criterion is ticked and linked to its test.
- The sidebar of the pull request and of the issue is complete.

### Scope

- The pull request changes only what belongs to the story. Side findings become a new issue.
- No TODO without an issue number and no debug code is left behind.

### Language

- Everything that lives on GitHub, is code, or describes code is in English: issues, pull requests, commits, branch names, labels, code and comments, test names and descriptions, README, changelog, `CLAUDE.md`, rule texts, templates and dashboard.

### Documentation and version

- The changelog has an entry that refers to the issue.
- The README is updated when setup, usage or visible behavior changes.
- The version is raised according to Semantic Versioning.
- An architecture decision is briefly recorded in writing.
- `CLAUDE.md` is updated when a convention changes.

### Non-functional

- Accessibility, error and empty states, performance, migration and rollback are checked where they apply. If a point does not apply, the pull request says so.

### After the merge

- CI on `main` is green, and an existing deployment is checked.
- The issue is closed, and its status on the board is "Done".

### Final report

- The pull request contains the Definition of Done as a checklist with one piece of evidence per point: CI run, test name or issue link.
- Whatever is not fulfilled is stated there explicitly, with the reason.

## When a step fails

Find the cause, fix it, and retry the step, at most three times. Then stop and report what was tried. A test is never weakened in the process.

## Feature

- All stories of the feature are closed.
- At least one integration test checks how the stories work together and passes in CI.
- The README describes the feature.
- The feature issue is closed.

## Epic

- All features of the epic are closed.
- An end-to-end test checks the main flow of the epic, where there is an executable interface.
- A closing comment in the epic compares goal and result.
- The epic issue is closed.

## Release

- Every merge to `main` produces a version: tag `vX.Y.Z` and a GitHub release with that version's changelog section.
- Dashboard and deployment show the state of this version.
