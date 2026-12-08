import { readFileSync } from "node:fs";
import { expect } from "vitest";
import { acTest } from "../tools/testing/ac-test";

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

acTest(
  "#6-AC1",
  {
    given: "the repository",
    when: "docs/definition-of-ready.md is read",
    then: "it contains the seven Definition of Ready headings",
  },
  () => {
    const text = read("docs/definition-of-ready.md");
    for (const heading of [
      "Issue exists",
      "Story sentence",
      "Acceptance criteria",
      "Verifiability",
      "Hierarchy",
      "Sidebar",
      "Boundaries",
    ]) {
      expect(text).toMatch(new RegExp(`^#{2,3} \\d+\\. ${heading}$`, "m"));
    }
  },
);

acTest(
  "#6-AC2",
  {
    given: "the repository",
    when: "docs/definition-of-done.md is read",
    then: "it contains the fourteen Definition of Done headings",
  },
  () => {
    const text = read("docs/definition-of-done.md");
    for (const heading of [
      "Tests",
      "CI",
      "Security",
      "Traceability",
      "Scope",
      "Language",
      "Documentation and version",
      "Non-functional",
      "After the merge",
      "Final report",
      "When a step fails",
      "Feature",
      "Epic",
      "Release",
    ]) {
      expect(text).toMatch(new RegExp(`^#{2,3} ${heading}$`, "m"));
    }
  },
);

acTest(
  "#6-AC3",
  {
    given: "the pull request template",
    when: "it is read",
    then: "it contains one table row for each OWASP ID from A01:2025 to A10:2025",
  },
  () => {
    const text = read(".github/pull_request_template.md");
    for (let n = 1; n <= 10; n += 1) {
      const id = `A${String(n).padStart(2, "0")}:2025`;
      expect(text).toMatch(new RegExp(`^\\| ${id} `, "m"));
    }
  },
);

acTest(
  "#6-AC4",
  {
    given: "the story issue form",
    when: "it is read",
    then: "it contains the story sentence and a required field for acceptance criteria",
  },
  () => {
    const text = read(".github/ISSUE_TEMPLATE/story.yml");
    expect(text).toContain("As a <role>, I want <goal>, so that <benefit>");
    expect(text).toMatch(/id: acceptance-criteria[\s\S]*?validations:\s*\n\s*required: true/);
  },
);

acTest(
  "#6-AC5",
  {
    given: "CLAUDE.md",
    when: "it is read",
    then: "it links to both rule texts and states the three-retry limit",
  },
  () => {
    const text = read("CLAUDE.md");
    expect(text).toContain("docs/definition-of-ready.md");
    expect(text).toContain("docs/definition-of-done.md");
    expect(text).toMatch(/at most three times/);
    expect(text.split("\n").length).toBeLessThanOrEqual(60);
  },
);
