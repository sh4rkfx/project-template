/** Returns a finding when the line coverage is below the committed baseline. */
export function checkCoverage(currentPct: number, baselinePct: number): string | null {
  if (currentPct >= baselinePct) {
    return null;
  }
  return `Line coverage ${currentPct}% is below the baseline of ${baselinePct}%. Add tests, do not lower the baseline.`;
}
