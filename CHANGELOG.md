# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-08

### Added

- Sample feature under `src/sample/` with a unit test and an integration test, so the template proves its rules on itself (#13).
- README: what the template enforces, how to create a project from it, the setup script, writing a test with `acTest`, the dashboard, and private repositories (#13).

## [0.8.0] - 2026-12-08

### Added

- `scripts/setup-repo.sh`: creates labels, milestone and project board, the merge rules for the default branch, dependency alerts, GitHub Pages and the optional `PROJECT_READ_TOKEN` secret; `--dry-run` prints the commands instead (#12).

## [0.7.0] - 2026-12-08

### Added

- Release workflow: every push to `main` tags the version, publishes a GitHub release with that version's changelog section and deploys the test dashboard to GitHub Pages (#11).
- `extractChangelogSection`, also used by the version check (#11).

## [0.6.0] - 2026-12-08

### Added

- CI workflow with the jobs `quality`, `tests`, `pr-rules` and `security`; the test dashboard is uploaded as a workflow artifact on every run (#10).

## [0.5.1] - 2026-12-08

### Fixed

- The dashboard generator sources under `tools/dashboard/` are now part of the repository; the ignore rule `dashboard/` had matched them as well as the generated folder (#20).

## [0.5.0] - 2026-12-08

### Added

- Rule checks as functions and as `tsx tools/checks/cli.ts <check>`: skipped tests, coverage baseline, traceability of acceptance criteria, version and changelog, pull request sidebar, branch name (#9).
- `coverage-baseline.json` with the line coverage a pull request must not fall below (#9).

## [0.4.0] - 2026-12-08

### Added

- Dashboard generator: `npm run dashboard` writes a self-contained `dashboard/index.html` with one row per test and the run totals (#8).

## [0.3.0] - 2026-12-08

### Added

- Test results model: `parseAcTitle`, `readVitestReport` and `summarize` turn a Vitest JSON report and a coverage summary into test records and run totals (#7).

## [0.2.0] - 2026-12-08

### Added

- Definition of Ready, Definition of Done and GitHub conventions as rule texts under `docs/` (#6).
- Issue forms for epic, feature, story and bug, and a pull request template with the Definition of Done table and the OWASP Top 10:2025 review (#6).
- `CLAUDE.md` with the short form of the rules (#6).

## [0.1.0] - 2026-12-08

### Added

- Toolchain with ESLint, Prettier, TypeScript and Vitest, run together by `npm run check` (#5).
- `acTest` helper that puts the acceptance-criterion ID and the Given/When/Then text into the test title (#5).
