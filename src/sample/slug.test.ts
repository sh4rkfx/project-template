import { expect } from "vitest";
import { acTest } from "../../tools/testing/ac-test";
import { toSlug } from "./slug";

acTest(
  "#13-AC1",
  {
    given: "the title Hero with greeting",
    when: "it is turned into a slug",
    then: "hero-with-greeting is returned",
  },
  () => {
    expect(toSlug("Hero with greeting")).toBe("hero-with-greeting");
  },
);

acTest(
  "#13-AC2",
  {
    given: "a title with accents, punctuation and surrounding spaces",
    when: "it is turned into a slug",
    then: "accents are removed and only letters, digits and single hyphens remain",
  },
  () => {
    expect(toSlug("  Crème brûlée!  ")).toBe("creme-brulee");
    expect(toSlug("Version 2 -- now & then")).toBe("version-2-now-then");
  },
);
