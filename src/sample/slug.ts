/**
 * Sample feature that proves the template on itself. Delete `src/sample/`
 * in a real project.
 */

/** Turns a title into a lowercase slug of letters, digits and single hyphens. */
export function toSlug(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Builds the branch name the Definition of Done asks for: `<issue>-<slug>`. */
export function branchName(issue: number, title: string): string {
  return `${issue}-${toSlug(title)}`;
}
