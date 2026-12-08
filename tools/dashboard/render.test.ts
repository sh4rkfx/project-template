import { expect } from "vitest";
import type { RunSummary, TestRecord } from "../results/types";
import { acTest } from "../testing/ac-test";
import { renderDashboard } from "./render";

const record = (overrides: Partial<TestRecord> = {}): TestRecord => ({
  id: "#39-AC1",
  issue: 39,
  title: "#39-AC1 | Given two numbers | When they are added | Then the sum is returned",
  given: "two numbers",
  when: "they are added",
  then: "the sum is returned",
  status: "passed",
  actual: "as expected",
  durationMs: 1.2,
  file: "tests/sample.test.ts",
  ...overrides,
});

const summary: RunSummary = {
  total: 2,
  passed: 1,
  failed: 1,
  skipped: 0,
  passRate: 50,
  coveragePct: 88.88,
  durationMs: 4.9,
};

const ctx = { repoUrl: "https://github.com/acme/shop", sha: "abc1234", version: "1.2.3" };

const failed = record({
  id: "#39-AC2",
  title: "#39-AC2 | Given an empty cart | When one item is added | Then the cart shows 1 item",
  given: "an empty cart",
  when: "one item is added",
  then: "the cart shows 1 item",
  status: "failed",
  actual: "AssertionError: expected 1 to be 2",
});

const cells = (html: string, tag: string): string[] =>
  [...html.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "g"))].map((m) =>
    (m[1] ?? "").replace(/<[^>]+>/g, "").trim(),
  );

acTest(
  "#8-AC1",
  {
    given: "test records",
    when: "the dashboard is rendered",
    then: "it has one row per test and the seven columns in order",
  },
  () => {
    const html = renderDashboard([record(), failed], summary, ctx);
    expect(cells(html, "th")).toEqual([
      "Test",
      "What is checked",
      "Input",
      "Expected result",
      "Actual result",
      "Status",
      "Duration",
    ]);
    expect(html.match(/<tr data-test=/g)).toHaveLength(2);
    const first = cells(html, "td").slice(0, 7);
    expect(first[1]).toBe("they are added");
    expect(first[2]).toBe("two numbers");
    expect(first[3]).toBe("the sum is returned");
    expect(first[4]).toBe("as expected");
  },
);

acTest(
  "#8-AC2",
  {
    given: "a passed and a failed record",
    when: "the dashboard is rendered",
    then: "the passed test shows OK and the failed test shows NOK",
  },
  () => {
    const tds = cells(renderDashboard([record(), failed], summary, ctx), "td");
    expect(tds[5]).toBe("OK");
    expect(tds[12]).toBe("NOK");
  },
);

acTest(
  "#8-AC3",
  {
    given: "a run summary",
    when: "the dashboard is rendered",
    then: "it shows the six totals with their values",
  },
  () => {
    const html = renderDashboard([record(), failed], summary, ctx);
    const totals = Object.fromEntries(
      [...html.matchAll(/<dt>([^<]+)<\/dt>\s*<dd>([^<]+)<\/dd>/g)].map((m) => [m[1], m[2]]),
    );
    expect(totals).toEqual({
      "Total tests": "2",
      Passed: "1",
      Failed: "1",
      "Pass rate": "50%",
      Coverage: "88.88%",
      "Total duration": "4.9 ms",
    });
  },
);

acTest(
  "#8-AC4",
  {
    given: "a record",
    when: "the dashboard is rendered",
    then: "its row links to the test file at the commit and to its issue",
  },
  () => {
    const html = renderDashboard([record()], summary, ctx);
    expect(html).toContain('href="https://github.com/acme/shop/blob/abc1234/tests/sample.test.ts"');
    expect(html).toContain('href="https://github.com/acme/shop/issues/39"');
  },
);

acTest(
  "#8-AC5",
  {
    given: "a title containing a script tag",
    when: "the dashboard is rendered",
    then: "the markup is escaped",
  },
  () => {
    const html = renderDashboard(
      [record({ when: '<script>alert("x")</script>', actual: "<img src=x onerror=alert(1)>" })],
      summary,
      ctx,
    );
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
  },
);

acTest(
  "#8-AC6",
  {
    given: "an actual result of 2,000 characters",
    when: "the dashboard is rendered",
    then: "the text is cut to 500 characters followed by an ellipsis",
  },
  () => {
    const html = renderDashboard(
      [record({ status: "failed", actual: "x".repeat(2000) })],
      summary,
      ctx,
    );
    expect(html).toContain(`${"x".repeat(500)}…`);
    expect(html).not.toContain("x".repeat(501));
  },
);
