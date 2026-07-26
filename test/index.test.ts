import { applyJsonPatch } from "@lucid-softworks/json-patch";
import { describe, expect, it } from "vitest";

import { jsonDiff } from "../src/index.js";

describe("jsonDiff", () => {
  it("returns no operations for deeply equal values", () => {
    expect(jsonDiff({ a: [1] }, { a: [1] })).toEqual([]);
  });

  it("diffs object additions, removals, and nested replacements", () => {
    const before = { removed: true, nested: { value: 1 }, kept: "yes" };
    const after = { added: true, nested: { value: 2 }, kept: "yes" };
    const patch = jsonDiff(before, after);
    expect(patch).toEqual([
      { op: "remove", path: "/removed" },
      { op: "add", path: "/added", value: true },
      { op: "replace", path: "/nested/value", value: 2 },
    ]);
    expect(applyJsonPatch(before, patch)).toEqual(after);
  });

  it("escapes keys and replaces arrays or roots atomically", () => {
    expect(jsonDiff({ "a/b": 1 }, { "a/b": 2 })).toEqual([
      { op: "replace", path: "/a~1b", value: 2 },
    ]);
    expect(jsonDiff([1], [1, 2])).toEqual([
      { op: "replace", path: "", value: [1, 2] },
    ]);
    expect(jsonDiff(1, 2)).toEqual([{ op: "replace", path: "", value: 2 }]);
  });
});
