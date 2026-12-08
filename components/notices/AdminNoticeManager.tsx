"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  getNoticeScheduleStatus,
  NOTICE_AUDIENCE_LABELS,
  NOTICE_CATEGORIES,
  NOTICE_CATEGORY_LABELS,
  NOTICE_INDIVIDUAL_AUDIENCES,
  normalizeTargetAudiences,
  type NoticeAudience,
  type NoticeCategory,
  type NoticeRecord,
} from "@/lib/notices/types";
import {
  Calendar,
  Check,
  Clock,
  Filter,
  Loader2,
  Megaphone,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";

type AudienceFilterTab = "all_posted" | NoticeAudience;

const CATEGORY_STYLES: Record<NoticeCategory, string> = {
  general:
    "bg-[#EFF6FF] text-[#3882F6] border-[#3882F6]/25 dark:bg-[#3882F6]/15 dark:text-[#93C5FD]",
  urgent:
    "bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-rose-300",
  event:
    "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300",
  academic:
    "bg-indigo-500/10 text-indigo-700 border-indigo-500/25 dark:text-indigo-300",
  exam: "bg-amber-500/10 text-amber-700 border-amber-500/25 dark:text-amber-300",
};

const AUDIENCE_BADGE_STYLES: Record<NoticeAudience, string> = {
  all: "bg-[#3882F6]/10 text-[#2563EB] border-[#3882F6]/30 dark:text-[#93C5FD]",
  teachers:
    "bg-violet-500/10 text-violet-700 border-violet-500/25 dark:text-violet-300",
  students:
    "bg-sky-500/10 text-sky-700 border-sky-500/25 dark:text-sky-300",
  staff:
    "bg-teal-500/10 text-teal-700 border-teal-500/25 dark:text-teal-300",
};

function toDateTimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatReadableDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AdminNoticeManager() {
  const [notices, setNotices] = useState<NoticeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [audienceFilter, setAudienceFilter] =
    useState<AudienceFilterTab>("all_posted");
  const [categoryFilter, setCategoryFilter] = useState<"all" | NoticeCategory>(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Form State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<NoticeCategory>("general");
  const [targetAudiences, setTargetAudiences] = useState<NoticeAudience[]>([
    "all",
  ]);
  const [isPinned, setIsPinned] = useState(false);
  const [publishAt, setPublishAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const fetchNotices = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/notices", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Failed to load notices.");
        return;
      }
      setNotices(Array.isArray(data.notices) ? data.notices : []);
    } catch {
      toast.error("Network error while loading notices.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const res = await fetch("/api/notices", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          toast.error(data?.error || "Failed to load notices.");
          return;
        }
        setNotices(Array.isArray(data.notices) ? data.notices : []);
      } catch {
        if (active) {
          toast.error("Network error while loading notices.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingNotice(null);
    setTitle("");
    setContent("");
    setCategory("general");
    setTargetAudiences(["all"]);
    setIsPinned(false);
    setPublishAt("");
    setExpiresAt("");
    setDialogOpen(true);
  };

  const openEditModal = (notice: NoticeRecord) => {
    setEditingNotice(notice);
    setTitle(notice.title);
    setContent(notice.content);
    setCategory(notice.category);
    setTargetAudiences(normalizeTargetAudiences(notice.target_audiences));
    setIsPinned(Boolean(notice.is_pinned));
    setPublishAt(toDateTimeLocalValue(notice.publish_at));
    setExpiresAt(toDateTimeLocalValue(notice.expires_at));
    setDialogOpen(true);
  };

  const handleToggleAudience = (group: NoticeAudience) => {
    if (group === "all") {
      setTargetAudiences(["all"]);
      return;
    }

    setTargetAudiences((prev) => {
      // If "All Users" was previously selected, switching to a specific group starts with that group
      const base = prev.includes("all") ? [] : [...prev];
      const next = base.includes(group)
        ? base.filter((item) => item !== group)
        : [...base, group];

      if (next.length === 0) {
        return ["all"];
      }
      return normalizeTargetAudiences(next);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) {
      toast.error("Title and notice message body are required.");
      return;
    }

    if (publishAt && expiresAt && Date.parse(expiresAt) < Date.parse(publishAt)) {
      toast.error("Expiration date must be after the scheduled publish date.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: cleanTitle,
        content: cleanContent,
        category,
        target_audiences: normalizeTargetAudiences(targetAudiences),
        is_pinned: isPinned,
        publish_at: publishAt ? new Date(publishAt).toISOString() : null,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      };

      const url = editingNotice
        ? `/api/notices/${encodeURIComponent(editingNotice.id)}`
        : "/api/notices";
      const method = editingNotice ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(json?.error || "Could not save notice.");
        return;
      }

      toast.success(
        editingNotice
          ? "Notice updated successfully."
          : "Notice published to selected audience."
      );
      setDialogOpen(false);
      await fetchNotices(true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/notices/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(json?.error || "Failed to delete notice.");
        return;
      }
      setNotices((prev) => prev.filter((n) => n.id !== id));
      setConfirmDeleteId(null);
      toast.success("Notice deleted.");
    } finally {
      setDeletingId(null);
    }
  };

  const stats = useMemo(() => {
    const active = notices.filter(
      (n) => getNoticeScheduleStatus(n) === "active"
    ).length;
    const urgent = notices.filter((n) => n.category === "urgent").length;
    const broadcastAll = notices.filter((n) =>
      n.target_audiences.includes("all")
    ).length;
    return { total: notices.length, active, urgent, broadcastAll };
  }, [notices]);

  const filteredNotices = useMemo(() => {
    return notices.filter((n) => {
      if (audienceFilter !== "all_posted") {
        const targets = normalizeTargetAudiences(n.target_audiences);
        if (audienceFilter === "all") {
          if (!targets.includes("all")) return false;
        } else if (!targets.includes(audienceFilter)) {
          return false;
        }
      }
      if (categoryFilter !== "all" && n.category !== categoryFilter) {
        return false;
      }
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matches =
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [notices, audienceFilter, categoryFilter, searchQuery]);

  const audienceSummaryText = useMemo(() => {
    if (targetAudiences.includes("all")) {
      return "Broadcasts to everyone (Teachers, Students & Staff).";
    }
    return `Visible strictly to: ${targetAudiences
      .map((a) => NOTICE_AUDIENCE_LABELS[a])
      .join(", ")}.`;
  }, [targetAudiences]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
            Notice Board &amp; Announcement Management
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Create, target, schedule, and manage institutional bulletins across
            Teachers, Students, and Staff.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fetchNotices(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={openCreateModal}
            className="bg-[#3882F6] text-white hover:bg-[#2563EB]"
          >
            <Plus className="h-4 w-4" />
            <span>Create Notice</span>
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <div className="text-[11px] font-medium text-muted-foreground">
            Total Notices
          </div>
          <div className="mt-1 text-2xl font-bold">{stats.total}</div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-medium text-muted-foreground">
            Currently Active
          </div>
          <div className="mt-1 text-2xl font-bold text-[#3882F6]">
            {stats.active}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-medium text-muted-foreground">
            All-Campus Broadcasts
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.broadcastAll}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-medium text-muted-foreground">
            Urgent Alerts
          </div>
          <div className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">
            {stats.urgent}
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Filter className="h-3.5 w-3.5" />
              Target Group:
            </span>
            {(
              [
                { id: "all_posted", label: "All Notices" },
                { id: "all", label: "All Users" },
                { id: "teachers", label: "Teachers" },
                { id: "students", label: "Students" },
                { id: "staff", label: "Staff" },
              ] as Array<{ id: AudienceFilterTab; label: string }>
            ).map((tab) => {
              const active = audienceFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAudienceFilter(tab.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#3882F6] bg-[#3882F6] text-white"
                      : "border-border bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or body..."
                className="pl-8 text-xs"
              />
            </div>

            <Select
              value={categoryFilter}
              onValueChange={(val) => {
                if (val) setCategoryFilter(val as "all" | NoticeCategory);
              }}
            >
              <SelectTrigger className="w-full sm:w-40 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {NOTICE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {NOTICE_CATEGORY_LABELS[cat]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Notice Management List */}
      {loading ? (
        <Card className="p-12 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-[#3882F6]" />
            <span>Loading notice board...</span>
          </div>
        </Card>
      ) : filteredNotices.length === 0 ? (
        <Card className="p-12 text-center">
          <Megaphone className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
          <CardTitle className="text-sm">No Matching Notices Found</CardTitle>
          <CardDescription className="mt-1 text-xs">
            {notices.length === 0
              ? 'Click "Create Notice" to publish your first school-wide or group-targeted announcement.'
              : "Adjust your target audience filter or search query to view other notices."}
          </CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredNotices.map((notice) => {
            const scheduleStatus = getNoticeScheduleStatus(notice);
            const audiences = normalizeTargetAudiences(notice.target_audiences);
            return (
              <Card
                key={notice.id}
                className="flex flex-col justify-between transition-shadow hover:shadow-sm"
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold uppercase ${
                          CATEGORY_STYLES[notice.category] ||
                          CATEGORY_STYLES.general
                        }`}
                      >
                        {NOTICE_CATEGORY_LABELS[notice.category] ||
                          notice.category}
                      </Badge>

                      {notice.is_pinned && (
                        <Badge
                          variant="secondary"
                          className="gap-1 text-[10px] font-semibold"
                        >
                          <Pin className="h-3 w-3 text-[#3882F6]" />
                          Pinned
                        </Badge>
                      )}

                      {scheduleStatus === "scheduled" && (
                        <Badge
                          variant="outline"
                          className="gap-1 border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-700 dark:text-amber-300"
                        >
                          <Clock className="h-3 w-3" />
                          Scheduled
                        </Badge>
                      )}

                      {scheduleStatus === "expired" && (
                        <Badge
                          variant="outline"
                          className="border-slate-400/40 bg-slate-500/10 text-[10px] text-slate-600 dark:text-slate-400"
                        >
                          Expired
                        </Badge>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatReadableDate(notice.publish_at || notice.created_at)}
                    </span>
                  </div>

                  <CardTitle className="pt-1.5 text-base leading-snug">
                    {notice.title}
                  </CardTitle>

                  {/* Target Audience Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground uppercase">
                      <Users className="h-3 w-3" />
                      Audience:
                    </span>
                    {audiences.map((aud) => (
                      <Badge
                        key={aud}
                        variant="outline"
                        className={`text-[10px] font-semibold ${
                          AUDIENCE_BADGE_STYLES[aud]
                        }`}
                      >
                        {aud === "all" ? "All" : NOTICE_AUDIENCE_LABELS[aud]}
                      </Badge>
                    ))}
                  </div>
                </CardHeader>

                <CardContent className="space-y-2 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  <p>{notice.content}</p>
                  {notice.expires_at && (
                    <div className="pt-1 text-[11px] text-muted-foreground/80">
                      Expires: {formatReadableDate(notice.expires_at)}
                    </div>
                  )}
                </CardContent>

                <CardFooter className="justify-end gap-2 border-t pt-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEditModal(notice)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>

                  {confirmDeleteId === notice.id ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={deletingId === notice.id}
                        onClick={() => handleDelete(notice.id)}
                      >
                        {deletingId === notice.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : null}
                        <span>Confirm</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setConfirmDeleteId(notice.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Notice Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingNotice ? "Edit Institutional Notice" : "Publish New Notice"}
            </DialogTitle>
            <DialogDescription>
              Select one or more target groups. Non-admin users only see notices
              matching &ldquo;All&rdquo; or their assigned role.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-notice-title">
                Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="admin-notice-title"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Faculty Grade Submission Deadline & Campus Assembly"
              />
            </div>

            {/* Interactive Target Audience Selector */}
            <div className="space-y-2">
              <Label>
                Target Audience <span className="text-rose-500">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(["all", ...NOTICE_INDIVIDUAL_AUDIENCES] as NoticeAudience[]).map(
                  (group) => {
                    const isAllSelected = targetAudiences.includes("all");
                    const isChecked =
                      group === "all"
                        ? isAllSelected
                        : isAllSelected || targetAudiences.includes(group);

                    return (
                      <button
                        key={group}
                        type="button"
                        role="checkbox"
                        aria-checked={isChecked}
                        onClick={() => handleToggleAudience(group)}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                          isChecked
                            ? "border-[#3882F6] bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#3882F6]/20 dark:text-[#93C5FD]"
                            : "border-border bg-background text-muted-foreground hover:bg-muted/60"
                        }`}
                      >
                        <span>
                          {group === "all"
                            ? "All Users"
                            : NOTICE_AUDIENCE_LABELS[group]}
                        </span>
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            isChecked
                              ? "border-[#3882F6] bg-[#3882F6] text-white"
                              : "border-muted-foreground/40"
                          }`}
                        >
                          {isChecked ? <Check className="h-3 w-3" /> : null}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {audienceSummaryText}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Priority / Category</Label>
                <Select
                  value={category}
                  onValueChange={(val) => {
                    if (val) setCategory(val as NoticeCategory);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NOTICE_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {NOTICE_CATEGORY_LABELS[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="h-4 w-4 rounded border-border accent-[#3882F6]"
                  />
                  <span>Pin notice to top of feeds</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-notice-body">
                Message / Body <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="admin-notice-body"
                rows={5}
                required
                maxLength={10000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the complete announcement details..."
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="admin-notice-publish">
                  Schedule Date (Optional)
                </Label>
                <Input
                  id="admin-notice-publish"
                  type="datetime-local"
                  value={publishAt}
                  onChange={(e) => setPublishAt(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-notice-expires">
                  Expiration Date (Optional)
                </Label>
                <Input
                  id="admin-notice-expires"
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#3882F6] text-white hover:bg-[#2563EB]"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>
                  {editingNotice ? "Save Changes" : "Publish Notice"}
                </span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
