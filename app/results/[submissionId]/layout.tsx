import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";

type Props = {
  params: Promise<{ submissionId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { submissionId } = await params;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const ogImageUrl = `${siteUrl}/og/results/${submissionId}`;

  return {
    title: `My Results | ${SITE_NAME}`,
    description:
      "See my AI Adaptability Index score — how AI-ready is my developer workflow?",
    openGraph: {
      title: `My AI Adaptability Score | ${SITE_NAME}`,
      description:
        "See my AI Adaptability Index score — how AI-ready is my developer workflow?",
      images: [{ url: ogImageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `My AI Adaptability Score | ${SITE_NAME}`,
      description:
        "See my AI Adaptability Index score — how AI-ready is my developer workflow?",
      images: [ogImageUrl],
    },
  };
}

export default function ResultsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
