"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getLatestSubmissionId } from "@/lib/history";

export default function ResultsRedirect() {
  const router = useRouter();

  useEffect(() => {
    const latestSubmissionId = getLatestSubmissionId();
    if (latestSubmissionId) {
      router.replace(`/results/${latestSubmissionId}`);
      return;
    }
    router.replace("/test");
  }, [router]);

  return null;
}
