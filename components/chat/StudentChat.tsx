"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2,
  MessageSquarePlus,
  MessagesSquare,
  Search,
  Send,
  Users,
} from "lucide-react";
import { toast } from "sonner";

interface StudentProfile {
  id: string;
  school_id: string | null;
  full_name: string | null;
  email: string | null;
  role: string;
}

interface ConversationListItem {
  id: string;
  school_id: string;
  updated_at: string;
  peer: StudentProfile;
  lastMessage?: string;
}

interface ChatMessage {
  id: string;
  conversation_id: string;
  school_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "ST").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function StudentChat() {
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const getSupabase = useCallback(() => {
    if (!supabaseRef.current) {
      supabaseRef.current = createClient();
    }
    return supabaseRef.current;
  }, []);

  const [currentUser, setCurrentUser] = useState<StudentProfile | null>(null);
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [peers, setPeers] = useState<StudentProfile[]>([]);

  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [startingChat, setStartingChat] = useState(false);

  const [draft, setDraft] = useState("");
  const [conversationFilter, setConversationFilter] = useState("");
  const [peerSearch, setPeerSearch] = useState("");
  const [peerDialogOpen, setPeerDialogOpen] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const loadConversationsAndPeers = useCallback(
    async (profile: StudentProfile) => {
      if (!profile.school_id) return;
      const supabase = getSupabase();

      const [peersRes, myParticipantsRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, school_id, full_name, email, role")
          .eq("school_id", profile.school_id)
          .eq("role", "student")
          .neq("id", profile.id)
          .order("full_name", { ascending: true }),
        supabase
          .from("conversation_participants")
          .select("conversation_id")
          .eq("user_id", profile.id)
          .eq("school_id", profile.school_id),
      ]);

      if (!peersRes.error && peersRes.data) {
        setPeers(peersRes.data as StudentProfile[]);
      }

      const convIds = (myParticipantsRes.data || []).map(
        (r: { conversation_id: string }) => r.conversation_id
      );

      if (convIds.length === 0) {
        setConversations([]);
        return;
      }

      const [convsRes, allParticipantsRes] = await Promise.all([
        supabase
          .from("conversations")
          .select("id, school_id, updated_at")
          .in("id", convIds)
          .order("updated_at", { ascending: false }),
        supabase
          .from("conversation_participants")
          .select(
            "conversation_id, user_id, profiles:user_id(id, school_id, full_name, email, role)"
          )
          .in("conversation_id", convIds)
          .neq("user_id", profile.id),
      ]);

      const peerByConv = new Map<string, StudentProfile>();
      for (const row of allParticipantsRes.data || []) {
        const joinedProfile = Array.isArray(row.profiles)
          ? row.profiles[0]
          : row.profiles;
        if (joinedProfile) {
          peerByConv.set(row.conversation_id, joinedProfile as StudentProfile);
        }
      }

      const formatted: ConversationListItem[] = (convsRes.data || [])
        .map((c: { id: string; school_id: string; updated_at: string }) => {
          const peer = peerByConv.get(c.id);
          if (!peer) return null;
          return {
            id: c.id,
            school_id: c.school_id,
            updated_at: c.updated_at,
            peer,
          };
        })
        .filter((item): item is ConversationListItem => item !== null);

      setConversations(formatted);
      setActiveConversationId((prev) => prev || formatted[0]?.id || null);
    },
    [getSupabase]
  );

  useEffect(() => {
    let active = true;
    const supabase = getSupabase();

    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setLoadingInit(false);
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("id, school_id, full_name, email, role")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error || !profile) {
        toast.error("Unable to load your student profile.");
        setLoadingInit(false);
        return;
      }

      const typedProfile = profile as StudentProfile;
      setCurrentUser(typedProfile);
      await loadConversationsAndPeers(typedProfile);
      if (active) setLoadingInit(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [getSupabase, loadConversationsAndPeers]);

  // Fetch active conversation messages
  useEffect(() => {
    if (!activeConversationId) {
      return;
    }

    let active = true;
    const supabase = getSupabase();
    async function fetchMessages() {
      const { data, error } = await supabase
        .from("messages")
        .select("id, conversation_id, school_id, sender_id, content, created_at")
        .eq("conversation_id", activeConversationId)
        .order("created_at", { ascending: true });

      if (!active) return;
      if (error) {
        toast.error(error.message || "Could not load conversation messages.");
      } else {
        setMessages((data || []) as ChatMessage[]);
      }
      setLoadingMessages(false);
    }

    fetchMessages();
    return () => {
      active = false;
    };
  }, [activeConversationId, getSupabase]);

  // Realtime subscription for live INSERT events on messages
  useEffect(() => {
    if (!activeConversationId) return;

    const supabase = getSupabase();
    const channel = supabase
      .channel(`student-chat-${activeConversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeConversationId}`,
        },
        (payload) => {
          const incoming = payload.new as ChatMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
          setConversations((prev) =>
            prev.map((c) =>
              c.id === incoming.conversation_id
                ? { ...c, updated_at: incoming.created_at, lastMessage: incoming.content }
                : c
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeConversationId, getSupabase]);

  // Listen for new conversations involving the current student
  useEffect(() => {
    if (!currentUser?.id) return;

    const supabase = getSupabase();
    const channel = supabase
      .channel(`student-conversations-${currentUser.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "conversation_participants",
          filter: `user_id=eq.${currentUser.id}`,
        },
        () => {
          loadConversationsAndPeers(currentUser);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, getSupabase, loadConversationsAndPeers]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeConversationId]);

  const handleStartConversation = async (peer: StudentProfile) => {
    if (!currentUser?.school_id) return;
    const supabase = getSupabase();
    setStartingChat(true);
    try {
      const { data: conversationId, error } = await supabase.rpc(
        "start_or_get_student_dm",
        { p_peer_id: peer.id }
      );

      if (error || !conversationId) {
        toast.error(error?.message || "Could not start conversation.");
        return;
      }

      await loadConversationsAndPeers(currentUser);
      const nextId = String(conversationId);
      if (nextId !== activeConversationId) {
        setMessages([]);
        setLoadingMessages(true);
      }
      setActiveConversationId(nextId);
      setPeerDialogOpen(false);
      setPeerSearch("");
    } finally {
      setStartingChat(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || !activeConversation || !currentUser?.school_id) return;

    const supabase = getSupabase();
    setSending(true);
    setDraft("");

    const optimisticId = `temp-${crypto.randomUUID()}`;
    const optimisticMessage: ChatMessage = {
      id: optimisticId,
      conversation_id: activeConversation.id,
      school_id: currentUser.school_id,
      sender_id: currentUser.id,
      content,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    const { data: inserted, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: activeConversation.id,
        school_id: currentUser.school_id,
        sender_id: currentUser.id,
        content,
      })
      .select("id, conversation_id, school_id, sender_id, content, created_at")
      .single();

    setSending(false);

    if (error || !inserted) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setDraft(content);
      toast.error(error?.message || "Failed to send message.");
      return;
    }

    const confirmed = inserted as ChatMessage;
    setMessages((prev) => {
      const withoutTemp = prev.filter((m) => m.id !== optimisticId);
      if (withoutTemp.some((m) => m.id === confirmed.id)) return withoutTemp;
      return [...withoutTemp, confirmed];
    });
  };

  const filteredConversations = conversations.filter((c) => {
    const q = conversationFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.peer.full_name || "").toLowerCase().includes(q) ||
      (c.peer.email || "").toLowerCase().includes(q)
    );
  });

  const filteredPeers = peers.filter((p) => {
    const q = peerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.full_name || "").toLowerCase().includes(q) ||
      (p.email || "").toLowerCase().includes(q)
    );
  });

  if (loadingInit) {
    return (
      <div className="flex h-[540px] items-center justify-center rounded-2xl border bg-card">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-[#3882F6]" />
          <span>Loading student messages...</span>
        </div>
      </div>
    );
  }

  if (!currentUser?.school_id) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center">
        <MessagesSquare className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <h3 className="text-base font-semibold">No School Scope Linked</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Direct student messaging is scoped to your enrolled school campus.
        </p>
      </div>
    );
  }

  return (
    <div className="grid h-[640px] grid-cols-1 overflow-hidden rounded-2xl border bg-card shadow-xs md:grid-cols-12">
      {/* Left Pane: Conversations */}
      <div className="flex flex-col border-b md:col-span-4 md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-2 border-b p-4">
          <div>
            <h2 className="text-sm font-bold">Peer Messages</h2>
            <p className="text-[11px] text-muted-foreground">
              Same-campus student chat
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => setPeerDialogOpen(true)}
            className="bg-[#3882F6] text-white hover:bg-[#2563EB]"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span>New Chat</span>
          </Button>
        </div>

        <div className="border-b p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={conversationFilter}
              onChange={(e) => setConversationFilter(e.target.value)}
              placeholder="Search classmates..."
              className="pl-8 text-xs"
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="space-y-1 p-2">
            {filteredConversations.length === 0 ? (
              <div className="px-3 py-10 text-center text-xs text-muted-foreground">
                No conversations yet. Click &ldquo;New Chat&rdquo; to message a
                classmate in your school.
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = conv.id === activeConversationId;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      if (conv.id !== activeConversationId) {
                        setMessages([]);
                        setLoadingMessages(true);
                        setActiveConversationId(conv.id);
                      }
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#EFF6FF] text-[#1E3A8A] dark:bg-[#3882F6]/20 dark:text-white"
                        : "hover:bg-muted/60"
                    }`}
                  >
                    <Avatar>
                      <AvatarFallback className="bg-[#3882F6]/15 text-xs font-bold text-[#3882F6]">
                        {getInitials(conv.peer.full_name, conv.peer.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold">
                        {conv.peer.full_name || conv.peer.email || "Student"}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {conv.lastMessage || conv.peer.email}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Right Pane: Active Thread */}
      <div className="flex h-full flex-col md:col-span-8">
        {activeConversation ? (
          <>
            <div className="flex items-center justify-between border-b px-5 py-3.5">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-[#3882F6] text-xs font-bold text-white">
                    {getInitials(
                      activeConversation.peer.full_name,
                      activeConversation.peer.email
                    )}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-semibold">
                    {activeConversation.peer.full_name ||
                      activeConversation.peer.email}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {activeConversation.peer.email}
                  </div>
                </div>
              </div>
              <Badge
                variant="secondary"
                className="border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              >
                Live Realtime
              </Badge>
            </div>

            <ScrollArea className="flex-1 p-4">
              {loadingMessages ? (
                <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading messages...
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center text-xs text-muted-foreground">
                  <MessagesSquare className="mb-2 h-7 w-7 opacity-40" />
                  Say hello to{" "}
                  {activeConversation.peer.full_name || "your classmate"}!
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => {
                    const isMine = msg.sender_id === currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs shadow-2xs ${
                            isMine
                              ? "rounded-br-xs bg-[#3882F6] text-white"
                              : "rounded-bl-xs border bg-muted/60 text-foreground"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words leading-relaxed">
                            {msg.content}
                          </p>
                          <span
                            className={`mt-1 block text-right text-[10px] ${
                              isMine
                                ? "text-blue-100"
                                : "text-muted-foreground"
                            }`}
                          >
                            {formatMessageTime(msg.created_at)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>
              )}
            </ScrollArea>

            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 border-t p-3.5"
            >
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type a message..."
                disabled={sending}
                className="flex-1"
              />
              <Button
                type="submit"
                disabled={sending || !draft.trim()}
                className="bg-[#3882F6] text-white hover:bg-[#2563EB]"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Send</span>
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <Users className="mb-3 h-10 w-10 text-[#3882F6]/60" />
            <h3 className="text-sm font-semibold">
              Select a Classmate Conversation
            </h3>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Start a 1-on-1 study or campus conversation with any student in
              your school.
            </p>
            <Button
              size="sm"
              onClick={() => setPeerDialogOpen(true)}
              className="mt-4 bg-[#3882F6] text-white hover:bg-[#2563EB]"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Start New Chat</span>
            </Button>
          </div>
        )}
      </div>

      {/* Same-School Peer Selection Dialog */}
      <Dialog open={peerDialogOpen} onOpenChange={setPeerDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Message a Classmate</DialogTitle>
            <DialogDescription>
              Select a fellow student from your school to open a private
              real-time chat.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={peerSearch}
                onChange={(e) => setPeerSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="pl-8"
              />
            </div>

            <ScrollArea className="h-64 rounded-xl border p-2">
              {filteredPeers.length === 0 ? (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  No matching students found in your school.
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredPeers.map((peer) => (
                    <button
                      key={peer.id}
                      type="button"
                      disabled={startingChat}
                      onClick={() => handleStartConversation(peer)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted cursor-pointer disabled:opacity-60"
                    >
                      <Avatar size="sm">
                        <AvatarFallback className="bg-[#3882F6]/15 text-[10px] font-bold text-[#3882F6]">
                          {getInitials(peer.full_name, peer.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold">
                          {peer.full_name || peer.email || "Student"}
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {peer.email}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
