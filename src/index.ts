import { deepEqual } from "@lucid-softworks/deep-equal";
import type { JsonPatchOperation } from "@lucid-softworks/json-patch";
import { formatJsonPointer } from "@lucid-softworks/json-pointer";

/** Produces a deterministic JSON Patch that transforms one JSON value into another. */
export function jsonDiff(
  before: unknown,
  after: unknown,
): JsonPatchOperation[] {
  const operations: JsonPatchOperation[] = [];
  visit(before, after, [], operations);
  return operations;
}

function visit(
  before: unknown,
  after: unknown,
  tokens: string[],
  operations: JsonPatchOperation[],
): void {
  if (deepEqual(before, after)) return;
  if (isObject(before) && isObject(after)) {
    const beforeKeys = Object.keys(before);
    const afterKeys = Object.keys(after);
    beforeKeys.sort((left, right) => left.localeCompare(right));
    afterKeys.sort((left, right) => left.localeCompare(right));
    beforeKeys.reverse();
    for (const key of beforeKeys) {
      if (!Object.hasOwn(after, key)) {
        operations.push({
          op: "remove",
          path: formatJsonPointer([...tokens, key]),
        });
      }
    }
    for (const key of afterKeys) {
      if (!Object.hasOwn(before, key)) {
        operations.push({
          op: "add",
          path: formatJsonPointer([...tokens, key]),
          value: after[key],
        });
      } else {
        visit(before[key], after[key], [...tokens, key], operations);
      }
    }
    return;
  }
  operations.push({
    op: "replace",
    path: formatJsonPointer(tokens),
    value: after,
  });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
