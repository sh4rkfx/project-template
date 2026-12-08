# Project Template (DoR/DoD) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a public GitHub template repository whose rule texts, issue and PR templates, CI, test dashboard and release automation enforce Johannes's Definition of Ready and Definition of Done in every new project.

**Architecture:** A technology-neutral core (rule texts, GitHub templates, check scripts, dashboard generator, workflows, setup script) plus one test part for TypeScript with Vitest. Tests carry their acceptance-criterion ID and Given/When/Then text in the test title, so one Vitest JSON report feeds the dashboard and the traceability check. The version is bumped inside each pull request; a workflow on `main` tags it, publishes the GitHub release and deploys the dashboard to GitHub Pages.

**Tech Stack:** TypeScript, Node (current Active LTS), Vitest with V8 coverage, ESLint, Prettier, `tsx`, GitHub Actions, GitHub CLI (`gh`), Bash.

**Spec:** "DoR, DoD und Projektvorlage für Claude Code – Entwurf" at https://claude.ai/artifact/DBPcrvvvDjRTEyui9m1tsG. The spec is in German and stays outside the repository. Read it before starting.

**Out of scope:** the Python test part (separate plan), retrofitting existing repositories, Claude Code hooks.

## Global Constraints

- Everything that lives on GitHub, is code, or describes code is in English: issues, pull requests, commits, branch names, labels, code and comments, test names and descriptions, README, changelog, CLAUDE.md, rule texts, templates, dashboard.
- The account uses GitHub Free and the repository is public. Do not rely on any feature that needs GitHub Pro.
- No secrets and no real personal data in the repository, including test data. Repository and dashboard are public.
- Story sentence: `As a <role>, I want <goal>, so that <benefit>`.
- Acceptance-criterion ID: `#<issue>-AC<number>`, for example `#39-AC2`.
- Test title grammar: `#<issue>-AC<n> | Given <given> | When <when> | Then <then>`.
- Hierarchy: Epic, Feature and Story are plain issues linked as sub-issues. Level labels: `epic`, `feature`, `story`, `bug`. Every issue also has at least one area label.
- Board columns, in this order: `Backlog`, `Ready`, `In Progress`, `In Review`, `Done`.
- A milestone names the outcome a story contributes to. It is never a version number.
- Every merge to `main` is one version: tag `vX.Y.Z` plus a GitHub release carrying that version's changelog section.
- Coverage must not fall below the committed baseline. There is no fixed percentage.
- A failing step is retried at most three times after fixing its cause. Then stop and report. Never weaken, skip or delete a test to get CI green.
- Security yardstick: OWASP Top 10:2025.
- Every task below is one story. Create or open its issue first, satisfy the Definition of Ready, work on a branch named `<issue>-<slug>`, open a PR with `Closes #<issue>`, and bump the version in that PR.
- This plan names `gh` subcommands, flags, JSON fields, REST endpoints and Actions from memory. Before using one, confirm it with `gh <command> --help` or the official documentation. If it does not exist, use the documented equivalent and say so in the PR. Never copy an action version number from memory; read the current major from the action's own README.
- Story issue numbers are assigned in Task 1. Wherever this plan writes `S2`, `S3` and so on, substitute the real issue number of that story.

## Review Focus

- A Given, When or Then text that itself contains ` | ` must be rejected when the test is declared, not silently mis-split in the dashboard. (Task 2)
- A PR that closes no story, or closes two, must get a clear message from the traceability check instead of a crash or a silent pass. (Task 6)
- Test titles and failure messages containing HTML must be escaped in the dashboard, because the page is public. (Task 5)
- A report with zero tests must produce a dashboard showing 0 tests and a pass rate of 0, not `NaN` and not an exception. (Task 4)
- A failure message thousands of characters long must be cut to 500 characters in the dashboard cell so the table stays readable. (Task 5)

## File Structure

| Path | Responsibility |
| --- | --- |
| `CLAUDE.md` | Short form of DoR, DoD, retry rule and final report; points to the full texts |
| `docs/definition-of-ready.md`, `docs/definition-of-done.md` | Full rule texts |
| `.github/ISSUE_TEMPLATE/{epic,feature,story,bug}.yml` | Issue forms |
| `.github/pull_request_template.md` | DoD checklist with evidence column and OWASP table |
| `.github/workflows/ci.yml` | Quality, tests, checks, security, dashboard artifact |
| `.github/workflows/release.yml` | Tag, GitHub release, dashboard on GitHub Pages |
| `tools/testing/ac-test.ts` | `acTest` helper and title formatting |
| `tools/results/types.ts` | `TestRecord`, `RunSummary` |
| `tools/results/parse-title.ts` | Title grammar parser |
| `tools/results/read-vitest-report.ts` | Vitest JSON report to `TestRecord[]`, summary |
| `tools/dashboard/render.ts`, `tools/dashboard/cli.ts` | Static HTML dashboard |
| `tools/checks/*.ts` | Skipped tests, coverage baseline, traceability, version, PR sidebar |
| `tools/release/extract-changelog.ts` | One version's changelog section |
| `scripts/setup-repo.sh` | Labels, milestone, board, ruleset, Pages, secret |
| `src/sample/` | Sample feature that proves the template |
| `coverage-baseline.json` | Committed coverage baseline |

Tests sit next to their unit as `*.test.ts`.

---

### Task 1: Repository, board and backlog

Bootstrap by hand, because no check can run before the repository exists. Task 9 turns these commands into the setup script.

**Files:** none in the repository except an initial `README.md` with one line.

**Produces:** repository `<owner>/project-template` (public, marked as template), board "Project Template", milestone "Template 1.0", labels, one epic, features and stories S2 to S10.

- [ ] **Step 1: Ask Johannes to confirm creating the public repository and its name.** Default name: `project-template`.
- [ ] **Step 2: Create the repository** with `gh repo create`, public, with a one-line `README.md`, then mark it as a template repository.
- [ ] **Step 3: Create labels** `epic`, `feature`, `story`, `bug`, `tooling`, `ci`, `docs`, `dashboard`.
- [ ] **Step 4: Create milestone** "Template 1.0".
- [ ] **Step 5: Create the user-level project** "Project Template", link it to the repository, set the Status options to the five board columns, and filter the main view to issues so that a story and its PR do not appear twice.
- [ ] **Step 6: Create the epic** "Project template enforces DoR and DoD", three features ("Rule texts and templates", "Test dashboard", "CI and release"), and one story per task 2 to 10. Each story has the story sentence, Given/When/Then criteria copied from that task's tests, labels, assignee, project, milestone and parent.
- [ ] **Step 7: Verify.** Run `gh issue list --label story` and expect nine stories. Open one story in the browser and confirm no sidebar field is empty.

### Task 2: Toolchain and `acTest`

**Files:**
- Create: `package.json`, `tsconfig.json`, `eslint.config.js`, `.prettierrc.json`, `vitest.config.ts`, `.nvmrc`, `.gitignore`, `CHANGELOG.md`
- Create: `tools/testing/ac-test.ts`, `tools/testing/ac-test.test.ts`

**Interfaces:**
- Produces: `interface AcSpec { given: string; when: string; then: string }`
- Produces: `formatAcTitle(id: string, spec: AcSpec): string`
- Produces: `acTest(id: string, spec: AcSpec, fn: () => void | Promise<void>): void`
- Produces: npm scripts `lint`, `format:check`, `typecheck`, `test`, `check` (runs the four before it). `test` writes `test-results/vitest.json` and `coverage/coverage-summary.json`.

- [ ] **Step 1: Scaffold the package.** `"type": "module"`, version `0.0.0`, dev dependencies only. ESLint runs with `--max-warnings 0`. Vitest uses the `json` reporter and V8 coverage with the `json-summary` reporter.
- [ ] **Step 2: Write the failing tests**

```ts
import { expect, test } from "vitest";
import { formatAcTitle } from "./ac-test";

test("#S2-AC1 | Given an id and a spec | When the title is formatted | Then it follows the title grammar", () => {
  expect(formatAcTitle("#39-AC2", { given: "a", when: "b", then: "c" }))
    .toBe("#39-AC2 | Given a | When b | Then c");
});

test("#S2-AC2 | Given an id without issue number | When the title is formatted | Then it throws", () => {
  expect(() => formatAcTitle("AC2", { given: "a", when: "b", then: "c" })).toThrow(/#<issue>-AC<number>/);
});

test("#S2-AC3 | Given a spec part containing the separator | When the title is formatted | Then it throws", () => {
  expect(() => formatAcTitle("#39-AC2", { given: "a | x", when: "b", then: "c" })).toThrow(/separator/);
});
```

- [ ] **Step 3: Run `npm test` and confirm all three fail** because `formatAcTitle` does not exist.
- [ ] **Step 4: Implement `formatAcTitle` and `acTest`.** `acTest` calls Vitest's `test` with the formatted title. The ID must match `^#\d+-AC\d+$`.
- [ ] **Step 5: Run `npm run check`.** Expected: all four scripts pass.
- [ ] **Step 6: Bump to `0.1.0`, add the changelog section, commit, open the PR, merge.**

### Task 3: Rule texts and GitHub templates

**Files:**
- Create: `CLAUDE.md`, `docs/definition-of-ready.md`, `docs/definition-of-done.md`
- Create: `.github/ISSUE_TEMPLATE/epic.yml`, `feature.yml`, `story.yml`, `bug.yml`, `config.yml`
- Create: `.github/pull_request_template.md`
- Test: `docs/rule-texts.test.ts`

**Interfaces:**
- Consumes: `acTest` from Task 2.
- Produces: the PR template section headings `## Definition of Done` and `## OWASP Top 10:2025 review`, which Task 10's README refers to.

- [ ] **Step 1: Write the failing tests** with `acTest`. Each reads the file from disk.
  - `#S3-AC1`: `docs/definition-of-ready.md` contains all seven DoR points of the spec, identified by these headings: `Issue exists`, `Story sentence`, `Acceptance criteria`, `Verifiability`, `Hierarchy`, `Sidebar`, `Boundaries`.
  - `#S3-AC2`: `docs/definition-of-done.md` contains the headings `Tests`, `CI`, `Security`, `Traceability`, `Scope`, `Language`, `Documentation and version`, `Non-functional`, `After the merge`, `Final report`, `When a step fails`, `Feature`, `Epic`, `Release`.
  - `#S3-AC3`: the PR template contains the IDs `A01:2025` through `A10:2025`, each on its own table row.
  - `#S3-AC4`: `story.yml` contains the story sentence and a required field for acceptance criteria.
  - `#S3-AC5`: `CLAUDE.md` links to both rule texts and states the three-retry limit.
- [ ] **Step 2: Run the tests and confirm they fail** because the files do not exist.
- [ ] **Step 3: Write the rule texts** by translating the spec's "Definition of Ready" and "Definition of Done" sections into English, point for point, adding nothing.
- [ ] **Step 4: Write the issue forms and the PR template.** Copy the ten OWASP category IDs and names verbatim from https://top10.owasp.org/ at implementation time. The DoD checklist has one row per DoD group with an "Evidence" column.
- [ ] **Step 5: Write `CLAUDE.md`**: at most 60 lines, with DoR and DoD as short checklists, the language rule, the retry rule and the final report format.
- [ ] **Step 6: Run `npm run check`, bump to `0.2.0`, changelog, commit, PR, merge.**

### Task 4: Test results model

**Files:**
- Create: `tools/results/types.ts`, `tools/results/parse-title.ts`, `tools/results/read-vitest-report.ts`
- Create: `tools/results/__fixtures__/vitest-report.json`, `tools/results/__fixtures__/coverage-summary.json`
- Test: `tools/results/parse-title.test.ts`, `tools/results/read-vitest-report.test.ts`

**Interfaces:**
- Produces:

```ts
export interface TestRecord {
  id: string;          // "#39-AC2"
  issue: number;       // 39
  title: string;       // full test title
  given: string;
  when: string;
  then: string;
  status: "passed" | "failed" | "skipped";
  actual: string;      // "as expected", the failure message, or "skipped"
  durationMs: number;
  file: string;        // repository-relative path
}
export interface RunSummary {
  total: number; passed: number; failed: number; skipped: number;
  passRate: number;    // percent, one decimal, 0 when total is 0
  coveragePct: number; // total line coverage, two decimals
  durationMs: number;
}
export class MissingMetadataError extends Error { titles: string[] }
export function parseAcTitle(title: string): Pick<TestRecord, "id" | "issue" | "given" | "when" | "then"> | null;
export function readVitestReport(reportPath: string, repoRoot: string): TestRecord[];
export function summarize(records: TestRecord[], coverageSummaryPath: string): RunSummary;
```

- [ ] **Step 1: Produce a real fixture.** In a temporary directory, run Vitest with the `json` reporter on three tests: one passing, one failing, one skipped. Save the report as the fixture, shorten absolute paths, and note the field names that carry title, status, duration, failure message and file path.
- [ ] **Step 2: Write the failing tests** with `acTest`.
  - `#S4-AC1`: `parseAcTitle("#39-AC2 | Given a | When b | Then c")` returns `{ id: "#39-AC2", issue: 39, given: "a", when: "b", then: "c" }`.
  - `#S4-AC2`: `parseAcTitle("adds numbers")` returns `null`.
  - `#S4-AC3`: `readVitestReport(fixture, root)` returns three records with statuses `passed`, `failed`, `skipped`; the passed record has `actual === "as expected"`, the failed record's `actual` contains the assertion message.
  - `#S4-AC4`: a report containing one title outside the grammar makes `readVitestReport` throw `MissingMetadataError` whose `titles` lists that title.
  - `#S4-AC5`: `summarize` on the fixture returns `total 3, passed 1, failed 1, skipped 1, passRate 33.3` and `coveragePct` equal to `total.lines.pct` of the coverage fixture.
  - `#S4-AC6`: `summarize([], coverageFixture)` returns `total 0` and `passRate 0`.
- [ ] **Step 3: Run the tests and confirm they fail.**
- [ ] **Step 4: Implement the three functions** against the field names found in Step 1.
- [ ] **Step 5: Run `npm run check`, bump to `0.3.0`, changelog, commit, PR, merge.**

### Task 5: Dashboard generator

**Files:**
- Create: `tools/dashboard/render.ts`, `tools/dashboard/cli.ts`
- Test: `tools/dashboard/render.test.ts`, `tools/dashboard/cli.test.ts`

**Interfaces:**
- Consumes: `TestRecord`, `RunSummary`, `readVitestReport`, `summarize`, `MissingMetadataError` from Task 4.
- Produces: `renderDashboard(records: TestRecord[], summary: RunSummary, ctx: { repoUrl: string; sha: string; version: string }): string`
- Produces: `tsx tools/dashboard/cli.ts --report <path> --coverage <path> --out <path> --repo-url <url> --sha <sha> --version <x.y.z>`; exit code 1 with the offending titles on `MissingMetadataError`.
- Produces: npm script `dashboard` that runs the CLI with the default paths and writes `dashboard/index.html`.

- [ ] **Step 1: Write the failing tests** with `acTest`.
  - `#S5-AC1`: the HTML has one table row per record and the column headers `Test`, `What is checked`, `Input`, `Expected result`, `Actual result`, `Status`, `Duration`, in this order. `What is checked` shows `when`, `Input` shows `given`, `Expected result` shows `then`.
  - `#S5-AC2`: a passed record shows `OK`, a failed record shows `NOK`.
  - `#S5-AC3`: the totals block shows the labels `Total tests`, `Passed`, `Failed`, `Pass rate`, `Coverage`, `Total duration` with the summary's values.
  - `#S5-AC4`: each row links to `<repoUrl>/blob/<sha>/<file>` and to `<repoUrl>/issues/<issue>`.
  - `#S5-AC5`: a title containing `<script>` appears escaped as `&lt;script&gt;`.
  - `#S5-AC6`: an `actual` text of 2,000 characters is cut to 500 characters followed by `…`.
  - `#S5-AC7`: the CLI writes the output file for the Task 4 fixture and exits 1 when the report contains a title outside the grammar.
- [ ] **Step 2: Run the tests and confirm they fail.**
- [ ] **Step 3: Implement `renderDashboard`.** One self-contained HTML file, no external requests, no JavaScript needed to read it.
- [ ] **Step 4: Implement the CLI.**
- [ ] **Step 5: Run `npm run check` and `npm run dashboard`, open `dashboard/index.html`, and look at it.**
- [ ] **Step 6: Bump to `0.4.0`, changelog, commit, PR, merge.**

### Task 6: Rule checks

**Files:**
- Create: `tools/checks/skipped.ts`, `coverage.ts`, `traceability.ts`, `version.ts`, `sidebar.ts`, `cli.ts`
- Create: `coverage-baseline.json` with `{ "lines": <current value> }`
- Test: one `*.test.ts` per check

**Interfaces:**
- Consumes: `TestRecord` from Task 4.
- Produces:

```ts
export function findSkipped(records: TestRecord[]): string[];                     // titles
export function checkCoverage(currentPct: number, baselinePct: number): string | null;
export function extractAcIds(issueBody: string, issue: number): string[];
export function findUncovered(acIds: string[], records: TestRecord[]): string[];
export function checkLinkedStories(closingIssues: number[]): string | null;
export function checkVersion(input: { prVersion: string; mainVersion: string; changelog: string }): string[];
export interface PrSidebar { assignees: number; labels: number; milestone: string | null; projects: number; closingIssues: number[] }
export function checkSidebar(pr: PrSidebar): string[];                            // empty fields, named "Assignees", "Labels", "Projects", "Milestone", "Development"
export function checkBranchName(branch: string, closingIssues: number[]): string | null;
```

- Produces: `tsx tools/checks/cli.ts <skipped|coverage|traceability|version|sidebar|branch>`; each prints its findings and exits 1 when there is at least one.

- [ ] **Step 1: Write the failing tests** with `acTest`.
  - `#S6-AC1`: `findSkipped` returns the title of the one skipped record of the Task 4 fixture.
  - `#S6-AC2`: `checkCoverage(87.49, 87.5)` returns a message containing both numbers; `checkCoverage(87.5, 87.5)` returns `null`.
  - `#S6-AC3`: `extractAcIds("- [ ] #39-AC1 …\n- [x] #39-AC2 …\n#40-AC1", 39)` returns `["#39-AC1", "#39-AC2"]`.
  - `#S6-AC4`: `findUncovered(["#39-AC1", "#39-AC2"], records)` returns `["#39-AC2"]` when only `#39-AC1` has a test.
  - `#S6-AC5`: `checkLinkedStories([])` returns `"This pull request closes no story."`; `checkLinkedStories([39, 40])` returns a message naming both numbers; `checkLinkedStories([39])` returns `null`.
  - `#S6-AC6`: `checkVersion` returns a finding when `prVersion` is not greater than `mainVersion`, and another when the changelog has no `## [<prVersion>]` heading or that section contains no `#<number>` reference.
  - `#S6-AC7`: `checkSidebar({ assignees: 0, labels: 1, milestone: null, projects: 1, closingIssues: [39] })` returns `["Assignees", "Milestone"]`.
  - `#S6-AC8`: `checkBranchName("39-hero-with-greeting", [39])` returns `null`; `checkBranchName("feature/hero", [39])` returns a message naming the expected prefix `39-`.
- [ ] **Step 2: Run the tests and confirm they fail.**
- [ ] **Step 3: Implement the functions.**
- [ ] **Step 4: Implement the CLI.** `traceability` and `sidebar` read the PR through `gh pr view --json` and the story through `gh issue view --json body`. The project field is read with the token in `PROJECT_READ_TOKEN`; when that variable is empty, the sidebar check fails with a message that names the missing secret.
- [ ] **Step 5: Run `npm run check`, bump to `0.5.0`, changelog, commit, PR, merge.**

### Task 7: CI workflow

**Files:**
- Create: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: npm scripts from Task 2, `dashboard` from Task 5, check CLI from Task 6.
- Produces: job names `quality`, `tests`, `pr-rules`, `security`, which the ruleset in Task 9 requires.

- [ ] **Step 1: Write the workflow.** It runs on pull requests and on pushes to `main`.
  - `quality`: `npm ci`, `lint`, `format:check`, `typecheck`.
  - `tests`: `npm test`, then the `skipped` and `coverage` checks, on pull requests also `traceability`, then `npm run dashboard`, then upload `dashboard/` as a workflow artifact.
  - `pr-rules` (pull requests only): the `version`, `sidebar` and `branch` checks.
  - `security`: dependency review on pull requests, a secret scan, and CodeQL analysis for JavaScript and TypeScript.
- [ ] **Step 2: Verify red.** Open this story's PR without a milestone and with one `test.skip`. Expected: `pr-rules` fails naming `Milestone`, `tests` fails naming the skipped title.
- [ ] **Step 3: Verify green.** Set the milestone, remove the skip. Expected: all four jobs pass and the artifact contains `index.html`.
- [ ] **Step 4: Bump to `0.6.0`, changelog, merge.**

### Task 8: Release workflow

**Files:**
- Create: `tools/release/extract-changelog.ts`, `tools/release/extract-changelog.test.ts`
- Create: `.github/workflows/release.yml`

**Interfaces:**
- Produces: `extractChangelogSection(changelog: string, version: string): string`; throws when the section is missing.

- [ ] **Step 1: Write the failing tests** with `acTest`.
  - `#S8-AC1`: for a changelog with sections `## [0.2.0] - 2026-12-10` and `## [0.1.0] - 2026-12-09`, `extractChangelogSection(text, "0.2.0")` returns the body of the first section only, without the heading.
  - `#S8-AC2`: an unknown version throws an error naming that version.
- [ ] **Step 2: Run the tests and confirm they fail. Implement. Run `npm run check`.**
- [ ] **Step 3: Write the workflow.** On every push to `main`: read the version from `package.json`; when tag `v<version>` does not exist, create it and create the GitHub release with the extracted section as notes; then run the tests, build the dashboard and deploy `dashboard/` to GitHub Pages.
- [ ] **Step 4: Verify.** Bump to `0.7.0`, changelog, merge. Expected: tag `v0.7.0`, a release whose notes equal the changelog section, and the dashboard reachable at the repository's Pages URL showing version `0.7.0`.

### Task 9: Setup script

**Files:**
- Create: `scripts/setup-repo.sh`, `scripts/setup-repo.test.ts`

**Interfaces:**
- Produces: `scripts/setup-repo.sh --repo <owner/name> --project-title <title> --milestone <title> --areas <a,b,c> [--dry-run]`. With `--dry-run` it prints each command prefixed with `DRY-RUN:` and changes nothing.

- [ ] **Step 1: Write the failing tests** with `acTest`; each runs the script with `--dry-run` and inspects the output.
  - `#S9-AC1`: the output creates the labels `epic`, `feature`, `story`, `bug` and one label per area.
  - `#S9-AC2`: the output creates the milestone and the project with the given titles.
  - `#S9-AC3`: the output creates a ruleset for `main` that requires a pull request, requires the checks `quality`, `tests`, `pr-rules`, `security`, and requires the branch to be up to date.
  - `#S9-AC4`: the output enables GitHub Pages with GitHub Actions as the source.
  - `#S9-AC5`: with `PROJECT_READ_TOKEN` set in the environment the output sets the repository secret of the same name; without it the output prints a warning that the sidebar check will fail.
  - `#S9-AC6`: a missing `--repo` exits 2 with a usage line.
- [ ] **Step 2: Run the tests and confirm they fail. Implement the script.** Every step is idempotent: an existing label, milestone or ruleset is left alone.
- [ ] **Step 3: Run it for real against the template repository** to add the ruleset, Pages and the secret that Task 1 did not create. If the Status options of the board cannot be set from the command line, document that single manual step in the README.
- [ ] **Step 4: Run `npm run check`, bump to `0.8.0`, changelog, PR, merge.** Expected: the merge is blocked until all four checks pass.

### Task 10: Sample feature, README and smoke test

**Files:**
- Create: `src/sample/slug.ts`, `src/sample/slug.test.ts`, `src/sample/slug.integration.test.ts`
- Modify: `README.md`, `CHANGELOG.md`

**Interfaces:**
- Produces: `toSlug(title: string): string` and `branchName(issue: number, title: string): string`.

- [ ] **Step 1: Write the failing tests** with `acTest`.
  - `#S10-AC1`: `toSlug("Hero with greeting")` returns `"hero-with-greeting"`.
  - `#S10-AC2`: `toSlug("  Crème brûlée!  ")` returns `"creme-brulee"`.
  - `#S10-AC3` (integration): `branchName(39, "Hero with greeting")` returns `"39-hero-with-greeting"`.
- [ ] **Step 2: Run the tests and confirm they fail. Implement.**
- [ ] **Step 3: Write the README**: what the template enforces, how to create a project from it, how to run the setup script, how to write a test with `acTest`, where the dashboard is, what differs in a private repository on GitHub Free (no merge block, dashboard only as workflow artifact), and how to replace `src/sample/`.
- [ ] **Step 4: Bump to `1.0.0`, changelog, PR, merge.** Close the features and the epic with a closing comment that compares goal and result.
- [ ] **Step 5: Smoke test.** With Johannes's confirmation, create a public repository from the template, run the setup script on it, and open one PR that violates the DoD. Expected: the labels, ruleset and Pages exist, and the PR is blocked. Record in the README whether creating from a template copied only files. Johannes deletes the smoke repository himself.
