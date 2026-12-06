"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { signOutUser } from "@/lib/auth/signout";
import { useFeatureFlags } from "@/lib/superadmin/useFeatureFlags";
import { UserCheck, LogOut, Users, Activity, MessageSquare } from "lucide-react";

export default function AdvisorDashboardPage() {
  const router = useRouter();
  const { loaded: flagsLoaded, isEnabled } = useFeatureFlags();
  const [email, setEmail] = useState("");
  const [isSuperAdminUser, setIsSuperAdminUser] = useState(false);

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
        <header className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#3882F6] to-[#60A5FA] text-white flex items-center justify-center shadow-sm shadow-[#3882F6]/25">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Academic Advising Workspace</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
            Sign Out
          </button>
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
    </div>
  );
}

