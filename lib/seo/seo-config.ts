import type { Metadata } from "next";
import {
  DEFAULT_LANDING_PAGE_CONTENT,
  type LandingPageContent,
} from "@/lib/landing/default-content";

export const CANONICAL_DOMAIN = "erudian360.com";
const DEFAULT_FALLBACK_APP_URL = `https://${CANONICAL_DOMAIN}`;
export const DEFAULT_OG_IMAGE_PATH = "/assets/aistudio/image_f996b34f.png";

export const PRIVATE_PORTAL_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
    "max-snippet": 0,
  },
};

export function getAppBaseUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    DEFAULT_FALLBACK_APP_URL,
  ];

  for (const raw of candidates) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) continue;
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    try {
      const url = new URL(withProtocol);
      return url.origin;
    } catch {
      continue;
    }
  }

  return DEFAULT_FALLBACK_APP_URL;
}

function toAbsoluteUrl(urlOrPath: string | undefined | null, baseUrl: string): string | undefined {
  const raw = String(urlOrPath || "").trim();
  if (!raw) return undefined;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("/")) return `${baseUrl}${raw}`;
  return `${baseUrl}/${raw}`;
}

export function buildPrivatePortalMetadata(portalTitle: string): Metadata {
  return {
    title: portalTitle,
    description: `Authenticated workspace — ${portalTitle}`,
    robots: PRIVATE_PORTAL_ROBOTS,
  };
}

export function buildPublicSiteMetadata(content: LandingPageContent): Metadata {
  const baseUrl = getAppBaseUrl();
  const seo = content?.seo || DEFAULT_LANDING_PAGE_CONTENT.seo;

  const siteName =
    seo.siteName?.trim() ||
    `${content?.navbar?.brandPrimary || "Erudian"}${content?.navbar?.brandAccent || "360"}`;
  const LEGACY_TITLES = new Set([
    "Erudian360 — Smart Multi-Tenant School Management SaaS Platform",
    "Erudian360 — All-in-One School Management Platform",
  ]);
  const LEGACY_DESCRIPTIONS = new Set([
    "All-in-one multi-tenant school management SaaS for African universities, high schools, and vocational institutions. Unify admissions, attendance, exams, fees, and campus governance.",
    "Unify admissions, attendance, exams, fees, and campus governance for K-12 schools, universities, and vocational institutions with Erudian360.",
  ]);

  const rawTitle = seo.metaTitle?.trim();
  const metaTitle =
    rawTitle && !LEGACY_TITLES.has(rawTitle)
      ? rawTitle
      : DEFAULT_LANDING_PAGE_CONTENT.seo.metaTitle;

  const rawDescription = seo.metaDescription?.trim();
  const metaDescription =
    rawDescription && !LEGACY_DESCRIPTIONS.has(rawDescription)
      ? rawDescription
      : DEFAULT_LANDING_PAGE_CONTENT.seo.metaDescription;

  const savedKeywords = Array.isArray(seo.keywords)
    ? seo.keywords.map((k) => String(k).trim()).filter(Boolean)
    : [];
  const coreDiscoveryKeywords = [
    "Erudian",
    "Erudian360",
    "school management system in Liberia",
    "best school management system in Liberia",
    "school management software Liberia",
    "Liberia school ERP",
  ];
  const mergedKeywordSet = new Map<string, string>();
  for (const kw of [
    ...coreDiscoveryKeywords,
    ...(savedKeywords.length > 0 ? savedKeywords : DEFAULT_LANDING_PAGE_CONTENT.seo.keywords),
  ]) {
    const lower = kw.toLowerCase();
    if (!mergedKeywordSet.has(lower)) {
      mergedKeywordSet.set(lower, kw);
    }
  }
  const keywords = Array.from(mergedKeywordSet.values());

  const ogTitle = seo.ogTitle?.trim() || metaTitle;
  const ogDescription = seo.ogDescription?.trim() || metaDescription;
  const customOgImageUrl = toAbsoluteUrl(seo.ogImageUrl, baseUrl);
  const ogImageUrl = customOgImageUrl || `${baseUrl}${DEFAULT_OG_IMAGE_PATH}`;

  const twitterHandle = seo.twitterHandle?.trim();
  const normalizedTwitterHandle = twitterHandle
    ? twitterHandle.startsWith("@")
      ? twitterHandle
      : `@${twitterHandle}`
    : undefined;

  const googleVerification = seo.googleSiteVerification?.trim();
  const bingVerification = seo.bingSiteVerification?.trim();

  const verification: Metadata["verification"] =
    googleVerification || bingVerification
      ? {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification
            ? { other: { "msvalidate.01": bingVerification } }
            : {}),
        }
      : undefined;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: metaTitle,
      template: `%s | ${siteName}`,
    },
    description: metaDescription,
    keywords,
    applicationName: siteName,
    authors: [{ name: siteName, url: baseUrl }],
    creator: siteName,
    publisher: siteName,
    category: "Education Technology",
    alternates: {
      canonical: "/",
    },
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-48x48.png", sizes: "48x48", type: "image/png" },
        { url: "/icons/icon-96x96.png", sizes: "96x96", type: "image/png" },
        { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      ],
      shortcut: ["/favicon.ico"],
      apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: baseUrl,
      siteName,
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: ogImageUrl,
          ...(ogImageUrl.startsWith("https://") ? { secureUrl: ogImageUrl } : {}),
          width: customOgImageUrl ? 1200 : 1903,
          height: customOgImageUrl ? 630 : 917,
          type: "image/png",
          alt: `${siteName} — All-in-One School Management Platform`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: ogImageUrl,
          alt: `${siteName} — All-in-One School Management Platform`,
        },
      ],
      ...(normalizedTwitterHandle
        ? { site: normalizedTwitterHandle, creator: normalizedTwitterHandle }
        : {}),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    ...(verification ? { verification } : {}),
  };
}

function parseNumericPrice(rawPrice: string): number | null {
  const cleaned = String(rawPrice || "").replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function buildLandingJsonLd(content: LandingPageContent) {
  const baseUrl = getAppBaseUrl();
  const seo = content?.seo || DEFAULT_LANDING_PAGE_CONTENT.seo;
  const footer = content?.footer || DEFAULT_LANDING_PAGE_CONTENT.footer;
  const siteName =
    seo.siteName?.trim() ||
    `${content?.navbar?.brandPrimary || "Erudian"}${content?.navbar?.brandAccent || "360"}`;
  const rawDescription = seo.metaDescription?.trim();
  const description =
    rawDescription &&
    rawDescription !==
      "All-in-one multi-tenant school management SaaS for African universities, high schools, and vocational institutions. Unify admissions, attendance, exams, fees, and campus governance." &&
    rawDescription !==
      "Unify admissions, attendance, exams, fees, and campus governance for K-12 schools, universities, and vocational institutions with Erudian360."
      ? rawDescription
      : DEFAULT_LANDING_PAGE_CONTENT.seo.metaDescription;

  const savedKeywords = Array.isArray(seo.keywords)
    ? seo.keywords.map((k) => String(k).trim()).filter(Boolean)
    : [];
  const jsonLdKeywords = Array.from(
    new Set([
      "Erudian",
      "Erudian360",
      "school management system in Liberia",
      "best school management system in Liberia",
      ...(savedKeywords.length > 0 ? savedKeywords : DEFAULT_LANDING_PAGE_CONTENT.seo.keywords),
    ])
  );
  const ogImage =
    toAbsoluteUrl(seo.ogImageUrl, baseUrl) || `${baseUrl}${DEFAULT_OG_IMAGE_PATH}`;
  const customLogoUrl = toAbsoluteUrl(
    seo.organizationLogoUrl || content?.navbar?.logoUrl,
    baseUrl
  );
  const logoUrl = customLogoUrl || `${baseUrl}/icons/icon-512x512.png`;

  const socialLinks = Array.isArray(seo.socialLinks)
    ? seo.socialLinks.map((u) => String(u || "").trim()).filter(Boolean)
    : [];

  const featureList = [
    ...(content?.features?.items || []).map((f) => f.title),
    ...(content?.school_types?.items || []).map((s) => s.title),
  ]
    .map((item) => String(item || "").trim())
    .filter(Boolean);

  const pricingTiers = content?.pricing?.tiers || [];
  const offers = pricingTiers.map((tier) => {
    const rawPrice = tier.customPriceLabel?.trim() || tier.annualPrice || tier.monthlyPrice;
    const numeric = parseNumericPrice(rawPrice);
    if (numeric === null) {
      return {
        "@type": "Offer",
        name: tier.name,
        description: tier.description,
        priceCurrency: "USD",
        availability: "https://schema.org/OnlineOnly",
        url: `${baseUrl}/#pricing`,
      };
    }
    return {
      "@type": "Offer",
      name: tier.name,
      description: tier.description,
      price: numeric,
      priceCurrency: "USD",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: numeric,
        priceCurrency: "USD",
        unitText: "MONTH",
      },
      availability: "https://schema.org/InStock",
      url: `${baseUrl}/#pricing`,
    };
  });

  const testimonialsCount = Array.isArray(content?.testimonials?.items)
    ? content.testimonials.items.length
    : 0;

  const organizationNode: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${baseUrl}/#organization`,
    name: siteName,
    alternateName: ["Erudian", "Erudian 360"],
    url: baseUrl,
    logo: {
      "@type": "ImageObject",
      url: logoUrl,
      ...(!customLogoUrl ? { width: 512, height: 512 } : {}),
    },
    description: footer.description || description,
    areaServed: [
      { "@type": "Country", name: "Liberia" },
      { "@type": "Continent", name: "Africa" },
    ],
    ...(footer.email ? { email: footer.email } : {}),
    ...(footer.phone ? { telephone: footer.phone } : {}),
    ...(footer.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: footer.address,
          },
        }
      : {}),
    ...(footer.email || footer.phone
      ? {
          contactPoint: [
            {
              "@type": "ContactPoint",
              contactType: "sales",
              ...(footer.email ? { email: footer.email } : {}),
              ...(footer.phone ? { telephone: footer.phone } : {}),
              areaServed: ["LR", "Africa"],
              availableLanguage: ["English"],
            },
          ],
        }
      : {}),
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  };

  const softwareApplicationNode: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    "@id": `${baseUrl}/#software`,
    name: siteName,
    alternateName: ["Erudian", "Erudian School Management System"],
    applicationCategory: "EducationalApplication",
    applicationSubCategory: "Multi-Tenant School Management System",
    operatingSystem: "Web, iOS, Android",
    inLanguage: "en",
    url: baseUrl,
    image: ogImage,
    description,
    keywords: jsonLdKeywords.join(", "),
    publisher: { "@id": `${baseUrl}/#organization` },
    areaServed: [
      { "@type": "Country", name: "Liberia" },
      { "@type": "Continent", name: "Africa" },
    ],
    audience: {
      "@type": "EducationalAudience",
      educationalRole: [
        "Universities",
        "High Schools",
        "K-12 Schools",
        "Vocational & Technical Institutions",
      ],
    },
    ...(featureList.length > 0 ? { featureList } : {}),
    ...(offers.length > 0 ? { offers } : {}),
    ...(testimonialsCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "5.0",
            bestRating: "5",
            ratingCount: testimonialsCount,
          },
        }
      : {}),
  };

  const faqItems =
    content?.visibility?.faq !== false && Array.isArray(content?.faq?.items)
      ? content.faq.items.filter((item) => item?.question?.trim() && item?.answer?.trim())
      : [];

  const websiteNode: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: siteName,
    alternateName: ["Erudian", "Erudian 360"],
    url: baseUrl,
    inLanguage: "en",
    keywords: jsonLdKeywords.join(", "),
    publisher: { "@id": `${baseUrl}/#organization` },
  };

  const graph: Record<string, unknown>[] = [
    organizationNode,
    websiteNode,
    softwareApplicationNode,
  ];

  if (faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${baseUrl}/#faq`,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question.trim(),
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer.trim(),
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
