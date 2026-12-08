import { execFileSync } from "node:child_process";
import { fetchIssueBody, fetchProjectCount, fetchPullRequest, pullRequestNumber } from "./github";
import { runCheck, UnknownCheckError } from "./run";

function mainVersion(): string {
  try {
    const mainPackage = execFileSync("git", ["show", "origin/main:package.json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return (JSON.parse(mainPackage) as { version: string }).version;
  } catch {
    return "0.0.0";
  }
}

const [name = "", ...args] = process.argv.slice(2);

try {
  const findings = runCheck(name, {
    cwd: process.cwd(),
    args,
    prNumber: pullRequestNumber,
    fetchPullRequest,
    fetchIssueBody,
    fetchProjectCount,
    mainVersion,
    log: console.log,
  });
  for (const finding of findings) {
    console.error(`::error::${finding}`);
  }
  if (findings.length > 0) {
    process.exit(1);
  }
  console.log(`Check "${name}" passed.`);
} catch (error) {
  if (error instanceof UnknownCheckError) {
    console.error(error.message);
    process.exit(2);
  }
  throw error;
}
