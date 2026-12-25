import { describe, expect, it } from "vitest";
import { mergeCounts, mergeIds } from "./merge";

describe("mergeCounts", () => {
  it("combines both sides on a first connection", () => {
    expect(mergeCounts({ a: 1 }, { b: 2 }, {})).toEqual({ a: 1, b: 2 });
  });

  it("keeps an item removed while disconnected removed", () => {
    expect(mergeCounts({}, { a: 1 }, { a: 1 })).toEqual({});
  });

  it("takes changes made on another device", () => {
    expect(mergeCounts({ a: 1 }, { a: 4, b: 1 }, { a: 1 })).toEqual({
      a: 4,
      b: 1,
    });
  });

  it("drops an item the account no longer has, e.g. after paying", () => {
    expect(mergeCounts({ a: 1 }, {}, { a: 1 })).toEqual({});
  });

  it("prefers this device when both changed", () => {
    expect(mergeCounts({ a: 3 }, { a: 5 }, { a: 1 })).toEqual({ a: 3 });
  });
});

describe("mergeIds", () => {
  it("applies the same rules to a list", () => {
    expect(mergeIds(["a", "c"], ["a", "b"], ["b"]).sort()).toEqual(["a", "c"]);
  });
});
