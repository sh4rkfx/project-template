import { extractChangelogSection } from "../release/extract-changelog";

export interface VersionInput {
  prVersion: string;
  mainVersion: string;
  changelog: string;
}

function parts(version: string): [number, number, number] {
  const [major = 0, minor = 0, patch = 0] = version.split(".").map((part) => parseInt(part, 10));
  return [major, minor, patch];
}

function isHigher(candidate: string, base: string): boolean {
  const a = parts(candidate);
  const b = parts(base);
  for (let index = 0; index < 3; index += 1) {
    if (a[index]! !== b[index]!) {
      return a[index]! > b[index]!;
    }
  }
  return false;
}

/** Every pull request raises the version and documents it in the changelog with an issue reference. */
export function checkVersion({ prVersion, mainVersion, changelog }: VersionInput): string[] {
  const findings: string[] = [];
  if (!isHigher(prVersion, mainVersion)) {
    findings.push(`Version ${prVersion} is not higher than ${mainVersion} on main.`);
    return findings;
  }
  let section: string;
  try {
    section = extractChangelogSection(changelog, prVersion);
  } catch (error) {
    findings.push((error as Error).message);
    return findings;
  }
  if (!/#\d+/.test(section)) {
    findings.push(`The CHANGELOG.md section for ${prVersion} does not reference an issue.`);
  }
  return findings;
}
