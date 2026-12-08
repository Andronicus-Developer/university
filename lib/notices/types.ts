export const NOTICE_AUDIENCE_OPTIONS = [
  "all",
  "teachers",
  "students",
  "staff",
] as const;

export type NoticeAudience = (typeof NOTICE_AUDIENCE_OPTIONS)[number];

export const NOTICE_INDIVIDUAL_AUDIENCES: Exclude<NoticeAudience, "all">[] = [
  "teachers",
  "students",
  "staff",
];

export const NOTICE_CATEGORIES = [
  "general",
  "urgent",
  "event",
  "academic",
  "exam",
] as const;

export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number];

export interface NoticeRecord {
  id: string;
  school_id: string;
  author_id?: string | null;
  author_name?: string | null;
  title: string;
  content: string;
  category: NoticeCategory;
  target_audiences: NoticeAudience[];
  is_pinned: boolean;
  publish_at: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export const NOTICE_AUDIENCE_LABELS: Record<NoticeAudience, string> = {
  all: "All Users",
  teachers: "Teachers",
  students: "Students",
  staff: "Staff",
};

export const NOTICE_CATEGORY_LABELS: Record<NoticeCategory, string> = {
  general: "General",
  urgent: "Urgent",
  event: "Event",
  academic: "Academic",
  exam: "Examination",
};

export const SYSTEM_ADMIN_NOTICE_ROLES = new Set([
  "superadmin",
  "super_admin",
  "system_admin",
  "school_admin",
  "admin",
  "administrator",
]);

const TEACHER_ROLES = new Set(["teacher", "instructor", "lecturer"]);
const STUDENT_ROLES = new Set(["student"]);
const NON_TEACHING_STAFF_ROLES = new Set([
  "staff",
  "non_teaching_staff",
  "registrar",
  "academic_affairs_officer",
  "admissions_officer",
  "finance_officer",
  "bursar",
  "accountant",
  "librarian",
  "hostel_officer",
  "hr_officer",
  "auditor",
  "academic_advisor",
  "advisor",
  "dean",
  "head_of_department",
  "vice_chancellor",
]);

/**
 * Normalizes multi-select target audience choices:
 * - Selecting "all" overrides individual selections -> ["all"]
 * - Selecting all three individual groups ("teachers", "students", "staff") also normalizes -> ["all"]
 * - Invalid entries are stripped; defaults to ["all"] if empty
 */
export function normalizeTargetAudiences(
  input: unknown
): NoticeAudience[] {
  const rawList = Array.isArray(input)
    ? input
    : typeof input === "string"
    ? input.split(",")
    : [];

  const valid = new Set<NoticeAudience>();
  for (const item of rawList) {
    const clean = String(item || "")
      .trim()
      .toLowerCase() as NoticeAudience;
    if ((NOTICE_AUDIENCE_OPTIONS as readonly string[]).includes(clean)) {
      valid.add(clean);
    }
  }

  if (valid.size === 0 || valid.has("all")) {
    return ["all"];
  }

  if (
    NOTICE_INDIVIDUAL_AUDIENCES.every((group) => valid.has(group))
  ) {
    return ["all"];
  }

  return NOTICE_INDIVIDUAL_AUDIENCES.filter((group) => valid.has(group));
}

export function normalizeNoticeCategory(input: unknown): NoticeCategory {
  const clean = String(input || "")
    .trim()
    .toLowerCase() as NoticeCategory;
  if ((NOTICE_CATEGORIES as readonly string[]).includes(clean)) {
    return clean;
  }
  return "general";
}

export function isSystemAdminRoleList(roles: string[]): boolean {
  return roles.some((r) =>
    SYSTEM_ADMIN_NOTICE_ROLES.has(String(r || "").trim().toLowerCase())
  );
}

export function mapRolesToAudienceGroup(
  roles: string[]
): Exclude<NoticeAudience, "all"> {
  const normalized = roles.map((r) => String(r || "").trim().toLowerCase());
  if (normalized.some((r) => TEACHER_ROLES.has(r))) {
    return "teachers";
  }
  if (normalized.some((r) => STUDENT_ROLES.has(r))) {
    return "students";
  }
  if (normalized.some((r) => NON_TEACHING_STAFF_ROLES.has(r))) {
    return "staff";
  }
  return "staff";
}

export function getNoticeScheduleStatus(
  notice: Pick<NoticeRecord, "publish_at" | "expires_at">,
  nowMs = Date.now()
): "active" | "scheduled" | "expired" {
  const publishMs = notice.publish_at ? Date.parse(notice.publish_at) : 0;
  if (!Number.isNaN(publishMs) && publishMs > nowMs) {
    return "scheduled";
  }
  if (notice.expires_at) {
    const expiresMs = Date.parse(notice.expires_at);
    if (!Number.isNaN(expiresMs) && expiresMs < nowMs) {
      return "expired";
    }
  }
  return "active";
}

export function noticeMatchesAudience(
  notice: Pick<NoticeRecord, "target_audiences">,
  audienceGroup: Exclude<NoticeAudience, "all"> | "all"
): boolean {
  const targets = normalizeTargetAudiences(notice.target_audiences);
  if (audienceGroup === "all") return true;
  return targets.includes("all") || targets.includes(audienceGroup);
}
