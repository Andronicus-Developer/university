import { ImageResponse } from "next/og";
import { getCachedLandingPageContent } from "@/lib/landing/landing-content-service";

export const alt = "Erudian360 — Smart Multi-Tenant School Management SaaS Platform";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const content = await getCachedLandingPageContent();
  const brandPrimary = content?.navbar?.brandPrimary || "Erudian";
  const brandAccent = content?.navbar?.brandAccent || "360";
  const headline =
    [content?.hero?.headlineLine1, content?.hero?.headlineLine2]
      .filter(Boolean)
      .join(" ") || "Smart School Management for Every Student";
  const subtitle =
    content?.seo?.ogDescription?.trim() ||
    content?.seo?.metaDescription?.trim() ||
    "All-in-one multi-tenant SaaS for African universities, high schools, and vocational institutions.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background:
            "linear-gradient(135deg, #090D24 0%, #1E3A8A 52%, #2563EB 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: "linear-gradient(135deg, #60A5FA 0%, #3882F6 60%, #2563EB 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
                <path
                  d="M18.9 7.55C19.6 7.2 20.4 7.2 21.1 7.55L35.8 14.9C36.7 15.35 36.7 16.25 35.8 16.7L21.1 24.05C20.4 24.4 19.6 24.4 18.9 24.05L4.2 16.7C3.3 16.25 3.3 15.35 4.2 14.9L18.9 7.55Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M10.5 21.6L20 26.35L29.5 21.6V28.6C29.5 31.6 25.25 34 20 34C14.75 34 10.5 31.6 10.5 28.6V21.6Z"
                  fill="#DBEAFE"
                />
                <path
                  d="M33.5 17.6V26.4"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M33.5 25.3C34.8 25.3 35.6 27.5 35.6 29.7C35.6 30.7 34.7 31.4 33.5 31.4C32.3 31.4 31.4 30.7 31.4 29.7C31.4 27.5 32.2 25.3 33.5 25.3Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>
            <div style={{ display: "flex", fontSize: 32, fontWeight: 800 }}>
              <span style={{ color: "#FFFFFF" }}>{brandPrimary}</span>
              <span style={{ color: "#93C5FD" }}>{brandAccent}</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.22)",
              fontSize: 18,
              fontWeight: 600,
              color: "#DBEAFE",
            }}
          >
            Pan-African Multi-Tenant School SaaS
          </div>
        </div>

        {/* Center Value Proposition */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: 56,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: "#FFFFFF",
            }}
          >
            {headline}
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.45,
              color: "#DBEAFE",
            }}
          >
            {subtitle.slice(0, 175)}
          </div>
        </div>

        {/* Bottom Portal Badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 24,
            borderTop: "1px solid rgba(255,255,255,0.16)",
          }}
        >
          <div style={{ display: "flex", gap: 14 }}>
            {["Universities", "High Schools", "Vocational Centers"].map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  padding: "8px 18px",
                  borderRadius: 999,
                  background: "rgba(56, 130, 246, 0.25)",
                  border: "1px solid rgba(147, 197, 253, 0.45)",
                  fontSize: 18,
                  fontWeight: 600,
                  color: "#EFF6FF",
                }}
              >
                {pill}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#93C5FD" }}>
            Admissions • Attendance • Exams • Bursar
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
