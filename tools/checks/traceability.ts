import type { TestRecord } from "../results/types";

/** Returns the acceptance-criterion IDs of one issue, in order of first appearance. */
export function extractAcIds(issueBody: string, issue: number): string[] {
  const ids = [...issueBody.matchAll(/#(\d+)-AC\d+/g)]
    .filter((match) => Number(match[1]) === issue)
    .map((match) => match[0]);
  return [...new Set(ids)];
}

/** Returns the IDs that no executed test covers. A skipped test covers nothing. */
export function findUncovered(acIds: string[], records: TestRecord[]): string[] {
  const covered = new Set(
    records.filter((record) => record.status !== "skipped").map((record) => record.id),
  );
  return acIds.filter((id) => !covered.has(id));
}

/** Returns the issue numbers a pull request body closes through a closing keyword. */
export function parseClosingIssues(prBody: string): number[] {
  const matches = prBody.matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi);
  return [...new Set([...matches].map((match) => Number(match[1])))];
}

/** A pull request closes exactly one story. */
export function checkLinkedStories(closingIssues: number[]): string | null {
  if (closingIssues.length === 0) {
    return "This pull request closes no story.";
  }
  if (closingIssues.length > 1) {
    const list = closingIssues.map((issue) => `#${issue}`).join(", ");
    return `This pull request closes more than one story: ${list}. Open one pull request per story.`;
  }
  return null;
}

/** The branch name starts with the number of the story it closes. */
export function checkBranchName(branch: string, closingIssues: number[]): string | null {
  const [issue] = closingIssues;
  if (issue === undefined) {
    return null;
  }
  const prefix = `${issue}-`;
  if (branch.startsWith(prefix)) {
    return null;
  }
  return `Branch "${branch}" does not start with "${prefix}", the number of the story it closes.`;
}
