import { readFileSync } from "node:fs";
import { expect } from "vitest";
import { parse } from "yaml";
import { acTest } from "../testing/ac-test";

interface Step {
  uses?: string;
  run?: string;
  with?: Record<string, unknown>;
}
interface Job {
  if?: string;
  steps: Step[];
}
interface Workflow {
  on: Record<string, { branches?: string[] } | null>;
  permissions?: Record<string, string>;
  jobs: Record<string, Job>;
}

const load = (name: string): Workflow =>
  parse(
    readFileSync(new URL(`../../.github/workflows/${name}`, import.meta.url), "utf8"),
  ) as Workflow;

acTest(
  "#10-AC1",
  {
    given: "the CI workflow file",
    when: "it is parsed",
    then: "it defines the jobs quality, tests, pr-rules and security",
  },
  () => {
    expect(Object.keys(load("ci.yml").jobs).sort()).toEqual([
      "pr-rules",
      "quality",
      "security",
      "tests",
    ]);
  },
);

acTest(
  "#10-AC2",
  {
    given: "the CI workflow file",
    when: "it is parsed",
    then: "it runs on pull requests and on pushes to main",
  },
  () => {
    const on = load("ci.yml").on;
    expect(Object.keys(on).sort()).toEqual(["pull_request", "push"]);
    expect(on.push?.branches).toEqual(["main"]);
  },
);

acTest(
  "#10-AC3",
  {
    given: "the tests job",
    when: "it is parsed",
    then: "it uploads the dashboard as a workflow artifact",
  },
  () => {
    const upload = load("ci.yml").jobs.tests?.steps.find((step) =>
      step.uses?.startsWith("actions/upload-artifact@"),
    );
    expect(upload?.with?.path).toBe("dashboard/");
  },
);

acTest(
  "#10-AC4",
  {
    given: "the pr-rules job",
    when: "it is parsed",
    then: "it runs only on pull requests",
  },
  () => {
    expect(load("ci.yml").jobs["pr-rules"]?.if).toBe("github.event_name == 'pull_request'");
  },
);

acTest(
  "#11-AC3",
  {
    given: "the release workflow file",
    when: "it is parsed",
    then: "it runs on pushes to main and may write contents and deploy GitHub Pages",
  },
  () => {
    const workflow = load("release.yml");
    expect(Object.keys(workflow.on)).toEqual(["push"]);
    expect(workflow.on.push?.branches).toEqual(["main"]);
    expect(workflow.permissions).toMatchObject({
      contents: "write",
      pages: "write",
      "id-token": "write",
    });
  },
);
