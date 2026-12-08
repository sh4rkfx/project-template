/** One executed test, normalized from a test runner's report. */
export interface TestRecord {
  /** Acceptance-criterion ID, for example "#39-AC2". */
  id: string;
  /** Issue number the criterion belongs to. */
  issue: number;
  /** Full test title as reported by the runner. */
  title: string;
  given: string;
  when: string;
  then: string;
  status: "passed" | "failed" | "skipped";
  /** "as expected", the failure message, or "skipped". */
  actual: string;
  durationMs: number;
  /** Path of the test file, relative to the repository root. */
  file: string;
}

/** Totals of one test run. */
export interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  /** Percent of passed tests with one decimal; 0 when there are no tests. */
  passRate: number;
  /** Total line coverage in percent with two decimals. */
  coveragePct: number;
  durationMs: number;
}

/** Thrown when a report contains tests whose title is outside the title grammar. */
export class MissingMetadataError extends Error {
  readonly titles: string[];

  constructor(titles: string[]) {
    super(
      `These tests do not follow the title grammar "#<issue>-AC<n> | Given … | When … | Then …":\n` +
        titles.map((title) => `  - ${title}`).join("\n"),
    );
    this.name = "MissingMetadataError";
    this.titles = titles;
  }
}
