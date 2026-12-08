import type { TestRecord } from "./types";

const TITLE_PATTERN = /^(#(\d+)-AC\d+) \| Given (.+) \| When (.+) \| Then (.+)$/;

/**
 * Parses a test title in the grammar
 * `#<issue>-AC<n> | Given <given> | When <when> | Then <then>`.
 * Returns `null` when the title is outside the grammar.
 */
export function parseAcTitle(
  title: string,
): Pick<TestRecord, "id" | "issue" | "given" | "when" | "then"> | null {
  const match = TITLE_PATTERN.exec(title);
  if (!match) {
    return null;
  }
  const [, id, issue, given, when, then] = match as unknown as [
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  return { id, issue: Number(issue), given, when, then };
}
