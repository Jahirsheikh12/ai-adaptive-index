"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function ResultError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold">Result temporarily unavailable</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We hit an unexpected runtime error while loading this result. Retry first, or take
          the test again if the underlying data is missing.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset} size="sm">
            Retry
          </Button>
          <Link href="/test">
            <Button variant="outline" size="sm">
              Take the test
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
