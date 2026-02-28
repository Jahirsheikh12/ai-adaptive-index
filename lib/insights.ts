import { SCORE_BUCKETS, type ScoreBucketKey } from "./constants";

export type ScoreBucketCounts = Record<ScoreBucketKey, number>;

export function createEmptyScoreBuckets(): ScoreBucketCounts {
  return SCORE_BUCKETS.reduce<ScoreBucketCounts>((acc, bucket) => {
    acc[bucket.key] = 0;
    return acc;
  }, {} as ScoreBucketCounts);
}

export function getScoreBucketKey(score: number): ScoreBucketKey {
  const bucket = SCORE_BUCKETS.find((item) => score >= item.min && score < item.max);
  return bucket?.key ?? "native";
}
