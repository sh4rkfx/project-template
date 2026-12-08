import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { parseAcTitle } from "./parse-title";
import { MissingMetadataError, type RunSummary, type TestRecord } from "./types";

interface VitestAssertion {
  title: string;
  status: string;
  duration?: number;
  failureMessages?: string[];
}

interface VitestReport {
  testResults: { name: string; assertionResults: VitestAssertion[] }[];
}

interface CoverageSummary {
  total: { lines: { pct: number } };
}

const round = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

function toStatus(status: string): TestRecord["status"] {
  if (status === "passed" || status === "failed") {
    return status;
  }
  return "skipped";
}

function toActual(status: TestRecord["status"], failureMessages: string[]): string {
  if (status === "passed") {
    return "as expected";
  }
  if (status === "skipped") {
    return "skipped";
  }
  const withoutStack = failureMessages
    .map((message) =>
      message
        .split("\n")
        .filter((line) => !/^\s+at /.test(line))
        .join("\n")
        .trim(),
    )
    .join("\n");
  return withoutStack || "failed without a message";
}

/**
 * Reads a Vitest JSON report and returns one record per test.
 * Throws `MissingMetadataError` when a title is outside the title grammar.
 */
export function readVitestReport(reportPath: string, repoRoot: string): TestRecord[] {
  const report = JSON.parse(readFileSync(reportPath, "utf8")) as VitestReport;
  const records: TestRecord[] = [];
  const untitled: string[] = [];

  for (const file of report.testResults) {
    for (const assertion of file.assertionResults) {
      const parsed = parseAcTitle(assertion.title);
      if (!parsed) {
        untitled.push(assertion.title);
        continue;
      }
      const status = toStatus(assertion.status);
      records.push({
        ...parsed,
        title: assertion.title,
        status,
        actual: toActual(status, assertion.failureMessages ?? []),
        durationMs: assertion.duration ?? 0,
        file: relative(repoRoot, file.name),
      });
    }
  }

  if (untitled.length > 0) {
    throw new MissingMetadataError(untitled);
  }
  return records;
}

/** Totals of a run, with the line coverage taken from an Istanbul `json-summary` file. */
export function summarize(records: TestRecord[], coverageSummaryPath: string): RunSummary {
  const coverage = JSON.parse(readFileSync(coverageSummaryPath, "utf8")) as CoverageSummary;
  const count = (status: TestRecord["status"]): number =>
    records.filter((record) => record.status === status).length;
  const total = records.length;
  const passed = count("passed");

  return {
    total,
    passed,
    failed: count("failed"),
    skipped: count("skipped"),
    passRate: total === 0 ? 0 : round((passed / total) * 100, 1),
    coveragePct: round(coverage.total.lines.pct, 2),
    durationMs: records.reduce((sum, record) => sum + record.durationMs, 0),
  };
}
