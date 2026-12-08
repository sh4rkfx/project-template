import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { acTest } from "../tools/testing/ac-test";

const script = fileURLToPath(new URL("./setup-repo.sh", import.meta.url));

function dryRun(args: string[], env: Record<string, string> = {}) {
  const base = { ...process.env };
  delete base.PROJECT_READ_TOKEN;
  return spawnSync("bash", [script, ...args], { encoding: "utf8", env: { ...base, ...env } });
}

const standard = [
  "--repo",
  "acme/shop",
  "--project-title",
  "Shop",
  "--milestone",
  "MVP",
  "--areas",
  "frontend,api",
  "--dry-run",
];

const commands = (output: string): string[] =>
  output
    .split("\n")
    .filter((line) => line.startsWith("DRY-RUN: "))
    .map((line) => line.slice("DRY-RUN: ".length));

acTest(
  "#12-AC1",
  {
    given: "--dry-run and a list of areas",
    when: "the script runs",
    then: "it prints commands that create the four level labels and one label per area",
  },
  () => {
    const out = commands(dryRun(standard).stdout);
    for (const label of ["epic", "feature", "story", "bug", "frontend", "api"]) {
      expect(out.some((line) => line.startsWith(`gh label create ${label} --repo acme/shop`))).toBe(
        true,
      );
    }
  },
);

acTest(
  "#12-AC2",
  {
    given: "--dry-run with a milestone and a project title",
    when: "the script runs",
    then: "it prints commands that create the milestone and the project",
  },
  () => {
    const out = commands(dryRun(standard).stdout);
    expect(out).toContain("gh api repos/acme/shop/milestones -f title=MVP");
    expect(out).toContain("gh project create --owner acme --title Shop");
  },
);

acTest(
  "#12-AC3",
  {
    given: "--dry-run",
    when: "the script runs",
    then: "it prints a ruleset for main that requires a pull request, the four CI checks and an up-to-date branch",
  },
  () => {
    const result = dryRun(standard);
    expect(commands(result.stdout)).toContain("gh api -X POST repos/acme/shop/rulesets --input -");
    const json = result.stdout.slice(
      result.stdout.indexOf("{"),
      result.stdout.lastIndexOf("}") + 1,
    );
    const ruleset = JSON.parse(json) as {
      enforcement: string;
      conditions: { ref_name: { include: string[] } };
      rules: { type: string; parameters?: Record<string, unknown> }[];
    };
    expect(ruleset.enforcement).toBe("active");
    expect(ruleset.conditions.ref_name.include).toEqual(["~DEFAULT_BRANCH"]);
    expect(ruleset.rules.map((rule) => rule.type)).toEqual(
      expect.arrayContaining(["pull_request", "required_status_checks"]),
    );
    const checks = ruleset.rules.find((rule) => rule.type === "required_status_checks")?.parameters;
    expect(checks?.strict_required_status_checks_policy).toBe(true);
    expect(checks?.required_status_checks).toEqual([
      { context: "quality" },
      { context: "tests" },
      { context: "pr-rules" },
      { context: "security" },
    ]);
  },
);

acTest(
  "#12-AC4",
  {
    given: "--dry-run",
    when: "the script runs",
    then: "it prints a command that enables GitHub Pages with GitHub Actions as the source",
  },
  () => {
    expect(commands(dryRun(standard).stdout)).toContain(
      "gh api -X POST repos/acme/shop/pages -f build_type=workflow",
    );
  },
);

acTest(
  "#12-AC5",
  {
    given: "--dry-run with and without PROJECT_READ_TOKEN in the environment",
    when: "the script runs",
    then: "it prints the command that sets the secret without its value, or a warning that the Projects field is not checked",
  },
  () => {
    const withToken = dryRun(standard, { PROJECT_READ_TOKEN: "placeholder-value" });
    expect(commands(withToken.stdout)).toContain(
      "gh secret set PROJECT_READ_TOKEN --repo acme/shop",
    );
    expect(withToken.stdout + withToken.stderr).not.toContain("placeholder-value");

    const without = dryRun(standard);
    expect(commands(without.stdout).some((line) => line.includes("gh secret set"))).toBe(false);
    expect(without.stderr).toContain("PROJECT_READ_TOKEN is not set");
  },
);

acTest(
  "#12-AC6",
  {
    given: "no --repo argument",
    when: "the script runs",
    then: "it exits 2 and prints a usage line",
  },
  () => {
    const result = dryRun(["--dry-run"]);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Usage: scripts/setup-repo.sh --repo <owner/name>");
  },
);

acTest(
  "#12-AC7",
  {
    given: "--dry-run",
    when: "the script runs",
    then: "it prints a command that enables dependency alerts, which the dependency review needs",
  },
  () => {
    expect(commands(dryRun(standard).stdout)).toContain(
      "gh api -X PUT repos/acme/shop/vulnerability-alerts",
    );
  },
);
