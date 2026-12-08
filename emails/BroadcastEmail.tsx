import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export interface BroadcastEmailProps {
  recipientName: string;
  schoolName?: string;
  subject: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  unsubscribeUrl: string;
}

function isSafeHttpUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function BroadcastEmail({
  recipientName,
  schoolName,
  subject,
  body,
  ctaLabel,
  ctaUrl,
  unsubscribeUrl,
}: BroadcastEmailProps) {
  const paragraphs = String(body || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const safeCtaUrl = isSafeHttpUrl(ctaUrl) ? ctaUrl : undefined;

  return (
    <Html>
      <Head />
      <Preview>{subject}</Preview>
      <Body style={mainStyle}>
        <Container style={containerStyle}>
          <Section style={headerBannerStyle}>
            <Text style={brandEyebrowStyle}>ERUDIAN360 PLATFORM ANNOUNCEMENT</Text>
            <Heading style={headingStyle}>{subject}</Heading>
            {schoolName ? (
              <Text style={schoolBadgeStyle}>{schoolName}</Text>
            ) : null}
          </Section>

          <Section style={contentSectionStyle}>
            <Text style={greetingStyle}>
              Hello {recipientName || "School Administrator"},
            </Text>

            {paragraphs.map((paragraph, idx) => (
              <Text key={idx} style={paragraphStyle}>
                {paragraph.split("\n").map((line, lineIdx, arr) => (
                  <React.Fragment key={lineIdx}>
                    {line}
                    {lineIdx < arr.length - 1 ? <br /> : null}
                  </React.Fragment>
                ))}
              </Text>
            ))}

            {safeCtaUrl && ctaLabel ? (
              <Section style={buttonWrapperStyle}>
                <Button href={safeCtaUrl} style={ctaButtonStyle}>
                  {ctaLabel}
                </Button>
              </Section>
            ) : null}
          </Section>

          <Hr style={hrStyle} />

          <Section style={footerSectionStyle}>
            <Text style={footerTextStyle}>
              You are receiving this email as an administrator on Erudian360.
            </Text>
            <Text style={footerTextStyle}>
              No longer wish to receive platform marketing or broadcast emails?{" "}
              <Link href={unsubscribeUrl} style={unsubscribeLinkStyle}>
                Unsubscribe here
              </Link>
              .
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default BroadcastEmail;

const mainStyle: React.CSSProperties = {
  backgroundColor: "#f8fafc",
  fontFamily:
    "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  padding: "32px 16px",
};

const containerStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "16px",
  margin: "0 auto",
  maxWidth: "600px",
  overflow: "hidden",
};

const headerBannerStyle: React.CSSProperties = {
  backgroundColor: "#3882f6",
  padding: "28px 32px",
};

const brandEyebrowStyle: React.CSSProperties = {
  color: "#dbeafe",
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "0.08em",
  margin: "0 0 8px",
};

const headingStyle: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "22px",
  fontWeight: 700,
  lineHeight: "1.3",
  margin: "0",
};

const schoolBadgeStyle: React.CSSProperties = {
  color: "#eff6ff",
  fontSize: "13px",
  fontWeight: 500,
  margin: "8px 0 0",
};

const contentSectionStyle: React.CSSProperties = {
  padding: "28px 32px 20px",
};

const greetingStyle: React.CSSProperties = {
  color: "#0f172a",
  fontSize: "15px",
  fontWeight: 600,
  margin: "0 0 16px",
};

const paragraphStyle: React.CSSProperties = {
  color: "#334155",
  fontSize: "14px",
  lineHeight: "1.65",
  margin: "0 0 14px",
};

const buttonWrapperStyle: React.CSSProperties = {
  paddingTop: "12px",
  paddingBottom: "8px",
};

const ctaButtonStyle: React.CSSProperties = {
  backgroundColor: "#3882f6",
  borderRadius: "10px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "14px",
  fontWeight: 600,
  padding: "12px 22px",
  textDecoration: "none",
};

const hrStyle: React.CSSProperties = {
  borderColor: "#e2e8f0",
  margin: "0 32px",
};

const footerSectionStyle: React.CSSProperties = {
  padding: "20px 32px 28px",
};

const footerTextStyle: React.CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  lineHeight: "1.5",
  margin: "0 0 6px",
};

const unsubscribeLinkStyle: React.CSSProperties = {
  color: "#2563eb",
  textDecoration: "underline",
};
