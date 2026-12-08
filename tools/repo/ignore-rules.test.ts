import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { acTest } from "../testing/ac-test";

const root = fileURLToPath(new URL("../..", import.meta.url));

/** True when git ignores the path. `--no-index` judges the rules alone, tracked or not. */
const isIgnored = (path: string): boolean =>
  spawnSync("git", ["check-ignore", "--no-index", "-q", path], { cwd: root }).status === 0;

acTest(
  "#20-AC1",
  {
    given: "the ignore rules of the repository",
    when: "a source file under tools/dashboard/ is checked",
    then: "it is not ignored",
  },
  () => {
    expect(isIgnored("tools/dashboard/cli.ts")).toBe(false);
    expect(isIgnored("tools/dashboard/render.ts")).toBe(false);
  },
);

acTest(
  "#20-AC2",
  {
    given: "the ignore rules of the repository",
    when: "the generated folders dashboard/, coverage/ and test-results/ at the root are checked",
    then: "they are ignored",
  },
  () => {
    expect(isIgnored("dashboard/index.html")).toBe(true);
    expect(isIgnored("coverage/coverage-summary.json")).toBe(true);
    expect(isIgnored("test-results/vitest.json")).toBe(true);
  },
);
