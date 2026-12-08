import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { acTest } from "../testing/ac-test";
import { fetchIssueBody, fetchProjectCount, fetchPullRequest, type PullRequest } from "./github";
import { type CheckDeps, runCheck, UnknownCheckError } from "./run";

const fixtures = fileURLToPath(new URL("../results/__fixtures__/", import.meta.url));

/** A project directory with a report (1 passed, 1 failed, 1 skipped), coverage 88.88 and a baseline. */
function workdir(baseline: number): string {
  const dir = mkdtempSync(join(tmpdir(), "checks-"));
  mkdirSync(join(dir, "test-results"));
  mkdirSync(join(dir, "coverage"));
  const report = readFileSync(join(fixtures, "vitest-report.json"), "utf8").replaceAll(
    "/repo",
    dir,
  );
  writeFileSync(join(dir, "test-results/vitest.json"), report);
  copyFileSync(
    join(fixtures, "coverage-summary.json"),
    join(dir, "coverage/coverage-summary.json"),
  );
  writeFileSync(join(dir, "coverage-baseline.json"), JSON.stringify({ lines: baseline }));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ version: "0.3.0" }));
  writeFileSync(
    join(dir, "CHANGELOG.md"),
    "# Changelog\n\n## [0.3.0] - 2026-12-08\n\n- Added (#39).\n",
  );
  return dir;
}

const pullRequest = (overrides: Partial<PullRequest> = {}): PullRequest => ({
  body: "Closes #39",
  branch: "39-cart",
  assignees: 1,
  labels: 1,
  milestone: "MVP",
  ...overrides,
});

function deps(overrides: Partial<CheckDeps> = {}): CheckDeps & { logged: string[] } {
  const logged: string[] = [];
  return {
    cwd: workdir(80),
    args: [],
    prNumber: () => 7,
    fetchPullRequest: () => pullRequest(),
    fetchIssueBody: () => "- [ ] `#39-AC1`\n- [ ] `#39-AC2`\n- [ ] `#39-AC3`",
    fetchProjectCount: () => 1,
    mainVersion: () => "0.2.0",
    log: (line) => logged.push(line),
    logged,
    ...overrides,
  };
}

acTest(
  "#9-AC9",
  {
    given:
      "a pull request that closes a story with three criteria, one of them only covered by a skipped test",
    when: "the traceability check runs",
    then: "it reports the criterion without an executed test",
  },
  () => {
    expect(runCheck("traceability", deps())).toEqual(["No executed test covers #39-AC3."]);
    expect(
      runCheck("traceability", deps({ fetchPullRequest: () => pullRequest({ body: "" }) })),
    ).toEqual(["This pull request closes no story."]);
  },
);

acTest(
  "#9-AC10",
  {
    given: "a coverage of 88.88 and a baseline",
    when: "the coverage check runs with and without --update",
    then: "it raises a lower baseline only with --update and reports a higher baseline as a finding",
  },
  () => {
    const lower = deps({ cwd: workdir(80), args: ["--update"] });
    expect(runCheck("coverage", lower)).toEqual([]);
    expect(JSON.parse(readFileSync(join(lower.cwd, "coverage-baseline.json"), "utf8"))).toEqual({
      lines: 88.88,
    });

    const higher = deps({ cwd: workdir(95), args: ["--update"] });
    expect(runCheck("coverage", higher)).toHaveLength(1);
    expect(JSON.parse(readFileSync(join(higher.cwd, "coverage-baseline.json"), "utf8"))).toEqual({
      lines: 95,
    });
  },
);

acTest(
  "#9-AC11",
  {
    given: "a pull request whose project count cannot be read",
    when: "the sidebar check runs",
    then: "it logs a warning naming PROJECT_READ_TOKEN and does not report Projects",
  },
  () => {
    const unknown = deps({ fetchProjectCount: () => null });
    expect(runCheck("sidebar", unknown)).toEqual([]);
    expect(unknown.logged.join("\n")).toContain("PROJECT_READ_TOKEN");

    expect(runCheck("sidebar", deps({ fetchProjectCount: () => 0 }))).toEqual([
      'The sidebar field "Projects" of the pull request is empty.',
    ]);
  },
);

acTest(
  "#9-AC12",
  {
    given: "an unknown check name",
    when: "the runner is called",
    then: "it throws an error that lists the six check names",
  },
  () => {
    expect(() => runCheck("nope", deps())).toThrow(UnknownCheckError);
    expect(() => runCheck("nope", deps())).toThrow(
      /skipped\|coverage\|traceability\|version\|sidebar\|branch/,
    );
  },
);

/** Runs `fn` with a fake `gh` on the PATH that prints `payload` and records its arguments. */
function withFakeGh(payload: unknown, fn: (args: () => string) => void): void {
  const bin = mkdtempSync(join(tmpdir(), "gh-"));
  writeFileSync(
    join(bin, "gh"),
    `#!/bin/sh\necho "$@" > "${bin}/args"\ncat <<'JSON'\n${JSON.stringify(payload)}\nJSON\n`,
  );
  chmodSync(join(bin, "gh"), 0o755);
  const saved = { ...process.env };
  process.env.PATH = `${bin}${delimiter}${process.env.PATH}`;
  process.env.GITHUB_REPOSITORY = "acme/shop";
  delete process.env.PROJECT_READ_TOKEN;
  try {
    fn(() => readFileSync(join(bin, "args"), "utf8").trim());
  } finally {
    process.env = saved;
  }
}

acTest(
  "#9-AC13",
  {
    given: "a gh command that answers with a pull request",
    when: "the pull request is fetched",
    then: "body, branch, assignee count, label count and milestone are returned",
  },
  () => {
    const payload = {
      body: "Closes #39",
      head: { ref: "39-cart" },
      assignees: [{}],
      labels: [{}, {}],
      milestone: { title: "MVP" },
    };
    withFakeGh(payload, (args) => {
      expect(fetchPullRequest(7)).toEqual({
        body: "Closes #39",
        branch: "39-cart",
        assignees: 1,
        labels: 2,
        milestone: "MVP",
      });
      expect(args()).toBe("api repos/acme/shop/pulls/7");
    });
  },
);

acTest(
  "#9-AC17",
  {
    given: "a gh command that answers with an issue",
    when: "the issue body is fetched",
    then: "the body text is returned",
  },
  () => {
    withFakeGh({ body: "- [ ] `#39-AC1`" }, (args) => {
      expect(fetchIssueBody(39)).toBe("- [ ] `#39-AC1`");
      expect(args()).toBe("api repos/acme/shop/issues/39");
    });
  },
);

acTest(
  "#9-AC18",
  {
    given: "a pull request in two projects",
    when: "the project count is fetched with and without PROJECT_READ_TOKEN",
    then: "the count is returned with the token and null without it",
  },
  () => {
    const payload = {
      data: { repository: { pullRequest: { projectItems: { totalCount: 2 } } } },
    };
    withFakeGh(payload, (args) => {
      expect(fetchProjectCount(7)).toBeNull();
      process.env.PROJECT_READ_TOKEN = "placeholder";
      expect(fetchProjectCount(7)).toBe(2);
      expect(args()).toContain("api graphql");
      expect(args()).toContain("number=7");
    });
  },
);

acTest(
  "#9-AC14",
  {
    given: "a report with a skipped test",
    when: "the skipped check runs",
    then: "it reports the skipped title",
  },
  () => {
    expect(runCheck("skipped", deps())).toEqual([
      "Skipped test: #39-AC3 | Given a full cart | When it is cleared | Then the cart is empty",
    ]);
  },
);

acTest(
  "#9-AC15",
  {
    given: "a package version equal to the version on main",
    when: "the version check runs",
    then: "it reports that the version is not higher",
  },
  () => {
    expect(runCheck("version", deps())).toEqual([]);
    expect(runCheck("version", deps({ mainVersion: () => "0.3.0" }))).toEqual([
      "Version 0.3.0 is not higher than 0.3.0 on main.",
    ]);
  },
);

acTest(
  "#9-AC16",
  {
    given: "a pull request whose branch does not start with the story number",
    when: "the branch check runs",
    then: "it reports the expected prefix",
  },
  () => {
    expect(runCheck("branch", deps())).toEqual([]);
    const finding = runCheck(
      "branch",
      deps({ fetchPullRequest: () => pullRequest({ branch: "cart" }) }),
    );
    expect(finding).toHaveLength(1);
    expect(finding[0]).toContain('"39-"');
  },
);
