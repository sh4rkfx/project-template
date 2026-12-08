import { expect } from "vitest";
import { checkBranchName } from "../../tools/checks/traceability";
import { acTest } from "../../tools/testing/ac-test";
import { branchName } from "./slug";

acTest(
  "#13-AC3",
  {
    given: "an issue number and a title",
    when: "a branch name is built",
    then: "the result is <issue>-<slug> and passes the branch name check",
  },
  () => {
    const branch = branchName(39, "Hero with greeting");
    expect(branch).toBe("39-hero-with-greeting");
    expect(checkBranchName(branch, [39])).toBeNull();
  },
);
