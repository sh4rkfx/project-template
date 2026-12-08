import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readVitestReport } from "../results/read-vitest-report";
import { checkCoverage } from "./coverage";
import type { PullRequest } from "./github";
import { checkSidebar } from "./sidebar";
import { findSkipped } from "./skipped";
import {
  checkBranchName,
  checkLinkedStories,
  extractAcIds,
  findUncovered,
  parseClosingIssues,
} from "./traceability";
import { checkVersion } from "./version";

/** Everything a check reads from outside: the project directory, GitHub and git. */
export interface CheckDeps {
  /** Project directory with package.json, CHANGELOG.md, the reports and the baseline. */
  cwd: string;
  /** Extra command line arguments after the check name. */
  args: string[];
  prNumber: () => number;
  fetchPullRequest: (number: number) => PullRequest;
  fetchIssueBody: (number: number) => string;
  /** Number of projects the pull request is in, or null when it cannot be read. */
  fetchProjectCount: (number: number) => number | null;
  /** Version in package.json on origin/main, "0.0.0" when there is none. */
  mainVersion: () => string;
  log: (line: string) => void;
}

export const CHECK_NAMES = [
  "skipped",
  "coverage",
  "traceability",
  "version",
  "sidebar",
  "branch",
] as const;

export class UnknownCheckError extends Error {
  constructor(name: string) {
    super(`Unknown check "${name}". Usage: tsx tools/checks/cli.ts <${CHECK_NAMES.join("|")}>`);
    this.name = "UnknownCheckError";
  }
}

const compact = (findings: (string | null)[]): string[] =>
  findings.filter((finding): finding is string => finding !== null);

function readJson<T>(deps: CheckDeps, path: string): T {
  return JSON.parse(readFileSync(join(deps.cwd, path), "utf8")) as T;
}

function records(deps: CheckDeps) {
  return readVitestReport(join(deps.cwd, "test-results/vitest.json"), deps.cwd);
}

function skipped(deps: CheckDeps): string[] {
  return findSkipped(records(deps)).map((title) => `Skipped test: ${title}`);
}

function coverage(deps: CheckDeps): string[] {
  const current = readJson<{ total: { lines: { pct: number } } }>(
    deps,
    "coverage/coverage-summary.json",
  ).total.lines.pct;
  const baseline = readJson<{ lines: number }>(deps, "coverage-baseline.json").lines;
  if (deps.args.includes("--update") && current > baseline) {
    writeFileSync(
      join(deps.cwd, "coverage-baseline.json"),
      `${JSON.stringify({ lines: current }, null, 2)}\n`,
    );
    deps.log(`Coverage baseline raised from ${baseline}% to ${current}%.`);
    return [];
  }
  return compact([checkCoverage(current, baseline)]);
}

function traceability(deps: CheckDeps): string[] {
  const closing = parseClosingIssues(deps.fetchPullRequest(deps.prNumber()).body);
  const linked = checkLinkedStories(closing);
  if (linked) {
    return [linked];
  }
  const story = closing[0]!;
  const ids = extractAcIds(deps.fetchIssueBody(story), story);
  if (ids.length === 0) {
    return [`Story #${story} has no acceptance criteria with an ID such as #${story}-AC1.`];
  }
  return findUncovered(ids, records(deps)).map((id) => `No executed test covers ${id}.`);
}

function version(deps: CheckDeps): string[] {
  return checkVersion({
    prVersion: readJson<{ version: string }>(deps, "package.json").version,
    mainVersion: deps.mainVersion(),
    changelog: readFileSync(join(deps.cwd, "CHANGELOG.md"), "utf8"),
  });
}

function sidebar(deps: CheckDeps): string[] {
  const number = deps.prNumber();
  const pr = deps.fetchPullRequest(number);
  const projects = deps.fetchProjectCount(number);
  if (projects === null) {
    deps.log(
      "::warning::The Projects field was not checked. Add a repository secret PROJECT_READ_TOKEN with read access to projects to enable it.",
    );
  }
  return checkSidebar({
    assignees: pr.assignees,
    labels: pr.labels,
    milestone: pr.milestone,
    projects: projects ?? 1,
    closingIssues: parseClosingIssues(pr.body),
  }).map((field) => `The sidebar field "${field}" of the pull request is empty.`);
}

function branch(deps: CheckDeps): string[] {
  const pr = deps.fetchPullRequest(deps.prNumber());
  return compact([checkBranchName(pr.branch, parseClosingIssues(pr.body))]);
}

const CHECKS: Record<(typeof CHECK_NAMES)[number], (deps: CheckDeps) => string[]> = {
  skipped,
  coverage,
  traceability,
  version,
  sidebar,
  branch,
};

/** Runs one check and returns its findings. An empty list means the check passed. */
export function runCheck(name: string, deps: CheckDeps): string[] {
  const check = CHECKS[name as (typeof CHECK_NAMES)[number]];
  if (!check) {
    throw new UnknownCheckError(name);
  }
  return check(deps);
}
