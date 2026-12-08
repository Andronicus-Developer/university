import type { Metadata } from "next";
import React from "react";
import { getAppBaseUrl } from "@/lib/seo/seo-config";

const baseUrl = getAppBaseUrl();
const loginTitle = "Sign In — Erudian360 School Management Portal";
const loginDescription =
  "Sign in to Erudian (Erudian360), the best school management system in Liberia for K-12 schools, universities, vocational institutions, students, parents, and bursars.";
const ogImageUrl = `${baseUrl}/assets/aistudio/image_f996b34f.png`;

export const metadata: Metadata = {
  title: "Sign In",
  description: loginDescription,
  keywords: [
    "Erudian",
    "Erudian360",
    "Erudian login",
    "school management system in Liberia",
    "best school management system in Liberia",
    "school portal Liberia",
  ],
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
        width: 1903,
        height: 917,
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
