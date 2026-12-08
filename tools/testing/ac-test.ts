import { test } from "vitest";

/** Given/When/Then text of one acceptance criterion. */
export interface AcSpec {
  given: string;
  when: string;
  then: string;
}

/** Separator between the parts of a test title. */
export const TITLE_SEPARATOR = " | ";

const ID_PATTERN = /^#\d+-AC\d+$/;

/**
 * Builds a test title in the grammar
 * `#<issue>-AC<n> | Given <given> | When <when> | Then <then>`.
 */
export function formatAcTitle(id: string, spec: AcSpec): string {
  if (!ID_PATTERN.test(id)) {
    throw new Error(`Invalid acceptance-criterion ID "${id}". Expected #<issue>-AC<number>.`);
  }
  for (const [name, text] of Object.entries(spec)) {
    if (text.includes(TITLE_SEPARATOR.trim())) {
      throw new Error(
        `The ${name} text of ${id} contains the separator "${TITLE_SEPARATOR.trim()}", which is reserved for the title grammar.`,
      );
    }
  }
  return [id, `Given ${spec.given}`, `When ${spec.when}`, `Then ${spec.then}`].join(
    TITLE_SEPARATOR,
  );
}

/** Declares a test whose title carries its acceptance-criterion ID and Given/When/Then text. */
export function acTest(id: string, spec: AcSpec, fn: () => void | Promise<void>): void {
  test(formatAcTitle(id, spec), fn);
}
