import { describe, expect, it } from "vitest";

import { SCORE_BUCKETS } from "./constants";
import { createEmptyScoreBuckets, getScoreBucketKey } from "./insights";

describe("insights helpers", () => {
  it("creates Convex-safe empty score buckets", () => {
    const buckets = createEmptyScoreBuckets();

    expect(Object.keys(buckets)).toEqual(
      SCORE_BUCKETS.map((bucket) => bucket.key)
    );
    expect(Object.values(buckets)).toEqual([0, 0, 0, 0, 0]);
  });

  it("maps scores into expected buckets", () => {
    expect(getScoreBucketKey(0)).toBe("emerging");
    expect(getScoreBucketKey(39)).toBe("emerging");
    expect(getScoreBucketKey(40)).toBe("aware");
    expect(getScoreBucketKey(60)).toBe("ready");
    expect(getScoreBucketKey(75)).toBe("integrated");
    expect(getScoreBucketKey(100)).toBe("native");
  });
});
