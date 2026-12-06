"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { signOutUser } from "@/lib/auth/signout";
import { useFeatureFlags } from "@/lib/superadmin/useFeatureFlags";
import { User, LogOut, Users, Activity, MessageSquare, Mail, Shield, X } from "lucide-react";
import { UserAvatar, useCurrentUserAvatar } from "@/components/profile/UserAvatar";
import { AvatarUpload } from "@/components/profile/AvatarUpload";

export default function AdvisorDashboardPage() {
  const router = useRouter();
  const { loaded: flagsLoaded, isEnabled } = useFeatureFlags();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("Academic Advisor");
  const [userRole, setUserRole] = useState("Academic Advisor");
  const [profileOpen, setProfileOpen] = useState(false);
  const [isSuperAdminUser, setIsSuperAdminUser] = useState(false);
  const avatarUrl = useCurrentUserAvatar();

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.replace("/login?redirectedFrom=" + encodeURIComponent(window.location.pathname));
        return;
      }
      const normEmail = (user.email || "").trim().toLowerCase();
      setIsSuperAdminUser(
        normEmail === "superadmin@university.edu.gh" ||
          user.app_metadata?.role === "superadmin"
      );
      setEmail(user.email || "");
      const metaName = String(user.user_metadata?.full_name || "").trim();
      setFullName(metaName || user.email?.split("@")[0] || "Academic Advisor");
      const rawRole = String(user.user_metadata?.role || user.app_metadata?.role || "Academic Advisor");
      setUserRole(rawRole.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
    }
    loadUser();
  }, []);

  useEffect(() => {
    if (!flagsLoaded || isSuperAdminUser) return;
    if (!isEnabled("advisor_portal")) {
      router.replace(
        "/portal-unavailable?portal=Academic%20Advisor%20Portal&key=advisor_portal&from=%2Fadvisor%2Fdashboard"
      );
    }
  }, [flagsLoaded, isSuperAdminUser, isEnabled, router]);

  const handleSignOut = async () => {
    await signOutUser("/login");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0F19] p-6 transition-colors">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <UserAvatar src={avatarUrl} name={fullName} size="lg" shape="rounded" />
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Academic Advising Workspace</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {fullName} · {email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3882F6]/30 bg-[#EFF6FF] dark:bg-[#3882F6]/15 hover:bg-[#DBEAFE] text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD] transition-colors cursor-pointer"
            >
              <User className="h-3.5 w-3.5" />
              My Profile &amp; Photo
            </button>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
              Sign Out
            </button>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#3882F6]/40 transition-colors">
            <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] dark:bg-[#3882F6]/15 text-[#3882F6] dark:text-[#60A5FA] flex items-center justify-center mb-3">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Assigned Advisees</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Student cohorts and registered course loads.</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#3882F6]/40 transition-colors">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
              <Activity className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Progression & Standing</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Monitor at-risk students and credit loads.</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#3882F6]/40 transition-colors">
            <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Advising Case Notes</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Confidential advising notes and student cases.</p>
          </div>
        </div>
      </div>

      {profileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setProfileOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">My Profile &amp; Photo</h3>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <AvatarUpload name={fullName} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                    <User className="h-3 w-3 text-[#3882F6]" /> Full Name
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white">{fullName}</div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                    <Shield className="h-3 w-3 text-[#3882F6]" /> Portal Role
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white">{userRole}</div>
                </div>
                <div className="sm:col-span-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                    <Mail className="h-3 w-3 text-[#3882F6]" /> Email Address
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white break-all">{email}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

