import type { RunSummary, TestRecord } from "../results/types";

export interface DashboardContext {
  /** Repository URL without trailing slash, for example https://github.com/acme/shop. */
  repoUrl: string;
  /** Commit the tests ran on. */
  sha: string;
  /** Version of the project the tests ran on. */
  version: string;
}

const MAX_ACTUAL_LENGTH = 500;

const STATUS_LABEL: Record<TestRecord["status"], string> = {
  passed: "OK",
  failed: "NOK",
  skipped: "SKIPPED",
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function formatDuration(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2)} s`;
  }
  return `${Math.round(ms * 10) / 10} ms`;
}

function renderRow(record: TestRecord, ctx: DashboardContext): string {
  const fileUrl = `${ctx.repoUrl}/blob/${ctx.sha}/${record.file}`;
  const issueUrl = `${ctx.repoUrl}/issues/${record.issue}`;
  return `<tr data-test="${escapeHtml(record.id)}" class="${record.status}">
<td><a href="${escapeHtml(issueUrl)}">${escapeHtml(record.id)}</a> <a class="file" href="${escapeHtml(fileUrl)}">${escapeHtml(record.file)}</a></td>
<td>${escapeHtml(record.when)}</td>
<td>${escapeHtml(record.given)}</td>
<td>${escapeHtml(record.then)}</td>
<td>${escapeHtml(truncate(record.actual, MAX_ACTUAL_LENGTH))}</td>
<td><span class="status">${STATUS_LABEL[record.status]}</span></td>
<td class="num">${formatDuration(record.durationMs)}</td>
</tr>`;
}

const STYLE = `
:root { color-scheme: light dark; --fg: #1f2328; --muted: #59636e; --bg: #ffffff; --line: #d1d9e0; --ok: #1a7f37; --nok: #cf222e; --skip: #9a6700; --card: #f6f8fa; }
@media (prefers-color-scheme: dark) { :root { --fg: #f0f6fc; --muted: #9198a1; --bg: #0d1117; --line: #3d444d; --ok: #3fb950; --nok: #f85149; --skip: #d29922; --card: #151b23; } }
* { box-sizing: border-box; }
body { margin: 0; padding: 2rem 1.5rem; font: 15px/1.5 system-ui, sans-serif; color: var(--fg); background: var(--bg); }
main { max-width: 1200px; margin: 0 auto; }
h1 { margin: 0 0 0.25rem; font-size: 1.5rem; }
p.meta { margin: 0 0 1.5rem; color: var(--muted); }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.75rem; margin: 0 0 2rem; }
dl div { padding: 0.75rem 1rem; background: var(--card); border: 1px solid var(--line); border-radius: 8px; }
dt { color: var(--muted); font-size: 0.85rem; }
dd { margin: 0; font-size: 1.4rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.table { overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 0.6rem 0.75rem; text-align: left; vertical-align: top; border-bottom: 1px solid var(--line); }
tr:last-child td { border-bottom: 0; }
th { background: var(--card); font-size: 0.85rem; white-space: nowrap; }
td.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
a { color: inherit; }
a.file { display: block; color: var(--muted); font-size: 0.85rem; word-break: break-all; }
.status { font-weight: 600; }
tr.passed .status { color: var(--ok); }
tr.failed .status { color: var(--nok); }
tr.skipped .status { color: var(--skip); }
`;

/** Renders the test dashboard as one self-contained HTML page. */
export function renderDashboard(
  records: TestRecord[],
  summary: RunSummary,
  ctx: DashboardContext,
): string {
  const totals: [string, string][] = [
    ["Total tests", String(summary.total)],
    ["Passed", String(summary.passed)],
    ["Failed", String(summary.failed)],
    ["Pass rate", `${summary.passRate}%`],
    ["Coverage", `${summary.coveragePct}%`],
    ["Total duration", formatDuration(summary.durationMs)],
  ];
  const commitUrl = `${ctx.repoUrl}/commit/${ctx.sha}`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Test dashboard</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<h1>Test dashboard</h1>
<p class="meta">Version ${escapeHtml(ctx.version)} at commit <a href="${escapeHtml(commitUrl)}">${escapeHtml(ctx.sha.slice(0, 7))}</a>. Generated from the test run, not edited by hand.</p>
<dl>
${totals.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join("\n")}
</dl>
<div class="table">
<table>
<thead>
<tr><th>Test</th><th>What is checked</th><th>Input</th><th>Expected result</th><th>Actual result</th><th>Status</th><th>Duration</th></tr>
</thead>
<tbody>
${records.map((record) => renderRow(record, ctx)).join("\n")}
</tbody>
</table>
</div>
</main>
</body>
</html>
`;
}
