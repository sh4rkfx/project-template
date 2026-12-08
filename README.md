# project-template

A GitHub template repository that enforces a Definition of Ready and a Definition of Done. A change that violates the rules fails in CI, every test shows up on a public test dashboard, and every merge to `main` becomes a version.

Live example: the [test dashboard of this repository](https://sh4rkfx.github.io/project-template/).

## What the template enforces

The full rules are in [Definition of Ready](docs/definition-of-ready.md), [Definition of Done](docs/definition-of-done.md) and [GitHub conventions](docs/github-conventions.md). `CLAUDE.md` holds the short form for coding agents.

| Rule                                                             | Enforced by                                  |
| ---------------------------------------------------------------- | -------------------------------------------- |
| Lint, formatting and type check pass                             | CI job `quality`                             |
| All tests pass and none is skipped                               | CI job `tests`                               |
| Coverage is not below `coverage-baseline.json`                   | CI job `tests`                               |
| Every acceptance criterion of the linked story has a test        | CI job `tests`, on pull requests             |
| The version is raised and the changelog refers to an issue       | CI job `pr-rules`                            |
| The pull request has assignee, label, milestone and linked story | CI job `pr-rules`                            |
| The pull request is on a project board                           | CI job `pr-rules`, needs a secret, see below |
| The branch name starts with the story number                     | CI job `pr-rules`                            |
| Dependencies, secrets and code are scanned                       | CI job `security`                            |
| Every merge is a tagged version with a GitHub release            | Workflow `Release`                           |
| The dashboard shows the tests of the latest version              | Workflow `Release`                           |

Rules that need judgment are not enforced by CI: the story sentence, the quality of the criteria, the OWASP review and the final report. They are part of the issue forms and the pull request template.

## Create a project from the template

1. On GitHub, choose "Use this template" and create the new repository.
2. Clone it and run `npm ci`.
3. Run the setup script, see the next section.
4. Set `"name"` and `"version"` in `package.json`, and start `CHANGELOG.md` with your first version.
5. Delete `src/sample/` and `docs/superpowers/`, and write your first epic, feature and story with the issue forms.

The tools under `tools/` are written in TypeScript and tested with Vitest. A project in another language keeps them for the checks and adds its own test part that writes a report in the same format.

## Run the setup script

```sh
scripts/setup-repo.sh --repo <owner/name> --project-title "<board title>" --milestone "<first outcome>" --areas "<area,area>" --dry-run
```

`--dry-run` prints every command without running it. Without it, the script creates the labels, the milestone and the project board, a ruleset for the default branch, dependency alerts and GitHub Pages. It uses your GitHub CLI; the board needs the `project` scope (`gh auth refresh -s project`).

Two steps stay manual:

- Set the Status options of the board to `Backlog`, `Ready`, `In Progress`, `In Review`, `Done`, and set the filter of the board's "Auto-add to project" workflow to `is:issue,pr is:open`.
- To check the Projects field of pull requests, create a personal access token that can read projects and pass it as `PROJECT_READ_TOKEN` in the environment when running the script. Without the secret, CI prints a warning and skips that one field.

The script has been verified in dry-run only. Its commands for the ruleset, GitHub Pages and the board have not run against a real repository yet.

## Write a test with acTest

A test carries the ID of its acceptance criterion and its Given/When/Then text. Use the `acTest` helper:

```ts
import { expect } from "vitest";
import { acTest } from "../../tools/testing/ac-test";
import { toSlug } from "./slug";

acTest(
  "#13-AC1",
  {
    given: "the title Hero with greeting",
    when: "it is turned into a slug",
    then: "hero-with-greeting is returned",
  },
  () => {
    expect(toSlug("Hero with greeting")).toBe("hero-with-greeting");
  },
);
```

The ID is `#<issue>-AC<number>` and matches a checkbox in the story. A test whose title is outside this format fails the dashboard build, a skipped test fails CI, and a criterion without a test fails the pull request.

Run everything locally with `npm run check`. Raise the coverage baseline with `npx tsx tools/checks/cli.ts coverage --update`; it never goes down.

## The test dashboard

`npm test` followed by `npm run dashboard` writes `dashboard/index.html`: one row per test with what is checked, input, expected result, actual result, status and duration, plus totals, pass rate, coverage and total duration. Nobody edits it by hand.

- On every pull request, CI uploads it as the workflow artifact `test-dashboard`.
- On every merge to `main`, the release workflow publishes it on GitHub Pages.

The page is public. Keep secrets and real personal data out of test names and test data.

## Private repositories on GitHub Free

GitHub Free offers rulesets and GitHub Pages for public repositories only. In a private repository on GitHub Free:

- CI still runs and shows every violation, but nothing blocks the merge.
- The dashboard is available as the workflow artifact only; remove the `pages` job from `.github/workflows/release.yml`.

## Replace the sample

`src/sample/` contains a small slug function with a unit test and an integration test. It exists so that this repository can prove the rules on itself. Delete it in a real project.
