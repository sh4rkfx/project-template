# Working rules for this repository

Full texts: [Definition of Ready](docs/definition-of-ready.md), [Definition of Done](docs/definition-of-done.md), [GitHub conventions](docs/github-conventions.md).

## Language

Everything that lives on GitHub, is code, or describes code is in English.

## Before writing code (Definition of Ready)

- [ ] The story is a GitHub issue on the board, starting with `As a <role>, I want <goal>, so that <benefit>`.
- [ ] Every acceptance criterion is Given/When/Then, has a checkbox and an ID such as `#39-AC2`, and has exactly one observable result.
- [ ] The story is a sub-issue of a feature, the feature of an epic.
- [ ] Assignee, labels, project, milestone and parent issue are set.
- [ ] Boundaries are named.

## Before closing (Definition of Done)

- [ ] Every criterion has a test declared with `acTest` from `tools/testing/ac-test.ts`. Each test failed once before the implementation existed.
- [ ] `npm run check` passes: lint, format check, type check, tests with coverage.
- [ ] No test is skipped, deleted or weakened. Coverage is not below `coverage-baseline.json`.
- [ ] The branch is named `<issue>-<slug>`. The pull request says `Closes #<issue>` and has assignee, label, project and milestone.
- [ ] The pull request changes only what belongs to the story. Side findings become new issues.
- [ ] The version in `package.json` is raised and `CHANGELOG.md` has a section for it that refers to the issue.
- [ ] The pull request contains the OWASP Top 10:2025 review. No secrets, no real personal data, also not in test data.
- [ ] README and this file are updated when usage or a convention changes.
- [ ] After the merge: CI on `main` is green, the issue is closed, every criterion is ticked and linked to its test.

## When a step fails

Find the cause, fix it, and retry the step at most three times. Then stop and report what was tried. Never weaken a test to get CI green.

## Final report

Fill the Definition of Done table of the pull request with one piece of evidence per group. State explicitly what is not fulfilled and why. Do not claim something is done without having run the command that proves it.
