"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  NOTICE_AUDIENCE_LABELS,
  NOTICE_CATEGORIES,
  NOTICE_CATEGORY_LABELS,
  normalizeTargetAudiences,
  type NoticeAudience,
  type NoticeCategory,
  type NoticeRecord,
} from "@/lib/notices/types";
import {
  ArrowRight,
  Calendar,
  Loader2,
  Megaphone,
  Pin,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";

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

interface UserNoticeFeedProps {
  title?: string;
  subtitle?: string;
  compact?: boolean;
  maxItems?: number;
  viewAllHref?: string;
}

export function UserNoticeFeed({
  title = "Notices & Announcements",
  subtitle = "Official campus bulletins targeted to you and all institution members.",
  compact = false,
  maxItems,
  viewAllHref,
}: UserNoticeFeedProps) {
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const [notices, setNotices] = useState<NoticeRecord[]>([]);
  const [audienceGroup, setAudienceGroup] = useState<
    Exclude<NoticeAudience, "all"> | null
  >(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | NoticeCategory>(
    "all"
  );

  const loadFeed = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/notices", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Unable to load notices.");
        return;
      }
      setNotices(Array.isArray(data.notices) ? data.notices : []);
      if (data.viewer?.audienceGroup) {
        setAudienceGroup(data.viewer.audienceGroup);
      }
      if (data.viewer?.schoolId) {
        setSchoolId(data.viewer.schoolId);
      }
    } catch {
      setError("Network error while loading notices.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initFeed() {
      try {
        const res = await fetch("/api/notices", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setError(data?.error || "Unable to load notices.");
          return;
        }
        setNotices(Array.isArray(data.notices) ? data.notices : []);
        if (data.viewer?.audienceGroup) {
          setAudienceGroup(data.viewer.audienceGroup);
        }
        if (data.viewer?.schoolId) {
          setSchoolId(data.viewer.schoolId);
        }
      } catch {
        if (active) {
          setError("Network error while loading notices.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    void initFeed();
    return () => {
      active = false;
    };
  }, []);

  // Live Realtime updates scoped to the user's school_id
  useEffect(() => {
    if (!schoolId) return;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      if (!supabaseRef.current) {
        supabaseRef.current = createClient();
      }
      const supabase = supabaseRef.current;
      channel = supabase
        .channel(`user-notice-feed-${schoolId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "notices",
            filter: `school_id=eq.${schoolId}`,
          },
          () => {
            loadFeed(true);
          }
        )
        .subscribe();
    } catch {
      // Realtime optional if browser client env is not initialized
    }

    return () => {
      if (channel && supabaseRef.current) {
        supabaseRef.current.removeChannel(channel);
      }
    };
  }, [schoolId, loadFeed]);

  const filteredNotices = useMemo(() => {
    let list = notices.filter((n) => {
      if (categoryFilter !== "all" && n.category !== categoryFilter) {
        return false;
      }
      const q = search.trim().toLowerCase();
      if (q) {
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q)
        );
      }
      return true;
    });
    if (maxItems && maxItems > 0) {
      list = list.slice(0, maxItems);
    }
    return list;
  }, [notices, categoryFilter, search, maxItems]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2
              className={`${
                compact ? "text-base" : "text-xl"
              } font-bold tracking-tight text-slate-900 dark:text-slate-100`}
            >
              {title}
            </h2>
            {audienceGroup && (
              <Badge
                variant="outline"
                className="border-[#3882F6]/30 bg-[#EFF6FF] text-[10px] font-bold text-[#3882F6] dark:bg-[#3882F6]/15 dark:text-[#93C5FD]"
              >
                {NOTICE_AUDIENCE_LABELS[audienceGroup]} Feed
              </Badge>
            )}
          </div>
          {!compact && (
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadFeed(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {!compact && <span>Refresh</span>}
          </Button>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1 rounded-lg bg-[#3882F6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {!compact && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                categoryFilter === "all"
                  ? "border-[#3882F6] bg-[#3882F6] text-white"
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              }`}
            >
              All
            </button>
            {NOTICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? "border-[#3882F6] bg-[#3882F6] text-white"
                    : "border-border bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {NOTICE_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search announcements..."
              className="pl-8 text-xs"
            />
          </div>
        </div>
      )}

      {loading ? (
        <Card className="p-8 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-[#3882F6]" />
            <span>Loading notices...</span>
          </div>
        </Card>
      ) : error ? (
        <Card className="p-6 text-center text-xs text-rose-600 dark:text-rose-400">
          {error}
        </Card>
      ) : filteredNotices.length === 0 ? (
        <Card className="p-10 text-center">
          <Megaphone className="mx-auto mb-2.5 h-7 w-7 text-muted-foreground/50" />
          <CardTitle className="text-sm">No Notices Right Now</CardTitle>
          <CardDescription className="mt-1 text-xs">
            Announcements addressed to all users or your role will appear here
            automatically.
          </CardDescription>
        </Card>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 ${
            compact ? "" : "md:grid-cols-2"
          }`}
        >
          {filteredNotices.map((notice) => {
            const audiences = normalizeTargetAudiences(notice.target_audiences);
            return (
              <Card key={notice.id} className="flex flex-col justify-between">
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
                          className="gap-1 text-[10px]"
                        >
                          <Pin className="h-3 w-3 text-[#3882F6]" />
                          Pinned
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className="gap-1 text-[10px] text-muted-foreground"
                      >
                        <Users className="h-2.5 w-2.5" />
                        {audiences
                          .map((a) =>
                            a === "all"
                              ? "All Users"
                              : NOTICE_AUDIENCE_LABELS[a]
                          )
                          .join(", ")}
                      </Badge>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(
                        notice.publish_at || notice.created_at
                      ).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <CardTitle className="pt-1.5 text-sm font-bold leading-snug">
                    {notice.title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {notice.content}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
