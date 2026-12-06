import type { Metadata } from "next";
import React from "react";
import { getAppBaseUrl } from "@/lib/seo/seo-config";

const baseUrl = getAppBaseUrl();
const loginTitle = "Sign In — Erudian360 Portal";
const loginDescription =
  "Sign in to your Erudian360 K-12, university, or vocational institution portal for administrators, faculty, students, parents, and bursars.";
const ogImageUrl = `${baseUrl}/opengraph-image`;

export const metadata: Metadata = {
  title: "Sign In",
  description: loginDescription,
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${baseUrl}/login`,
    siteName: "Erudian360",
    title: loginTitle,
    description: loginDescription,
    images: [
      {
        url: ogImageUrl,
        ...(ogImageUrl.startsWith("https://") ? { secureUrl: ogImageUrl } : {}),
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Erudian360 Institutional Portal Sign In",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: loginTitle,
    description: loginDescription,
    images: [
      {
        url: ogImageUrl,
        alt: "Erudian360 Institutional Portal Sign In",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
