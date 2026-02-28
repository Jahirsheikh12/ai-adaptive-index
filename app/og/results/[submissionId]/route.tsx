import { ImageResponse } from "next/og";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { getVerdict } from "@/lib/perspectives";

export const runtime = "edge";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL!;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ submissionId: string }> }
) {
  const { submissionId } = await params;
  const client = new ConvexHttpClient(convexUrl);

  try {
    const submission = await client.query(api.submissions.getSubmission, {
      id: submissionId as Id<"submissions">,
    });

    if (!submission) {
      return new ImageResponse(
        (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#09090b",
              color: "#fafafa",
              fontSize: 32,
              fontFamily: "sans-serif",
            }}
          >
            Result not found
          </div>
        ),
        { width: 1200, height: 630 }
      );
    }

    const verdict = getVerdict(
      submission.score,
      submission.category,
      (submission.preferredPerspective as "Balanced") || "Balanced"
    );

    const scoreColor =
      submission.score >= 90
        ? "#34d399"
        : submission.score >= 75
          ? "#60a5fa"
          : submission.score >= 60
            ? "#22d3ee"
            : submission.score >= 40
              ? "#fbbf24"
              : "#fb923c";

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#09090b",
            color: "#fafafa",
            fontFamily: "sans-serif",
            padding: "60px",
          }}
        >
          {/* Top bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "40px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 20,
                fontWeight: 700,
                opacity: 0.6,
                letterSpacing: "-0.02em",
              }}
            >
              AI Adaptability Index
            </div>
            <div style={{ display: "flex", fontSize: 16, opacity: 0.4 }}>
              Built by Jahir
            </div>
          </div>

          {/* Score area */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "48px",
              flex: 1,
            }}
          >
            {/* Score circle */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: "200px",
                height: "200px",
                borderRadius: "50%",
                border: `6px solid ${scoreColor}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 72,
                  fontWeight: 800,
                  color: scoreColor,
                  lineHeight: 1,
                }}
              >
                {submission.score}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 16,
                  opacity: 0.5,
                  marginTop: "4px",
                }}
              >
                / 100
              </div>
            </div>

            {/* Verdict */}
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 40,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  marginBottom: "12px",
                }}
              >
                {submission.category}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 20,
                  opacity: 0.6,
                  lineHeight: 1.5,
                  maxWidth: "600px",
                }}
              >
                {verdict.oneLiner}
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "auto",
              paddingTop: "24px",
              borderTop: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div style={{ display: "flex", fontSize: 16, opacity: 0.4 }}>
              How AI-ready is your developer workflow?
            </div>
            <div
              style={{
                fontSize: 14,
                opacity: 0.3,
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              Take the test →
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#09090b",
            color: "#fafafa",
            fontSize: 32,
            fontFamily: "sans-serif",
          }}
        >
          AI Adaptability Index
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }
}
