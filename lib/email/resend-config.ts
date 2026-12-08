import {
  createAdminClient as createFallbackAdminClient,
  createDirectAdminClient,
} from "@/lib/supabase/admin";

export interface ResolvedResendConfig {
  apiKey: string;
  fromEmail: string;
  senderName: string;
  source: "env" | "integration" | "none";
  integrationDisabled: boolean;
}

export function normalizeResendKey(raw?: string | null): string {
  if (!raw) return "";
  let trimmed = String(raw).trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  if (trimmed.toLowerCase().startsWith("bearer ")) {
    trimmed = trimmed.slice(7).trim();
  }
  return trimmed;
}

export function isUsableResendKey(key?: string | null): key is string {
  const normalized = normalizeResendKey(key);
  return (
    normalized.startsWith("re_") &&
    normalized !== "re_your_resend_api_key_here" &&
    normalized.length > 10
  );
}

interface RawIntegrationRow {
  slug?: string;
  is_enabled?: boolean;
  config?: Record<string, unknown> | null;
  secrets?: Record<string, unknown> | null;
}

function extractIntegrationResend(row: RawIntegrationRow | null): {
  apiKey: string;
  fromEmail: string;
  senderName: string;
  isEnabled: boolean;
} {
  const secrets =
    row?.secrets && typeof row.secrets === "object" ? row.secrets : {};
  const config =
    row?.config && typeof row.config === "object" ? row.config : {};

  const candidateKey = normalizeResendKey(
    String(
      secrets.api_key ??
        secrets.apiKey ??
        config.api_key ??
        config.apiKey ??
        ""
    )
  );

  const fromEmail = String(
    config.from_email ?? config.fromEmail ?? ""
  ).trim();
  const senderName = String(
    config.from_name ?? config.fromName ?? ""
  ).trim();

  return {
    apiKey: isUsableResendKey(candidateKey) ? candidateKey : "",
    fromEmail,
    senderName,
    isEnabled: Boolean(row?.is_enabled),
  };
}

async function queryIntegrationRows(
  client: ReturnType<typeof createDirectAdminClient>
): Promise<RawIntegrationRow[]> {
  try {
    const { data, error } = await (client as unknown as {
      from: (table: string) => {
        select: (cols: string) => Promise<{
          data: RawIntegrationRow[] | null;
          error: unknown;
        }>;
      };
    })
      .from("platform_integrations")
      .select("slug, is_enabled, config, secrets");

    if (error || !Array.isArray(data)) return [];
    return data.filter((row) => {
      const slug = String(row?.slug || "").trim().toLowerCase();
      return slug === "resend-email" || slug === "resend" || slug.includes("resend");
    });
  } catch {
    return [];
  }
}

export async function resolveResendConfig(): Promise<ResolvedResendConfig> {
  const defaultFromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
  const defaultSenderName =
    process.env.RESEND_FROM_NAME?.trim() || "Erudian360";

  const envKey = normalizeResendKey(process.env.RESEND_API_KEY);
  if (isUsableResendKey(envKey)) {
    return {
      apiKey: envKey,
      fromEmail: defaultFromEmail,
      senderName: defaultSenderName,
      source: "env",
      integrationDisabled: false,
    };
  }

  // Fallback to Super Admin Platform Integrations (`resend-email` or legacy `resend`)
  const clients: Array<() => ReturnType<typeof createDirectAdminClient>> = [
    createDirectAdminClient,
    createFallbackAdminClient,
  ];

  let disabledRowWithKey: ReturnType<typeof extractIntegrationResend> | null =
    null;

  for (const makeClient of clients) {
    let rows: RawIntegrationRow[] = [];
    try {
      rows = await queryIntegrationRows(makeClient());
    } catch {
      rows = [];
    }

    // Prefer `resend-email` over legacy `resend`
    const sorted = [...rows].sort((a, b) => {
      const sa = String(a.slug || "").toLowerCase();
      const sb = String(b.slug || "").toLowerCase();
      if (sa === "resend-email" && sb !== "resend-email") return -1;
      if (sb === "resend-email" && sa !== "resend-email") return 1;
      return 0;
    });

    for (const row of sorted) {
      const parsed = extractIntegrationResend(row);
      if (parsed.apiKey && parsed.isEnabled) {
        return {
          apiKey: parsed.apiKey,
          fromEmail: parsed.fromEmail || defaultFromEmail,
          senderName: parsed.senderName || defaultSenderName,
          source: "integration",
          integrationDisabled: false,
        };
      }
      if (parsed.apiKey && !parsed.isEnabled && !disabledRowWithKey) {
        disabledRowWithKey = parsed;
      }
    }
  }

  if (disabledRowWithKey) {
    return {
      apiKey: "",
      fromEmail: disabledRowWithKey.fromEmail || defaultFromEmail,
      senderName: disabledRowWithKey.senderName || defaultSenderName,
      source: "integration",
      integrationDisabled: true,
    };
  }

  return {
    apiKey: "",
    fromEmail: defaultFromEmail,
    senderName: defaultSenderName,
    source: "none",
    integrationDisabled: false,
  };
}
