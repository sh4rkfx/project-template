import { expect, vi } from "vitest";
import { acTest } from "../testing/ac-test";
import { extractChangelogSection } from "./extract-changelog";

const changelog = [
  "# Changelog",
  "",
  "## [0.2.0] - 2026-12-10",
  "",
  "### Added",
  "",
  "- Second thing (#2).",
  "",
  "## [0.1.0] - 2026-12-09",
  "",
  "- First thing (#1).",
  "",
].join("\n");

acTest(
  "#11-AC1",
  {
    given: "a changelog with two version sections",
    when: "one version is extracted",
    then: "only the body of that section is returned",
  },
  () => {
    expect(extractChangelogSection(changelog, "0.2.0")).toBe("### Added\n\n- Second thing (#2).");
    expect(extractChangelogSection(changelog, "0.1.0")).toBe("- First thing (#1).");
  },
);

acTest(
  "#11-AC2",
  {
    given: "a changelog without the requested version",
    when: "that version is extracted",
    then: "an error names the version",
  },
  () => {
    expect(() => extractChangelogSection(changelog, "9.9.9")).toThrow(/9\.9\.9/);
  },
);

acTest(
  "#11-AC4",
  {
    given: "a version argument",
    when: "the release CLI runs in the repository root",
    then: "it prints the changelog section of that version",
  },
  async () => {
    const written: string[] = [];
    const write = vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
      written.push(String(chunk));
      return true;
    });
    const argv = process.argv;
    process.argv = ["node", "cli.ts", "0.1.0"];
    try {
      await import("./cli");
    } finally {
      process.argv = argv;
      write.mockRestore();
    }
    expect(written.join("")).toContain("`acTest` helper");
    expect(written.join("")).not.toContain("## [");
  },
);
