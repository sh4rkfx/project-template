import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { acTest } from "../testing/ac-test";

const root = fileURLToPath(new URL("../..", import.meta.url));
const fixture = (name: string): string => join(root, "tools/results/__fixtures__", name);

const run = (report: string, out: string) =>
  spawnSync(
    join(root, "node_modules/.bin/tsx"),
    [
      "tools/dashboard/cli.ts",
      "--report",
      fixture(report),
      "--coverage",
      fixture("coverage-summary.json"),
      "--out",
      out,
      "--repo-root",
      "/repo",
      "--repo-url",
      "https://github.com/acme/shop",
      "--sha",
      "abc1234",
      "--version",
      "1.2.3",
    ],
    { cwd: root, encoding: "utf8" },
  );

acTest(
  "#8-AC7",
  {
    given: "a report and a coverage summary",
    when: "the dashboard CLI runs",
    then: "it writes the HTML file, and it exits 1 when a title is outside the grammar",
  },
  () => {
    const dir = mkdtempSync(join(tmpdir(), "dashboard-"));
    const out = join(dir, "nested", "index.html");

    const ok = run("vitest-report.json", out);
    expect(ok.status).toBe(0);
    expect(readFileSync(out, "utf8")).toContain("#39-AC1");

    const bad = run("vitest-report-untitled.json", join(dir, "bad.html"));
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain("adds numbers");
  },
);
