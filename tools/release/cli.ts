import { readFileSync } from "node:fs";
import { extractChangelogSection } from "./extract-changelog";

// Usage: tsx tools/release/cli.ts <version>  prints the release notes of that version.
const version = process.argv[2] ?? "";
process.stdout.write(`${extractChangelogSection(readFileSync("CHANGELOG.md", "utf8"), version)}\n`);
