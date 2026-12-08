/** The sidebar fields of a pull request that the Definition of Done requires. */
export interface PrSidebar {
  assignees: number;
  labels: number;
  milestone: string | null;
  projects: number;
  /** Stories the pull request closes; shown under "Development". */
  closingIssues: number[];
}

/** Returns the names of the sidebar fields that are still empty. */
export function checkSidebar(pr: PrSidebar): string[] {
  const empty: string[] = [];
  if (pr.assignees === 0) empty.push("Assignees");
  if (pr.labels === 0) empty.push("Labels");
  if (pr.projects === 0) empty.push("Projects");
  if (!pr.milestone) empty.push("Milestone");
  if (pr.closingIssues.length === 0) empty.push("Development");
  return empty;
}
