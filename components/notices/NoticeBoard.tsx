"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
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
  Calendar,
  Loader2,
  Megaphone,
  Pencil,
  Pin,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

export type NoticeCategory = "general" | "academic" | "exam" | "event" | "urgent";

export interface NoticeRecord {
  id: string;
  school_id: string;
  author_id: string;
  title: string;
  content: string;
  category: NoticeCategory;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

const ADMIN_ROLES = new Set([
  "school_admin",
  "system_admin",
  "admin",
  "administrator",
]);

const CATEGORY_STYLES: Record<NoticeCategory, string> = {
  general: "bg-blue-500/10 text-[#3882F6] border-blue-500/20",
  academic: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border-indigo-500/20",
  exam: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  event: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  urgent: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
};

function sortNotices(items: NoticeRecord[]): NoticeRecord[] {
  return [...items].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export function NoticeBoard() {
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const getSupabase = useCallback(() => {
    if (!supabaseRef.current) {
      supabaseRef.current = createClient();
    }
    return supabaseRef.current;
  }, []);

  const [userId, setUserId] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [notices, setNotices] = useState<NoticeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<NoticeCategory>("general");
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = getSupabase();

    async function loadUserAndNotices() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("id, school_id, role")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (profileErr || !profile) {
        toast.error("Unable to verify school membership for notices.");
        setLoading(false);
        return;
      }

      setUserId(profile.id);
      setSchoolId(profile.school_id);
      setCanManage(ADMIN_ROLES.has(String(profile.role || "").toLowerCase()));

      if (!profile.school_id) {
        setNotices([]);
        setLoading(false);
        return;
      }

      const { data: rows, error: noticesErr } = await supabase
        .from("notices")
        .select("id, school_id, author_id, title, content, category, is_pinned, created_at, updated_at")
        .eq("school_id", profile.school_id)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false });

      if (!active) return;

      if (noticesErr) {
        toast.error(noticesErr.message || "Could not load notices.");
      } else {
        setNotices((rows || []) as NoticeRecord[]);
      }
      setLoading(false);
    }

    loadUserAndNotices();
    return () => {
      active = false;
    };
  }, [getSupabase]);

  // Live Realtime updates for school notices
  useEffect(() => {
    if (!schoolId) return;

    const supabase = getSupabase();
    const channel = supabase
      .channel(`school-notices-${schoolId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notices",
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = payload.new as NoticeRecord;
            setNotices((prev) => {
              if (prev.some((n) => n.id === incoming.id)) return prev;
              return sortNotices([incoming, ...prev]);
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as NoticeRecord;
            setNotices((prev) =>
              sortNotices(prev.map((n) => (n.id === updated.id ? updated : n)))
            );
          } else if (payload.eventType === "DELETE") {
            const removedId = (payload.old as { id?: string })?.id;
            if (removedId) {
              setNotices((prev) => prev.filter((n) => n.id !== removedId));
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId, getSupabase]);

  const openCreateDialog = () => {
    setEditingNotice(null);
    setTitle("");
    setContent("");
    setCategory("general");
    setIsPinned(false);
    setDialogOpen(true);
  };

  const openEditDialog = (notice: NoticeRecord) => {
    setEditingNotice(notice);
    setTitle(notice.title);
    setContent(notice.content);
    setCategory(notice.category);
    setIsPinned(notice.is_pinned);
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolId || !userId) return;
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) {
      toast.error("Title and message content are required.");
      return;
    }

    const supabase = getSupabase();
    setSaving(true);
    try {
      if (editingNotice) {
        const { data, error } = await supabase
          .from("notices")
          .update({
            title: cleanTitle,
            content: cleanContent,
            category,
            is_pinned: isPinned,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingNotice.id)
          .eq("school_id", schoolId)
          .select("*")
          .single();

        if (error || !data) {
          toast.error(error?.message || "Failed to update notice.");
          return;
        }
        setNotices((prev) =>
          sortNotices(
            prev.map((n) => (n.id === editingNotice.id ? (data as NoticeRecord) : n))
          )
        );
        toast.success("Notice updated.");
      } else {
        const { data, error } = await supabase
          .from("notices")
          .insert({
            school_id: schoolId,
            author_id: userId,
            title: cleanTitle,
            content: cleanContent,
            category,
            is_pinned: isPinned,
          })
          .select("*")
          .single();

        if (error || !data) {
          toast.error(error?.message || "Failed to publish notice.");
          return;
        }
        const created = data as NoticeRecord;
        setNotices((prev) =>
          prev.some((n) => n.id === created.id)
            ? prev
            : sortNotices([created, ...prev])
        );
        toast.success("Notice published live to your school.");
      }
      setDialogOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (notice: NoticeRecord) => {
    if (!schoolId) return;
    const supabase = getSupabase();
    const { error } = await supabase
      .from("notices")
      .delete()
      .eq("id", notice.id)
      .eq("school_id", schoolId);

    if (error) {
      toast.error(error.message || "Failed to delete notice.");
      return;
    }
    setNotices((prev) => prev.filter((n) => n.id !== notice.id));
    toast.success("Notice removed.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            School Notice Board
          </h2>
          <p className="text-xs text-muted-foreground">
            Live campus notices and announcements synced via Supabase Realtime.
          </p>
        </div>

        {canManage && (
          <Button
            onClick={openCreateDialog}
            className="bg-[#3882F6] text-white hover:bg-[#2563EB]"
          >
            <Plus className="h-4 w-4" />
            <span>Create Notice</span>
          </Button>
        )}
      </div>

      {loading ? (
        <Card className="p-10 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-[#3882F6]" />
            <span>Loading school notices...</span>
          </div>
        </Card>
      ) : notices.length === 0 ? (
        <Card className="p-10 text-center">
          <Megaphone className="mx-auto mb-2.5 h-8 w-8 text-muted-foreground/60" />
          <CardTitle className="text-sm">No Notices Published Yet</CardTitle>
          <CardDescription className="mt-1 text-xs">
            {canManage
              ? "Publish your first campus announcement using the button above."
              : "Announcements posted by your school administration will appear here automatically."}
          </CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {notices.map((notice) => (
            <Card key={notice.id} className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`uppercase text-[10px] font-bold ${
                        CATEGORY_STYLES[notice.category] || CATEGORY_STYLES.general
                      }`}
                    >
                      {notice.category}
                    </Badge>
                    {notice.is_pinned && (
                      <Badge variant="secondary" className="gap-1 text-[10px]">
                        <Pin className="h-3 w-3 text-[#3882F6]" />
                        Pinned
                      </Badge>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {new Date(notice.created_at).toLocaleDateString()}
                  </span>
                </div>
                <CardTitle className="pt-1 text-sm">{notice.title}</CardTitle>
              </CardHeader>

              <CardContent className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {notice.content}
              </CardContent>

              {canManage && (
                <CardFooter className="justify-end gap-2 border-t pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditDialog(notice)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(notice)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Notice Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingNotice ? "Edit School Notice" : "Publish School Notice"}
            </DialogTitle>
            <DialogDescription>
              This notice will immediately appear to all students and staff in
              your school.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="notice-title">Notice Title</Label>
              <Input
                id="notice-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Midterm Examination Timetable Released"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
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
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="academic">Academic</SelectItem>
                    <SelectItem value="exam">Examination</SelectItem>
                    <SelectItem value="event">Campus Event</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end pb-1.5">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="h-4 w-4 rounded border-border accent-[#3882F6]"
                  />
                  <span>Pin notice to top</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notice-content">Message Details</Label>
              <Textarea
                id="notice-content"
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full announcement details..."
              />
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
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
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
