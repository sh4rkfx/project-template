import type { TestRecord } from "../results/types";

/** Returns the titles of skipped tests. A skipped test violates the Definition of Done. */
export function findSkipped(records: TestRecord[]): string[] {
  return records.filter((record) => record.status === "skipped").map((record) => record.title);
}
