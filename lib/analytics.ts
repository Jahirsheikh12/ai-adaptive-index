import posthog from "posthog-js";

let initialized = false;

export function initAnalytics() {
  if (
    typeof window === "undefined" ||
    initialized ||
    !process.env.NEXT_PUBLIC_POSTHOG_KEY
  ) {
    return;
  }

  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host:
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    loaded: () => {
      initialized = true;
    },
    capture_pageview: false,
    persistence: "localStorage+cookie",
  });
}

export function track(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    return;
  }
  posthog.capture(event, properties);
}

// Predefined events
export const events = {
  testStarted: () => track("test_started"),
  testStepViewed: (step: number) => track("test_step_viewed", { step }),
  testCompleted: (score: number, category: string) =>
    track("test_completed", { score, category }),
  resultViewed: (submissionId: string, score: number) =>
    track("result_viewed", { submissionId, score }),
  perspectiveSwitched: (perspective: string) =>
    track("perspective_switched", { perspective }),
  pollOpened: () => track("poll_opened"),
  pollSubmitted: (answer: string) => track("poll_submitted", { answer }),
  shareClicked: (platform: string) => track("share_clicked", { platform }),
  copyLinkClicked: () => track("copy_link_clicked"),
};
