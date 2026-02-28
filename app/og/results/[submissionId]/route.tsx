import { ImageResponse } from "next/og";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { getVerdict } from "@/lib/perspectives";

export const runtime = "edge";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL!;

function toTopPercentile(percentile: number) {
  return Math.max(1, 100 - percentile + 1);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ submissionId: string }> }
) {
  const { submissionId } = await params;
  const client = new ConvexHttpClient(convexUrl);

  try {
    const [submission, benchmark] = await Promise.all([
      client.query(api.submissions.getSubmission, {
        id: submissionId as Id<"submissions">,
      }),
      client.query(api.submissions.getSubmissionBenchmark, {
        id: submissionId as Id<"submissions">,
      }),
    ]);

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

    const topPercentile = benchmark
      ? `Top ${toTopPercentile(benchmark.overallPercentile)}% overall`
      : submission.category;

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            background:
              "radial-gradient(circle at top left, rgba(34,211,238,0.22), transparent 34%), linear-gradient(145deg, #09090b, #111827 45%, #0f172a 100%)",
            color: "#fafafa",
            fontFamily: "sans-serif",
            padding: "52px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "28px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 20,
                fontWeight: 700,
                opacity: 0.7,
                letterSpacing: "-0.02em",
              }}
            >
              AI Adaptability Index
            </div>
            <div style={{ display: "flex", fontSize: 16, opacity: 0.45 }}>
              Built by Jahir
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flex: 1,
              gap: "42px",
              alignItems: "stretch",
            }}
          >
            <div
              style={{
                width: "280px",
                borderRadius: "32px",
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.03)",
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 12,
                    textTransform: "uppercase",
                    letterSpacing: "0.22em",
                    opacity: 0.45,
                  }}
                >
                  Score
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "10px",
                    marginTop: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      fontSize: 92,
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
                      fontSize: 20,
                      opacity: 0.45,
                    }}
                  >
                    / 100
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignSelf: "flex-start",
                  borderRadius: "999px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.04)",
                  padding: "10px 16px",
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                {submission.category}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: 14,
                    textTransform: "uppercase",
                    letterSpacing: "0.24em",
                    opacity: 0.5,
                  }}
                >
                  Archetype
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 44,
                    fontWeight: 700,
                    lineHeight: 1.15,
                    marginTop: "10px",
                    maxWidth: "620px",
                  }}
                >
                  {submission.archetype.name}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 20,
                    opacity: 0.68,
                    lineHeight: 1.45,
                    marginTop: "18px",
                    maxWidth: "680px",
                  }}
                >
                  {submission.archetype.description}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  marginTop: "26px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: "26px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.03)",
                    padding: "18px 20px",
                    minWidth: "200px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      fontSize: 12,
                      textTransform: "uppercase",
                      letterSpacing: "0.22em",
                      opacity: 0.45,
                    }}
                  >
                    Rank
                  </div>
                  <div
                    style={{
                      display: "flex",
                      fontSize: 32,
                      fontWeight: 700,
                      marginTop: "8px",
                    }}
                  >
                    {topPercentile}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: "26px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.03)",
                    padding: "18px 20px",
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      fontSize: 12,
                      textTransform: "uppercase",
                      letterSpacing: "0.22em",
                      opacity: 0.45,
                    }}
                  >
                    Verdict
                  </div>
                  <div
                    style={{
                      display: "flex",
                      fontSize: 18,
                      opacity: 0.72,
                      lineHeight: 1.45,
                      marginTop: "8px",
                    }}
                  >
                    {verdict.oneLiner}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "30px",
              paddingTop: "20px",
              borderTop: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div style={{ display: "flex", fontSize: 16, opacity: 0.45 }}>
              How AI-ready is your developer workflow?
            </div>
            <div
              style={{
                display: "flex",
                gap: "10px",
                fontSize: 14,
                opacity: 0.5,
              }}
            >
              {submission.badges.slice(0, 2).map((badge) => (
                <div
                  key={badge.label}
                  style={{
                    display: "flex",
                    padding: "8px 12px",
                    borderRadius: "999px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.04)",
                  }}
                >
                  {badge.label}
                </div>
              ))}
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
