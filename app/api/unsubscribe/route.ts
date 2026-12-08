import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/server";
import { verifyUnsubscribeToken } from "@/lib/email/unsubscribe-token";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderStatusHtml(title: string, message: string, success: boolean) {
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  const badgeColor = success ? "#16a34a" : "#dc2626";
  const badgeBg = success ? "#dcfce7" : "#fee2e2";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle} — Erudian360</title>
</head>
<body style="margin:0;padding:40px 16px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <main style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:32px;text-align:center;">
    <div style="display:inline-block;padding:6px 12px;border-radius:999px;background:${badgeBg};color:${badgeColor};font-size:12px;font-weight:700;margin-bottom:16px;">
      ${success ? "Preferences Updated" : "Invalid Request"}
    </div>
    <h1 style="font-size:20px;margin:0 0 12px;">${safeTitle}</h1>
    <p style="font-size:14px;line-height:1.6;color:#475569;margin:0 0 24px;">${safeMessage}</p>
    <a href="/" style="display:inline-block;padding:10px 20px;border-radius:10px;background:#3882f6;color:#ffffff;font-size:13px;font-weight:600;text-decoration:none;">
      Return to Erudian360
    </a>
  </main>
</body>
</html>`;
}

async function processUnsubscribeToken(token: string) {
  const verification = verifyUnsubscribeToken(token);
  if (!verification.valid) {
    return { ok: false as const, status: 400, message: verification.reason };
  }

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from("profiles")
    .update({ unsubscribed: true, updated_at: new Date().toISOString() })
    .eq("id", verification.userId)
    .select("id, email")
    .maybeSingle();

  if (error) {
    return {
      ok: false as const,
      status: 500,
      message: "Unable to update your email preferences right now.",
    };
  }

  if (!data) {
    return {
      ok: false as const,
      status: 404,
      message: "Subscriber profile could not be found.",
    };
  }

  return {
    ok: true as const,
    status: 200,
    email: data.email || "",
    message:
      "You have been unsubscribed from Erudian360 marketing and broadcast emails. Essential account security notices are unaffected.",
  };
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  const result = await processUnsubscribeToken(token);

  return new NextResponse(
    renderStatusHtml(
      result.ok ? "You Are Unsubscribed" : "Unsubscribe Link Invalid",
      result.message,
      result.ok
    ),
    {
      status: result.status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: NextRequest) {
  let token = request.nextUrl.searchParams.get("token") || "";
  if (!token) {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = (await request.json().catch(() => ({}))) as { token?: string };
      token = String(body.token || "");
    }
  }

  const result = await processUnsubscribeToken(token);
  return NextResponse.json(
    { ok: result.ok, message: result.message },
    { status: result.status }
  );
}
