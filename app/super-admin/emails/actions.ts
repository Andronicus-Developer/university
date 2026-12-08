"use server";

import { Resend } from "resend";
import { createAdminClient, createClient } from "@/utils/supabase/server";
import { createUnsubscribeToken } from "@/lib/email/unsubscribe-token";
import {
  isUsableResendKey,
  resolveResendConfig,
} from "@/lib/email/resend-config";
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
  resendIntegrationDisabled?: boolean;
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

    const resendConfig = await resolveResendConfig();

    return {
      ok: true,
      data: {
        schools,
        totalSubscribedAdmins: adminRows.length,
        resendConfigured: isUsableResendKey(resendConfig.apiKey),
        resendIntegrationDisabled: resendConfig.integrationDisabled,
      },
    };
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to load email targets.",
    };
  }
}

export async function enableResendIntegrationAction(): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const { user } = await resolveVerifiedSuperAdmin();
    const {
      getPlatformIntegrationBySlug,
      savePlatformIntegration,
    } = await import("@/lib/superadmin/integrations-service");

    const existing = await getPlatformIntegrationBySlug("resend-email");
    if (!existing?.hasSecrets?.api_key) {
      return {
        ok: false,
        error:
          "No saved Resend API key found yet. Please add your API key in Super Admin -> Integrations.",
      };
    }

    await savePlatformIntegration({
      slug: "resend-email",
      isEnabled: true,
      mode: existing.mode || "live",
      config: existing.config || {},
      secretUpdates: {},
      updatedBy: user?.id || null,
    });

    return { ok: true };
  } catch (err: unknown) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to enable Resend integration.",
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

    const resendConfig = await resolveResendConfig();
    if (!isUsableResendKey(resendConfig.apiKey)) {
      return {
        ok: false,
        error: resendConfig.integrationDisabled
          ? "Your Resend API key is saved in Integrations, but the integration is currently disabled. Enable 'Resend Transactional Email Engine' in Super Admin -> Integrations."
          : "RESEND_API_KEY is not configured. Add RESEND_API_KEY to your server environment or save it under Super Admin -> Integrations -> Resend Transactional Email Engine.",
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

    const resend = new Resend(resendConfig.apiKey);
    const fromHeader = `${resendConfig.senderName} <${resendConfig.fromEmail}>`;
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
