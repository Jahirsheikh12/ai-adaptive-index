"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ResultsRedirect() {
  const router = useRouter();

  useEffect(() => {
    const latestSubmissionId = localStorage.getItem("latestSubmissionId");
    if (latestSubmissionId) {
      router.replace(`/results/${latestSubmissionId}`);
      return;
    }
    router.replace("/test");
  }, [router]);

  return null;
}
