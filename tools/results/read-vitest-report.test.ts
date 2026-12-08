import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { acTest } from "../testing/ac-test";
import { readVitestReport, summarize } from "./read-vitest-report";
import { MissingMetadataError } from "./types";

const fixture = (name: string): string =>
  fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url));

acTest(
  "#7-AC3",
  {
    given: "a Vitest JSON report with a passed, a failed and a skipped test",
    when: "it is read",
    then: "three records are returned with the fitting actual result",
  },
  () => {
    const records = readVitestReport(fixture("vitest-report.json"), "/repo");
    expect(records.map((r) => r.status)).toEqual(["passed", "failed", "skipped"]);
    expect(records[0]).toMatchObject({
      id: "#39-AC1",
      issue: 39,
      given: "two numbers",
      when: "they are added",
      then: "the sum is returned",
      actual: "as expected",
      file: "tests/sample.test.ts",
    });
    expect(records[1]?.actual).toContain("expected 1 to be 2");
    expect(records[2]?.actual).toBe("skipped");
    expect(records[0]?.durationMs).toBeGreaterThan(0);
    expect(records[2]?.durationMs).toBe(0);
  },
);

acTest(
  "#7-AC4",
  {
    given: "a report containing a title outside the grammar",
    when: "it is read",
    then: "a MissingMetadataError lists that title",
  },
  () => {
    let error: unknown;
    try {
      readVitestReport(fixture("vitest-report-untitled.json"), "/repo");
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(MissingMetadataError);
    expect((error as MissingMetadataError).titles).toEqual(["adds numbers"]);
  },
);

acTest(
  "#7-AC5",
  {
    given: "three records and a coverage summary",
    when: "they are summarized",
    then: "totals, a pass rate of 33.3 and the line coverage are returned",
  },
  () => {
    const records = readVitestReport(fixture("vitest-report.json"), "/repo");
    const summary = summarize(records, fixture("coverage-summary.json"));
    expect(summary).toMatchObject({
      total: 3,
      passed: 1,
      failed: 1,
      skipped: 1,
      passRate: 33.3,
      coveragePct: 88.88,
    });
    expect(summary.durationMs).toBeCloseTo(4.89, 1);
  },
);

acTest(
  "#7-AC6",
  {
    given: "no records",
    when: "they are summarized",
    then: "the total is 0 and the pass rate is 0",
  },
  () => {
    const summary = summarize([], fixture("coverage-summary.json"));
    expect(summary.total).toBe(0);
    expect(summary.passRate).toBe(0);
    expect(summary.durationMs).toBe(0);
  },
);
