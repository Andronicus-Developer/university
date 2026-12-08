"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  enableResendIntegrationAction,
  getSuperAdminEmailComposerData,
  sendBroadcastEmail,
  type EmailComposerMetadata,
} from "./actions";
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
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
  Users,
} from "lucide-react";
import { toast } from "sonner";

export default function SuperAdminBroadcastEmailsPage() {
  const [meta, setMeta] = useState<EmailComposerMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [enablingResend, setEnablingResend] = useState(false);

  const [targetScope, setTargetScope] = useState<
    "all_school_admins" | "specific_school"
  >("all_school_admins");
  const [schoolId, setSchoolId] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await getSuperAdminEmailComposerData();
      if (!active) return;
      if (res.ok && res.data) {
        setMeta(res.data);
        if (res.data.schools.length > 0) {
          setSchoolId(res.data.schools[0].id);
        }
      } else {
        toast.error(res.error || "Could not load broadcast audience.");
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const selectedSchool = meta?.schools.find((s) => s.id === schoolId);
  const estimatedRecipients =
    targetScope === "all_school_admins"
      ? meta?.totalSubscribedAdmins ?? 0
      : selectedSchool?.subscribedAdminCount ?? 0;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await sendBroadcastEmail({
      targetScope,
      schoolId: targetScope === "specific_school" ? schoolId : undefined,
      subject,
      body,
      ctaLabel,
      ctaUrl,
    });
    setSending(false);

    if (res.ok) {
      toast.success(
        `Broadcast delivered to ${res.sentCount || 0} subscribed administrator(s).`
      );
      setSubject("");
      setBody("");
      setCtaLabel("");
      setCtaUrl("");
    } else {
      toast.error(res.error || "Failed to dispatch broadcast email.");
    }
  };

  const handleEnableResend = async () => {
    setEnablingResend(true);
    const res = await enableResendIntegrationAction();
    if (res.ok) {
      const refreshed = await getSuperAdminEmailComposerData();
      if (refreshed.ok && refreshed.data) {
        setMeta(refreshed.data);
      }
      toast.success("Resend integration enabled.");
    } else {
      toast.error(res.error || "Could not enable Resend integration.");
    }
    setEnablingResend(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Link
              href="/superadmin/communications"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Communications Hub</span>
            </Link>
            <Badge className="bg-[#3882F6] text-white">Resend + React Email</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Marketing &amp; Broadcast Emails
          </h1>
          <p className="text-xs text-muted-foreground">
            Send batch platform announcements to opted-in School Admins with
            automatic one-click unsubscribe links.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-xs">
            <Users className="h-3.5 w-3.5 text-[#3882F6]" />
            <span>{estimatedRecipients} Subscribed Recipient(s)</span>
          </Badge>
        </div>
      </div>

      {!loading && meta && !meta.resendConfigured && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 sm:flex-row sm:items-center sm:justify-between dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              {meta.resendIntegrationDisabled ? (
                <>
                  <strong>Resend Integration Disabled:</strong> Your Resend API
                  key is saved, but the{" "}
                  <strong>Resend Transactional Email Engine</strong> toggle is
                  currently turned off. Enable it to send live broadcasts.
                </>
              ) : (
                <>
                  <strong>Resend API Key Required:</strong> Configure{" "}
                  <code className="font-mono">RESEND_API_KEY</code> in your
                  server environment or enable{" "}
                  <strong>Resend Transactional Email Engine</strong> in
                  Integrations before dispatching live batch emails.
                </>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {meta.resendIntegrationDisabled && (
              <Button
                type="button"
                size="sm"
                disabled={enablingResend}
                onClick={handleEnableResend}
                className="bg-[#3882F6] text-white hover:bg-[#2563EB]"
              >
                {enablingResend ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                <span>
                  {enablingResend ? "Enabling..." : "Enable Resend Now"}
                </span>
              </Button>
            )}
            <Link
              href="/superadmin/integrations/resend-email"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-amber-600/30 bg-white/80 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-white dark:bg-amber-950/50 dark:text-amber-100"
            >
              {meta.resendIntegrationDisabled
                ? "Integration Settings"
                : "Configure Resend Key"}
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Mail className="h-4 w-4 text-[#3882F6]" />
              <span>Compose Broadcast Campaign</span>
            </CardTitle>
            <CardDescription>
              Recipients who have opted out (<code className="font-mono">unsubscribed = true</code>) are
              automatically excluded.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSend}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Target Audience</Label>
                  <Select
                    value={targetScope}
                    onValueChange={(val) => {
                      if (val)
                        setTargetScope(
                          val as "all_school_admins" | "specific_school"
                        );
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all_school_admins">
                        All School Admins
                      </SelectItem>
                      <SelectItem value="specific_school">
                        Specific School Admins
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {targetScope === "specific_school" && (
                  <div className="space-y-1.5">
                    <Label>Select School</Label>
                    <Select
                      value={schoolId}
                      onValueChange={(val) => {
                        if (val) setSchoolId(val);
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a school..." />
                      </SelectTrigger>
                      <SelectContent>
                        {(meta?.schools || []).map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name} ({s.subscribedAdminCount})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="broadcast-subject">Email Subject</Label>
                <Input
                  id="broadcast-subject"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., New Term Academic Reporting & Fee Automation Tools"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="broadcast-body">Message Body</Label>
                <Textarea
                  id="broadcast-body"
                  rows={7}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your announcement message. Separate paragraphs with blank lines..."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cta-label">Button Label (Optional)</Label>
                  <Input
                    id="cta-label"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="e.g., Open Admin Portal"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cta-url">Button URL (Optional)</Label>
                  <Input
                    id="cta-url"
                    type="url"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="https://erudian360.com/login"
                  />
                </div>
              </div>
            </CardContent>

            <CardFooter className="justify-between border-t pt-4">
              <span className="text-xs text-muted-foreground">
                Ready for{" "}
                <strong className="text-foreground">
                  {estimatedRecipients}
                </strong>{" "}
                eligible recipient(s)
              </span>
              <Button
                type="submit"
                disabled={loading || sending || estimatedRecipients === 0}
                className="bg-[#3882F6] text-white hover:bg-[#2563EB]"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{sending ? "Sending Batch..." : "Send Broadcast"}</span>
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Live React Email Preview Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-sm">Email Template Preview</CardTitle>
            <CardDescription>
              Rendered via <code className="font-mono">BroadcastEmail.tsx</code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-xl border bg-background shadow-2xs">
              <div className="bg-[#3882F6] px-5 py-4 text-white">
                <div className="text-[10px] font-bold tracking-wider text-blue-100 uppercase">
                  ERUDIAN360 PLATFORM ANNOUNCEMENT
                </div>
                <div className="mt-1 text-sm font-bold leading-snug">
                  {subject || "Your Broadcast Email Subject"}
                </div>
                {targetScope === "specific_school" && selectedSchool && (
                  <div className="mt-1 text-[11px] text-blue-100">
                    {selectedSchool.name}
                  </div>
                )}
              </div>

              <div className="space-y-3 p-5 text-xs">
                <div className="font-semibold">
                  Hello School Administrator,
                </div>
                <div className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
                  {body ||
                    "Your campaign message body will appear here with clean paragraph formatting and a signed one-click unsubscribe link in the footer."}
                </div>

                {ctaLabel && ctaUrl && (
                  <div className="pt-1">
                    <span className="inline-block rounded-lg bg-[#3882F6] px-4 py-2 text-[11px] font-semibold text-white">
                      {ctaLabel}
                    </span>
                  </div>
                )}

                <div className="border-t pt-3 text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Signed one-click unsubscribe link included</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
