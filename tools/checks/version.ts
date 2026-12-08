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

function sectionOf(changelog: string, version: string): string | null {
  const lines = changelog.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`## [${version}]`));
  if (start === -1) {
    return null;
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("## "));
  return (end === -1 ? rest : rest.slice(0, end)).join("\n");
}

/** Every pull request raises the version and documents it in the changelog with an issue reference. */
export function checkVersion({ prVersion, mainVersion, changelog }: VersionInput): string[] {
  const findings: string[] = [];
  if (!isHigher(prVersion, mainVersion)) {
    findings.push(`Version ${prVersion} is not higher than ${mainVersion} on main.`);
    return findings;
  }
  const section = sectionOf(changelog, prVersion);
  if (section === null) {
    findings.push(`CHANGELOG.md has no section "## [${prVersion}]".`);
  } else if (!/#\d+/.test(section)) {
    findings.push(`The CHANGELOG.md section for ${prVersion} does not reference an issue.`);
  }
  return findings;
}
