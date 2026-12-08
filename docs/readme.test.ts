import { readFileSync } from "node:fs";
import { expect } from "vitest";
import { acTest } from "../tools/testing/ac-test";

acTest(
  "#13-AC4",
  {
    given: "the README",
    when: "it is read",
    then: "it has sections on what the template enforces, creating a project, the setup script, writing a test with acTest, the dashboard, and private repositories",
  },
  () => {
    const text = readFileSync(new URL("../README.md", import.meta.url), "utf8");
    for (const heading of [
      "What the template enforces",
      "Create a project from the template",
      "Run the setup script",
      "Write a test with acTest",
      "The test dashboard",
      "Private repositories on GitHub Free",
    ]) {
      expect(text).toMatch(new RegExp(`^## ${heading}$`, "m"));
    }
  },
);
