import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { readVitestReport } from "../results/read-vitest-report";
import { acTest } from "../testing/ac-test";
import { checkCoverage } from "./coverage";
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

const records = readVitestReport(
  fileURLToPath(new URL("../results/__fixtures__/vitest-report.json", import.meta.url)),
  "/repo",
);

acTest(
  "#9-AC1",
  {
    given: "records containing a skipped test",
    when: "skipped tests are searched",
    then: "the skipped title is returned",
  },
  () => {
    expect(findSkipped(records)).toEqual([
      "#39-AC3 | Given a full cart | When it is cleared | Then the cart is empty",
    ]);
  },
);

acTest(
  "#9-AC2",
  {
    given: "a coverage below the baseline",
    when: "coverage is checked",
    then: "a message with both numbers is returned, and nothing when they are equal",
  },
  () => {
    const message = checkCoverage(87.49, 87.5);
    expect(message).toContain("87.49");
    expect(message).toContain("87.5");
    expect(checkCoverage(87.5, 87.5)).toBeNull();
    expect(checkCoverage(90, 87.5)).toBeNull();
  },
);

acTest(
  "#9-AC3",
  {
    given: "an issue body with acceptance-criterion IDs",
    when: "IDs are extracted for that issue",
    then: "only the IDs of that issue are returned",
  },
  () => {
    const body = "- [ ] `#39-AC1` Given …\n- [x] `#39-AC2` Given …\nSee also #40-AC1 and #39-AC1.";
    expect(extractAcIds(body, 39)).toEqual(["#39-AC1", "#39-AC2"]);
  },
);

acTest(
  "#9-AC4",
  {
    given: "acceptance-criterion IDs and test records",
    when: "coverage of criteria is checked",
    then: "the IDs without a test are returned",
  },
  () => {
    expect(findUncovered(["#39-AC1", "#39-AC2", "#39-AC3", "#39-AC4"], records)).toEqual([
      "#39-AC3",
      "#39-AC4",
    ]);
  },
);

acTest(
  "#9-AC5",
  {
    given: "a pull request closing no story or two stories",
    when: "linked stories are checked",
    then: "a clear message is returned, and nothing for exactly one story",
  },
  () => {
    expect(parseClosingIssues("Closes #39\n\nFixes #40, see #41. resolved #39")).toEqual([39, 40]);
    expect(checkLinkedStories([])).toBe("This pull request closes no story.");
    expect(checkLinkedStories([39, 40])).toContain("#39, #40");
    expect(checkLinkedStories([39])).toBeNull();
  },
);

acTest(
  "#9-AC6",
  {
    given: "a version not higher than main or without a changelog section referencing an issue",
    when: "the version is checked",
    then: "each problem is reported",
  },
  () => {
    const changelog =
      "# Changelog\n\n## [0.3.0] - 2026-12-08\n\n- Added things (#7).\n\n## [0.2.0] - 2026-12-08\n\n- Added more.\n";
    expect(checkVersion({ prVersion: "0.3.0", mainVersion: "0.2.0", changelog })).toEqual([]);
    expect(checkVersion({ prVersion: "0.10.0", mainVersion: "0.9.0", changelog })).toEqual([
      'CHANGELOG.md has no section "## [0.10.0]".',
    ]);
    expect(checkVersion({ prVersion: "0.3.0", mainVersion: "0.3.0", changelog })).toEqual([
      "Version 0.3.0 is not higher than 0.3.0 on main.",
    ]);
    expect(checkVersion({ prVersion: "0.2.0", mainVersion: "0.1.0", changelog })).toEqual([
      "The CHANGELOG.md section for 0.2.0 does not reference an issue.",
    ]);
  },
);

acTest(
  "#9-AC7",
  {
    given: "a pull request without assignee and milestone",
    when: "the sidebar is checked",
    then: "Assignees and Milestone are returned",
  },
  () => {
    expect(
      checkSidebar({ assignees: 0, labels: 1, milestone: null, projects: 1, closingIssues: [39] }),
    ).toEqual(["Assignees", "Milestone"]);
    expect(
      checkSidebar({ assignees: 1, labels: 0, milestone: "MVP", projects: 0, closingIssues: [] }),
    ).toEqual(["Labels", "Projects", "Development"]);
  },
);

acTest(
  "#9-AC8",
  {
    given: "a branch name without the story number as prefix",
    when: "the branch name is checked",
    then: "a message naming the expected prefix is returned",
  },
  () => {
    expect(checkBranchName("39-hero-with-greeting", [39])).toBeNull();
    expect(checkBranchName("feature/hero", [39])).toContain('"39-"');
    expect(checkBranchName("390-hero", [39])).toContain('"39-"');
  },
);
