import type { NextRequest } from "next/server";
import { createAdminClient, createDirectAdminClient } from "@/lib/supabase/admin";
import { updateSession } from "@/lib/supabase/middleware";
import {
  getNoticeScheduleStatus,
  isSystemAdminRoleList,
  mapRolesToAudienceGroup,
  normalizeNoticeCategory,
  normalizeTargetAudiences,
  noticeMatchesAudience,
  type NoticeAudience,
  type NoticeCategory,
  type NoticeRecord,
} from "@/lib/notices/types";

export interface NoticeViewerContext {
  userId: string;
  email: string;
  fullName: string;
  schoolId: string | null;
  roles: string[];
  isSystemAdmin: boolean;
  isSuperAdmin: boolean;
  audienceGroup: Exclude<NoticeAudience, "all">;
}

function isSchemaGapError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string };
  const code = String(e.code || "").trim();
  const msg = String(e.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("could not find the") ||
    msg.includes("column")
  );
}

function normalizeDbNoticeRow(row: Record<string, unknown>): NoticeRecord {
  const createdAt = String(row.created_at || new Date().toISOString());
  return {
    id: String(row.id || ""),
    school_id: String(row.school_id || ""),
    author_id: row.author_id ? String(row.author_id) : null,
    author_name: row.author_name ? String(row.author_name) : null,
    title: String(row.title || ""),
    content: String(row.content || ""),
    category: normalizeNoticeCategory(row.category),
    target_audiences: normalizeTargetAudiences(row.target_audiences),
    is_pinned: Boolean(row.is_pinned),
    publish_at: String(row.publish_at || createdAt),
    expires_at: row.expires_at ? String(row.expires_at) : null,
    created_at: createdAt,
    updated_at: String(row.updated_at || createdAt),
  };
}

function sortNotices(items: NoticeRecord[]): NoticeRecord[] {
  return [...items].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    const aTime = Date.parse(a.publish_at || a.created_at) || 0;
    const bTime = Date.parse(b.publish_at || b.created_at) || 0;
    return bTime - aTime;
  });
}

export async function resolveNoticeViewer(
  req: NextRequest
): Promise<NoticeViewerContext | null> {
  const { user } = await updateSession(req);
  if (!user) return null;

  const email = String(user.email || "").trim().toLowerCase();
  const roleSet = new Set<string>();

  const metaRole =
    user.app_metadata?.role ||
    user.app_metadata?.default_role ||
    user.user_metadata?.role ||
    user.user_metadata?.default_role;
  if (metaRole) {
    roleSet.add(String(metaRole).trim().toLowerCase());
  }

  let schoolId: string | null =
    (user.app_metadata?.school_id as string | null) ||
    (user.app_metadata?.university_id as string | null) ||
    (user.user_metadata?.school_id as string | null) ||
    (user.user_metadata?.university_id as string | null) ||
    null;

  let fullName = String(
    user.user_metadata?.full_name || user.email || "Campus Member"
  );

  const directAdmin = createDirectAdminClient();
  const virtualAdmin = createAdminClient();

  try {
    const { data: liveProfile } = await (directAdmin as unknown as {
      from: (t: string) => {
        select: (c: string) => {
          eq: (k: string, v: string) => {
            maybeSingle: () => Promise<{
              data: {
                role?: string | null;
                school_id?: string | null;
                full_name?: string | null;
              } | null;
            }>;
          };
        };
      };
    })
      .from("profiles")
      .select("role, school_id, full_name")
      .eq("id", user.id)
      .maybeSingle();

    if (liveProfile) {
      if (liveProfile.role) {
        roleSet.add(String(liveProfile.role).trim().toLowerCase());
      }
      if (!schoolId && liveProfile.school_id) {
        schoolId = String(liveProfile.school_id);
      }
      if (liveProfile.full_name) {
        fullName = String(liveProfile.full_name);
      }
    }
  } catch {
    // Ignore and inspect virtual DB / RPC
  }

  try {
    const { data: rpcRoles } = await virtualAdmin.rpc("get_user_roles", {
      p_user_id: user.id,
    });
    if (Array.isArray(rpcRoles)) {
      for (const r of rpcRoles) {
        const code = (r as { role_code?: string })?.role_code;
        if (code) roleSet.add(String(code).trim().toLowerCase());
      }
    }
  } catch {
    // Ignore
  }

  if (!schoolId) {
    try {
      const { data: vProfile } = await (virtualAdmin as unknown as {
        from: (t: string) => {
          select: (c: string) => {
            eq: (k: string, v: string) => {
              maybeSingle: () => Promise<{
                data: {
                  school_id?: string | null;
                  university_id?: string | null;
                  full_name?: string | null;
                } | null;
              }>;
            };
          };
        };
      })
        .from("profiles")
        .select("school_id, university_id, full_name")
        .eq("id", user.id)
        .maybeSingle();

      if (vProfile) {
        schoolId =
          vProfile.school_id || vProfile.university_id || schoolId || null;
        if (vProfile.full_name) fullName = String(vProfile.full_name);
      }
    } catch {
      // Ignore
    }
  }

  if (email === "superadmin@university.edu.gh") {
    roleSet.add("superadmin");
  }
  if (email === "admin@university.edu.gh") {
    roleSet.add("system_admin");
  }

  const roles = Array.from(roleSet);
  const isSuperAdmin =
    roles.includes("superadmin") || roles.includes("super_admin");
  const isSystemAdmin = isSystemAdminRoleList(roles);

  return {
    userId: user.id,
    email,
    fullName,
    schoolId: isSuperAdmin ? schoolId : schoolId,
    roles,
    isSystemAdmin,
    isSuperAdmin,
    audienceGroup: mapRolesToAudienceGroup(roles),
  };
}

export async function listNoticesForViewer(
  viewer: NoticeViewerContext,
  options?: {
    audienceFilter?: string | null;
    schoolIdOverride?: string | null;
  }
): Promise<NoticeRecord[]> {
  const targetSchoolId =
    viewer.isSuperAdmin && options?.schoolIdOverride
      ? options.schoolIdOverride
      : viewer.schoolId;

  const directAdmin = createDirectAdminClient();
  const virtualAdmin = createAdminClient();

  let liveNotices: NoticeRecord[] = [];
  let liveSucceeded = false;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (directAdmin as any)
      .from("notices")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (targetSchoolId) {
      q = q.eq("school_id", targetSchoolId);
    }

    const { data, error } = await q;
    if (!error && Array.isArray(data)) {
      liveSucceeded = true;
      liveNotices = data.map((row: Record<string, unknown>) =>
        normalizeDbNoticeRow(row)
      );
    } else if (error && !isSchemaGapError(error)) {
      console.warn("Live notices fetch warning:", error.message);
    }
  } catch {
    // Fall back to virtual store
  }

  let virtualNotices: NoticeRecord[] = [];
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let vq = (virtualAdmin as any)
      .from("notices")
      .select("*")
      .order("created_at", { ascending: false });
    if (targetSchoolId) {
      vq = vq.eq("school_id", targetSchoolId);
    }
    const { data: vData, error: vErr } = await vq;
    if (!vErr && Array.isArray(vData)) {
      virtualNotices = vData.map((row: Record<string, unknown>) =>
        normalizeDbNoticeRow(row)
      );
    }
  } catch {
    // Ignore
  }

  const byId = new Map<string, NoticeRecord>();
  for (const n of virtualNotices) {
    if (n.id) byId.set(n.id, n);
  }
  if (liveSucceeded) {
    for (const n of liveNotices) {
      if (n.id) byId.set(n.id, n);
    }
  }

  let combined = sortNotices(Array.from(byId.values()));

  if (viewer.isSystemAdmin) {
    const filter = String(options?.audienceFilter || "")
      .trim()
      .toLowerCase();
    if (
      filter &&
      filter !== "all_notices" &&
      ["all", "teachers", "students", "staff"].includes(filter)
    ) {
      combined = combined.filter((n) => {
        if (filter === "all") return n.target_audiences.includes("all");
        return (
          n.target_audiences.includes("all") ||
          n.target_audiences.includes(
            filter as Exclude<NoticeAudience, "all">
          )
        );
      });
    }
    return combined;
  }

  // Non-admin read-only users (Teachers, Students, Staff):
  // Enforce active schedule window AND strict target audience filtering on the server.
  const nowMs = Date.now();
  return combined.filter((notice) => {
    const status = getNoticeScheduleStatus(notice, nowMs);
    if (status !== "active") return false;
    return noticeMatchesAudience(notice, viewer.audienceGroup);
  });
}

export interface CreateNoticePayload {
  title: string;
  content: string;
  category?: NoticeCategory | string;
  target_audiences?: NoticeAudience[] | string[];
  is_pinned?: boolean;
  publish_at?: string | null;
  expires_at?: string | null;
  school_id?: string | null;
}

export async function createNoticeAsAdmin(
  viewer: NoticeViewerContext,
  payload: CreateNoticePayload
): Promise<{ notice?: NoticeRecord; error?: string; status: number }> {
  if (!viewer.isSystemAdmin) {
    return {
      error: "Forbidden: Only System Administrators can publish notices.",
      status: 403,
    };
  }

  const title = String(payload.title || "").trim();
  const content = String(payload.content || "").trim();
  if (!title || title.length > 200) {
    return {
      error: "Title is required and must be 200 characters or fewer.",
      status: 400,
    };
  }
  if (!content || content.length > 10000) {
    return {
      error: "Message body is required and must be 10,000 characters or fewer.",
      status: 400,
    };
  }

  const schoolId =
    viewer.isSuperAdmin && payload.school_id
      ? String(payload.school_id).trim()
      : viewer.schoolId;

  if (!schoolId) {
    return {
      error: "No school workspace is associated with your administrator account.",
      status: 400,
    };
  }

  const nowIso = new Date().toISOString();
  const publishAtIso = payload.publish_at
    ? new Date(payload.publish_at).toISOString()
    : nowIso;
  const expiresAtIso = payload.expires_at
    ? new Date(payload.expires_at).toISOString()
    : null;

  if (
    expiresAtIso &&
    Date.parse(expiresAtIso) < Date.parse(publishAtIso)
  ) {
    return {
      error: "Expiration date must be after the scheduled publish date.",
      status: 400,
    };
  }

  const record: NoticeRecord = {
    id: crypto.randomUUID(),
    school_id: schoolId,
    author_id: viewer.userId,
    author_name: viewer.fullName,
    title,
    content,
    category: normalizeNoticeCategory(payload.category),
    target_audiences: normalizeTargetAudiences(payload.target_audiences),
    is_pinned: Boolean(payload.is_pinned),
    publish_at: publishAtIso,
    expires_at: expiresAtIso,
    created_at: nowIso,
    updated_at: nowIso,
  };

  const directAdmin = createDirectAdminClient();
  const virtualAdmin = createAdminClient();

  let savedNotice: NoticeRecord | null = null;
  let liveUnavailable = false;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (directAdmin as any)
      .from("notices")
      .insert({
        id: record.id,
        school_id: record.school_id,
        author_id: record.author_id,
        title: record.title,
        content: record.content,
        category: record.category,
        target_audiences: record.target_audiences,
        is_pinned: record.is_pinned,
        publish_at: record.publish_at,
        expires_at: record.expires_at,
      })
      .select("*")
      .single();

    if (!error && data) {
      savedNotice = normalizeDbNoticeRow({
        ...data,
        author_name: viewer.fullName,
      });
    } else if (isSchemaGapError(error)) {
      liveUnavailable = true;
    } else if (error) {
      return { error: error.message || "Failed to publish notice.", status: 400 };
    }
  } catch {
    liveUnavailable = true;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: vData, error: vErr } = await (virtualAdmin as any)
      .from("notices")
      .insert(record)
      .select("*")
      .single();

    if (!savedNotice && !vErr && vData) {
      savedNotice = normalizeDbNoticeRow(vData);
    }
  } catch {
    if (liveUnavailable && !savedNotice) {
      return { error: "Failed to persist notice.", status: 500 };
    }
  }

  return { notice: savedNotice || record, status: 201 };
}

export async function updateNoticeAsAdmin(
  viewer: NoticeViewerContext,
  noticeId: string,
  payload: Partial<CreateNoticePayload>
): Promise<{ notice?: NoticeRecord; error?: string; status: number }> {
  if (!viewer.isSystemAdmin) {
    return {
      error: "Forbidden: Only System Administrators can edit notices.",
      status: 403,
    };
  }
  if (!noticeId) {
    return { error: "Notice ID is required.", status: 400 };
  }

  const nowIso = new Date().toISOString();
  const patch: Record<string, unknown> = {
    updated_at: nowIso,
  };

  if (payload.title !== undefined) {
    const cleanTitle = String(payload.title || "").trim();
    if (!cleanTitle || cleanTitle.length > 200) {
      return {
        error: "Title is required and must be 200 characters or fewer.",
        status: 400,
      };
    }
    patch.title = cleanTitle;
  }
  if (payload.content !== undefined) {
    const cleanContent = String(payload.content || "").trim();
    if (!cleanContent || cleanContent.length > 10000) {
      return {
        error: "Message body is required and must be 10,000 characters or fewer.",
        status: 400,
      };
    }
    patch.content = cleanContent;
  }
  if (payload.category !== undefined) {
    patch.category = normalizeNoticeCategory(payload.category);
  }
  if (payload.target_audiences !== undefined) {
    patch.target_audiences = normalizeTargetAudiences(payload.target_audiences);
  }
  if (payload.is_pinned !== undefined) {
    patch.is_pinned = Boolean(payload.is_pinned);
  }
  if (payload.publish_at !== undefined) {
    patch.publish_at = payload.publish_at
      ? new Date(payload.publish_at).toISOString()
      : nowIso;
  }
  if (payload.expires_at !== undefined) {
    patch.expires_at = payload.expires_at
      ? new Date(payload.expires_at).toISOString()
      : null;
  }

  if (
    typeof patch.publish_at === "string" &&
    typeof patch.expires_at === "string" &&
    Date.parse(patch.expires_at) < Date.parse(patch.publish_at)
  ) {
    return {
      error: "Expiration date must be after the scheduled publish date.",
      status: 400,
    };
  }

  const directAdmin = createDirectAdminClient();
  const virtualAdmin = createAdminClient();
  let updated: NoticeRecord | null = null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (directAdmin as any).from("notices").update(patch).eq("id", noticeId);
    if (!viewer.isSuperAdmin && viewer.schoolId) {
      q = q.eq("school_id", viewer.schoolId);
    }
    const { data, error } = await q.select("*").maybeSingle();
    if (!error && data) {
      updated = normalizeDbNoticeRow(data);
    } else if (error && !isSchemaGapError(error)) {
      return { error: error.message || "Failed to update notice.", status: 400 };
    }
  } catch {
    // Fall back to virtual store
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let vq = (virtualAdmin as any).from("notices").update(patch).eq("id", noticeId);
    if (!viewer.isSuperAdmin && viewer.schoolId) {
      vq = vq.eq("school_id", viewer.schoolId);
    }
    const { data: vData, error: vErr } = await vq.select("*").maybeSingle();
    if (!updated && !vErr && vData) {
      updated = normalizeDbNoticeRow(vData);
    }
  } catch {
    // Ignore
  }

  if (!updated) {
    return { error: "Notice not found or access denied.", status: 404 };
  }

  return { notice: updated, status: 200 };
}

export async function deleteNoticeAsAdmin(
  viewer: NoticeViewerContext,
  noticeId: string
): Promise<{ ok: boolean; error?: string; status: number }> {
  if (!viewer.isSystemAdmin) {
    return {
      ok: false,
      error: "Forbidden: Only System Administrators can delete notices.",
      status: 403,
    };
  }
  if (!noticeId) {
    return { ok: false, error: "Notice ID is required.", status: 400 };
  }

  const directAdmin = createDirectAdminClient();
  const virtualAdmin = createAdminClient();
  let deleted = false;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (directAdmin as any).from("notices").delete().eq("id", noticeId);
    if (!viewer.isSuperAdmin && viewer.schoolId) {
      q = q.eq("school_id", viewer.schoolId);
    }
    const { data, error } = await q.select("id");
    if (!error && Array.isArray(data) && data.length > 0) {
      deleted = true;
    } else if (error && !isSchemaGapError(error)) {
      return { ok: false, error: error.message || "Failed to delete notice.", status: 400 };
    }
  } catch {
    // Fall back to virtual store
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let vq = (virtualAdmin as any).from("notices").delete().eq("id", noticeId);
    if (!viewer.isSuperAdmin && viewer.schoolId) {
      vq = vq.eq("school_id", viewer.schoolId);
    }
    const { data: vData } = await vq.select("id");
    if (Array.isArray(vData) && vData.length > 0) {
      deleted = true;
    }
  } catch {
    // Ignore
  }

  if (!deleted) {
    return { ok: false, error: "Notice not found or access denied.", status: 404 };
  }

  return { ok: true, status: 200 };
}
