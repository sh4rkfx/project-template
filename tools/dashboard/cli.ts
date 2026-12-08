import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { readVitestReport, summarize } from "../results/read-vitest-report";
import { MissingMetadataError } from "../results/types";
import { renderDashboard } from "./render";

function packageVersion(): string {
  const pkg = JSON.parse(readFileSync(resolve("package.json"), "utf8")) as { version?: string };
  return pkg.version ?? "0.0.0";
}

function defaultRepoUrl(): string {
  const server = process.env.GITHUB_SERVER_URL ?? "https://github.com";
  const repository = process.env.GITHUB_REPOSITORY ?? "";
  return `${server}/${repository}`;
}

const { values } = parseArgs({
  options: {
    report: { type: "string", default: "test-results/vitest.json" },
    coverage: { type: "string", default: "coverage/coverage-summary.json" },
    out: { type: "string", default: "dashboard/index.html" },
    "repo-root": { type: "string", default: process.cwd() },
    "repo-url": { type: "string", default: defaultRepoUrl() },
    sha: { type: "string", default: process.env.GITHUB_SHA ?? "main" },
    version: { type: "string" },
  },
});

try {
  const records = readVitestReport(values.report, values["repo-root"]);
  const summary = summarize(records, values.coverage);
  const html = renderDashboard(records, summary, {
    repoUrl: values["repo-url"],
    sha: values.sha,
    version: values.version ?? packageVersion(),
  });
  mkdirSync(dirname(resolve(values.out)), { recursive: true });
  writeFileSync(values.out, html);
  console.log(`Dashboard with ${summary.total} tests written to ${values.out}`);
} catch (error) {
  if (error instanceof MissingMetadataError) {
    console.error(error.message);
    process.exit(1);
  }
  throw error;
}
