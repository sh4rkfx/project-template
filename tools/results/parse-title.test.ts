import { expect } from "vitest";
import { acTest } from "../testing/ac-test";
import { parseAcTitle } from "./parse-title";

acTest(
  "#7-AC1",
  {
    given: "a title in the grammar",
    when: "it is parsed",
    then: "ID, issue number, Given, When and Then are returned",
  },
  () => {
    expect(parseAcTitle("#39-AC2 | Given a | When b | Then c")).toEqual({
      id: "#39-AC2",
      issue: 39,
      given: "a",
      when: "b",
      then: "c",
    });
  },
);

acTest(
  "#7-AC2",
  { given: "a title outside the grammar", when: "it is parsed", then: "null is returned" },
  () => {
    expect(parseAcTitle("adds numbers")).toBeNull();
  },
);
