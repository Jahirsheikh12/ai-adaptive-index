import {
  LATEST_SUBMISSION_STORAGE_KEY,
  MAX_STORED_RESULTS,
  RESULT_HISTORY_STORAGE_KEY,
} from "./constants";

export function readSubmissionHistory(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(RESULT_HISTORY_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === "string");
  } catch {
    return [];
  }
}

export function writeSubmissionHistory(history: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    RESULT_HISTORY_STORAGE_KEY,
    JSON.stringify(history.slice(0, MAX_STORED_RESULTS))
  );
}

export function pushSubmissionHistory(id: string) {
  const history = readSubmissionHistory().filter((item) => item !== id);
  writeSubmissionHistory([id, ...history]);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(LATEST_SUBMISSION_STORAGE_KEY, id);
  }
}

export function getPreviousSubmissionId(currentId: string): string | null {
  return readSubmissionHistory().find((item) => item !== currentId) ?? null;
}

export function getLatestSubmissionId(): string | null {
  if (typeof window === "undefined") return null;
  const direct = window.localStorage.getItem(LATEST_SUBMISSION_STORAGE_KEY);
  if (direct) return direct;
  return readSubmissionHistory()[0] ?? null;
}
