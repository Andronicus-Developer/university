"use server";

import { Resend } from "resend";
import { createAdminClient, createClient } from "@/utils/supabase/server";
import { createUnsubscribeToken } from "@/lib/email/unsubscribe-token";
import { BroadcastEmail } from "@/emails/BroadcastEmail";

export interface BroadcastTargetSchool {
  id: string;
  name: string;
  subscribedAdminCount: number;
}

export interface EmailComposerMetadata {
  schools: BroadcastTargetSchool[];
  totalSubscribedAdmins: number;
  resendConfigured: boolean;
}

export interface SendBroadcastInput {
  targetScope: "all_school_admins" | "specific_school";
  schoolId?: string;
  subject: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface SendBroadcastResult {
  ok: boolean;
  sentCount?: number;
  skippedCount?: number;
  error?: string;
}

const SCHOOL_ADMIN_ROLES = ["school_admin", "system_admin", "admin", "administrator"];
const SUPER_ADMIN_ROLES = new Set(["super_admin", "superadmin"]);

function getBaseAppUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://erudian360.com";
  return raw.replace(/\/+$/, "");
}

function isUsableResendKey(key?: string | null): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  return (
    trimmed.startsWith("re_") &&
    trimmed !== "re_your_resend_api_key_here" &&
    trimmed.length > 10
  );
}

async function resolveVerifiedSuperAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Unauthorized: Please sign in.");
  }

  const adminClient = createAdminClient();
  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("id, role, email")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error("Could not verify user permissions.");
  }

  const dbRole = String(profile?.role || "").toLowerCase();
  const appMetaRole = String(user.app_metadata?.role || "").toLowerCase();
  const isRootEmail =
    user.email?.trim().toLowerCase() === "superadmin@university.edu.gh";

  if (
    !SUPER_ADMIN_ROLES.has(dbRole) &&
    !SUPER_ADMIN_ROLES.has(appMetaRole) &&
    !isRootEmail
  ) {
    throw new Error("Forbidden: Super Admin access required.");
  }

  return { user, adminClient };
}

export async function getSuperAdminEmailComposerData(): Promise<{
  ok: boolean;
  data?: EmailComposerMetadata;
  error?: string;
}> {
  try {
    const { adminClient } = await resolveVerifiedSuperAdmin();

    const [schoolsRes, adminsRes] = await Promise.all([
      adminClient.from("schools").select("id, name").order("name", { ascending: true }),
      adminClient
        .from("profiles")
        .select("id, school_id, email, role, unsubscribed")
        .in("role", SCHOOL_ADMIN_ROLES)
        .eq("unsubscribed", false)
        .not("email", "is", null),
    ]);

    if (schoolsRes.error) {
      return { ok: false, error: schoolsRes.error.message };
    }
    if (adminsRes.error) {
      return { ok: false, error: adminsRes.error.message };
    }

    const adminRows = (adminsRes.data || []).filter(
      (a) => typeof a.email === "string" && a.email.includes("@")
    );
    const countsBySchool = new Map<string, number>();
    for (const row of adminRows) {
      if (row.school_id) {
        countsBySchool.set(
          row.school_id,
          (countsBySchool.get(row.school_id) || 0) + 1
        );
      }
    }

    const schools: BroadcastTargetSchool[] = (schoolsRes.data || []).map((s) => ({
      id: s.id,
      name: s.name,
      subscribedAdminCount: countsBySchool.get(s.id) || 0,
    }));

    return {
      ok: true,
      data: {
        schools,
        totalSubscribedAdmins: adminRows.length,
        resendConfigured: isUsableResendKey(process.env.RESEND_API_KEY),
      },
    };
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to load email targets.",
    };
  }
}

export async function sendBroadcastEmail(
  input: SendBroadcastInput
): Promise<SendBroadcastResult> {
  try {
    const { adminClient } = await resolveVerifiedSuperAdmin();

    const subject = String(input.subject || "").trim();
    const body = String(input.body || "").trim();
    const ctaLabel = String(input.ctaLabel || "").trim();
    const ctaUrl = String(input.ctaUrl || "").trim();

    if (!subject || subject.length < 3) {
      return { ok: false, error: "Subject must be at least 3 characters." };
    }
    if (!body || body.length < 10) {
      return { ok: false, error: "Message body must be at least 10 characters." };
    }
    if (input.targetScope === "specific_school" && !input.schoolId) {
      return { ok: false, error: "Please select a target school." };
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!isUsableResendKey(apiKey)) {
      return {
        ok: false,
        error:
          "RESEND_API_KEY is missing or invalid in server environment variables.",
      };
    }

    let query = adminClient
      .from("profiles")
      .select("id, full_name, email, school_id, unsubscribed, schools(name)")
      .in("role", SCHOOL_ADMIN_ROLES)
      .eq("unsubscribed", false)
      .not("email", "is", null);

    if (input.targetScope === "specific_school" && input.schoolId) {
      query = query.eq("school_id", input.schoolId);
    }

    const { data: recipients, error: queryError } = await query;
    if (queryError) {
      return { ok: false, error: queryError.message };
    }

    const validRecipients = (recipients || []).filter(
      (r) => typeof r.email === "string" && r.email.includes("@")
    );

    if (validRecipients.length === 0) {
      return {
        ok: false,
        error: "No subscribed School Admin recipients matched your selection.",
      };
    }

    const resend = new Resend(apiKey);
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
    const fromHeader = `Erudian360 <${fromEmail}>`;
    const baseUrl = getBaseAppUrl();

    const payloads = validRecipients.map((recipient) => {
      const token = createUnsubscribeToken(recipient.id);
      const unsubscribeUrl = `${baseUrl}/api/unsubscribe?token=${encodeURIComponent(
        token
      )}`;
      const schoolRecord = Array.isArray(recipient.schools)
        ? recipient.schools[0]
        : recipient.schools;
      const schoolName =
        (schoolRecord as { name?: string } | null)?.name || undefined;

      return {
        from: fromHeader,
        to: [recipient.email as string],
        subject,
        headers: {
          "List-Unsubscribe": `<${unsubscribeUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
        react: BroadcastEmail({
          recipientName: recipient.full_name || "School Administrator",
          schoolName,
          subject,
          body,
          ctaLabel: ctaLabel || undefined,
          ctaUrl: ctaUrl || undefined,
          unsubscribeUrl,
        }),
      };
    });

    // Resend batch.send supports up to 100 emails per request
    const CHUNK_SIZE = 100;
    let totalSent = 0;

    for (let i = 0; i < payloads.length; i += CHUNK_SIZE) {
      const chunk = payloads.slice(i, i + CHUNK_SIZE);
      const { data: batchResult, error: batchError } =
        await resend.batch.send(chunk);

      if (batchError) {
        return {
          ok: false,
          sentCount: totalSent,
          error: batchError.message || "Resend batch delivery failed.",
        };
      }

      totalSent += batchResult?.data?.length || chunk.length;
    }

    return {
      ok: true,
      sentCount: totalSent,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to send broadcast email.",
    };
  }
}
