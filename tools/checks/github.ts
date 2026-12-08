import { execFileSync } from "node:child_process";

/** A pull request as far as the checks need it. */
export interface PullRequest {
  body: string;
  branch: string;
  assignees: number;
  labels: number;
  milestone: string | null;
}

function gh(args: string[], env: NodeJS.ProcessEnv = process.env): string {
  return execFileSync("gh", args, { encoding: "utf8", env });
}

function repository(): string {
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo) {
    throw new Error("GITHUB_REPOSITORY is not set. Expected <owner>/<name>.");
  }
  return repo;
}

/** Number of the pull request under check, from the PR_NUMBER environment variable. */
export function pullRequestNumber(): number {
  const number = Number(process.env.PR_NUMBER);
  if (!Number.isInteger(number) || number <= 0) {
    throw new Error("PR_NUMBER is not set. This check runs on pull requests only.");
  }
  return number;
}

export function fetchPullRequest(number: number): PullRequest {
  const raw = JSON.parse(gh(["api", `repos/${repository()}/pulls/${number}`])) as {
    body: string | null;
    head: { ref: string };
    assignees: unknown[];
    labels: unknown[];
    milestone: { title: string } | null;
  };
  return {
    body: raw.body ?? "",
    branch: raw.head.ref,
    assignees: raw.assignees.length,
    labels: raw.labels.length,
    milestone: raw.milestone?.title ?? null,
  };
}

export function fetchIssueBody(number: number): string {
  const raw = JSON.parse(gh(["api", `repos/${repository()}/issues/${number}`])) as {
    body: string | null;
  };
  return raw.body ?? "";
}

/**
 * Number of projects the pull request is in. Reading it needs a token with
 * read access to projects in PROJECT_READ_TOKEN; returns null without one.
 */
export function fetchProjectCount(number: number): number | null {
  const token = process.env.PROJECT_READ_TOKEN;
  if (!token) {
    return null;
  }
  const [owner, name] = repository().split("/");
  const query =
    "query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){pullRequest(number:$number){projectItems(first:1){totalCount}}}}";
  const raw = JSON.parse(
    gh(
      [
        "api",
        "graphql",
        "-f",
        `query=${query}`,
        "-F",
        `owner=${owner}`,
        "-F",
        `name=${name}`,
        "-F",
        `number=${number}`,
      ],
      { ...process.env, GH_TOKEN: token },
    ),
  ) as { data: { repository: { pullRequest: { projectItems: { totalCount: number } } } } };
  return raw.data.repository.pullRequest.projectItems.totalCount;
}
