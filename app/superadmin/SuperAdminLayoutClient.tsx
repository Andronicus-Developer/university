"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { signOutUser } from "@/lib/auth/signout";
import GlobalSearchBar from "@/app/components/GlobalSearchBar";
import { useFeatureFlags } from "@/lib/superadmin/useFeatureFlags";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { UserAvatar, useCurrentUserAvatar } from "@/components/profile/UserAvatar";
import {
  LayoutGrid,
  Building2,
  ShieldCheck,
  User,
  Users,
  UserCheck,
  Layers,
  Mail,
  Megaphone,
  HardDrive,
  Boxes,
  FileCheck2,
  Clock,
  Activity,
  Database,
  Sliders,
  LogOut,
  Search,
  Bell,
  MessageSquare,
  Maximize2,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Loader2,
  ExternalLink,
  Award,
} from "lucide-react";

interface SuperAdminLayoutProps {
  children: React.ReactNode;
}

interface NavCategory {
  title: string;
  items: {
    id: string;
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}

function SuperAdminLayoutInner({ children }: SuperAdminLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isEnabled } = useFeatureFlags();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const [userName, setUserName] = useState<string>("Super Administrator");
  const [userEmail, setUserEmail] = useState<string>("superadmin@university.edu.gh");
  const [userRole, setUserRole] = useState<string>("Root Super Administrator");
  const [schoolName, setSchoolName] = useState<string>("School Management System");
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [unreadEmailsCount, setUnreadEmailsCount] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const avatarUrl = useCurrentUserAvatar();

  // Live date & time ticking counter matching Admin Portal
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const day = now.getDate();
      const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
      ];
      const month = monthNames[now.getMonth()];
      const year = now.getFullYear();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      const formattedTime = `${day} ${month} ${year} - ${String(hours).padStart(2, "0")}:${minutes}:${seconds} ${ampm}`;
      setCurrentTime(formattedTime);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Super Admin Auth details
  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          window.location.replace("/login?redirectedFrom=" + encodeURIComponent(window.location.pathname));
          return;
        }

        setUserEmail(user.email || "superadmin@university.edu.gh");
        const metaName = user.user_metadata?.full_name || "Super Administrator";
        setUserName(metaName);
        setUserRole("Super Administrator");

        try {
          const commRes = await fetch("/api/superadmin/communications?summary=true", {
            cache: "no-store",
          });
          if (commRes.ok) {
            const commData = await commRes.json();
            if (typeof commData.unreadCount === "number") {
              setUnreadEmailsCount(commData.unreadCount);
            }
          }
        } catch {
          // ignore
        }
      } catch (err) {
        console.warn("Could not load auth user in superadmin:", err);
      }
    }

    loadData();

    const handleCommUpdate = async () => {
      try {
        const commRes = await fetch("/api/superadmin/communications?summary=true", {
          cache: "no-store",
        });
        if (commRes.ok) {
          const commData = await commRes.json();
          if (typeof commData.unreadCount === "number") {
            setUnreadEmailsCount(commData.unreadCount);
          }
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener("communications_updated", handleCommUpdate);
    return () => window.removeEventListener("communications_updated", handleCommUpdate);
  }, []);

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await signOutUser("/login");
    } catch {
      setIsSigningOut(false);
      window.location.replace("/login");
    }
  };

  // Official Section 7.6 System Administration Sidebar Structure
  const navCategories: NavCategory[] = [
    {
      title: "Core Administration",
      items: [
        { id: "dashboard", label: "System Overview", href: "/superadmin/dashboard", icon: LayoutGrid, badge: "Live" },
        { id: "schools", label: "Schools", href: "/superadmin/schools", icon: Building2, badge: "Tenants" },
        { id: "system-admins", label: "System Administrators", href: "/superadmin/system-admins", icon: ShieldCheck, badge: "Admins" },
        {
          id: "communications",
          label: "Communications",
          href: "/superadmin/communications",
          icon: Megaphone,
          badge: unreadEmailsCount > 0 ? `${unreadEmailsCount} New` : undefined,
        },
        {
          id: "broadcast-emails",
          label: "Broadcast Emails",
          href: "/super-admin/emails",
          icon: Mail,
          badge: "Resend",
        },
        { id: "users", label: "Users & Directory", href: "/superadmin/users", icon: Users },
        { id: "roles", label: "Roles & Permissions", href: "/superadmin/roles", icon: UserCheck },
        { id: "departments", label: "Departments", href: "/super-admin/departments", icon: Layers },
        { id: "programs", label: "Programs", href: "/super-admin/programs", icon: Award },
      ],
    },
    {
      title: "Platform Configuration",
      items: [
        { id: "storage", label: "Storage & File Policies", href: "/superadmin/storage", icon: HardDrive },
        { id: "integrations", label: "Integrations & APIs", href: "/superadmin/integrations", icon: Boxes },
      ],
    },
    {
      title: "Security & Operations",
      items: [
        { id: "audit", label: "Audit Logs", href: "/superadmin/audit", icon: FileCheck2 },
        { id: "jobs", label: "Background Jobs", href: "/superadmin/jobs", icon: Clock, badge: "Queue" },
        { id: "health", label: "Monitoring & Health", href: "/superadmin/health", icon: Activity, badge: "99.9%" },
        { id: "backups", label: "Backup & Recovery Status", href: "/superadmin/backups", icon: Database },
        { id: "modules", label: "Feature Flags", href: "/super-admin/feature-flags", icon: Sliders },
        { id: "settings", label: "Settings & School Menus", href: "/superadmin/settings", icon: Sliders },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <Link href="/superadmin/dashboard" className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#2563EB] via-[#3882F6] to-[#60A5FA] flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-[#3882F6]/25 shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-tight truncate max-w-[165px]"
              title={schoolName}
            >
              Erudian360
            </span>
            <span className="text-[11px] font-semibold text-[#3882F6] dark:text-[#60A5FA] flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Super Admin Panel
            </span>
          </div>
        </Link>

        {/* Mobile close button */}
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden h-8 w-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Links - Static Fixed Categories, Instant Rendering */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-slate-200">
        {navCategories.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {group.title}
            </div>

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.id === "dashboard" && pathname === "/superadmin") ||
                (item.id === "departments" && pathname === "/superadmin/departments") ||
                (item.id === "programs" && pathname === "/superadmin/programs") ||
                (item.id === "integrations" &&
                  (pathname.startsWith("/superadmin/integrations") ||
                    pathname.startsWith("/super-admin/integrations"))) ||
                (item.id === "backups" &&
                  (pathname.startsWith("/superadmin/backups") ||
                    pathname.startsWith("/super-admin/backups"))) ||
                (item.id === "modules" &&
                  (pathname === "/superadmin/modules" ||
                    pathname === "/superadmin/feature-flags" ||
                    pathname === "/super-admin/feature-flags"));

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#3882F6] text-white shadow-sm shadow-[#3882F6]/25 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                        isActive
                          ? "bg-white/25 text-white"
                          : "bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 text-[#3882F6] dark:text-[#93C5FD] border border-[#BFDBFE] dark:border-[#3882F6]/40"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}

        {/* Quick Cross-Portal Jump Links */}
        {(isEnabled("admin_portal") || isEnabled("finance_portal")) && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tenant Workspaces
            </div>
            {isEnabled("admin_portal") && (
              <Link
                href="/admin/dashboard"
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD] transition-all"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <ExternalLink className="h-4 w-4 text-[#3882F6] dark:text-[#60A5FA] shrink-0" />
                  <span className="truncate">Campus Admin Portal</span>
                </div>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </Link>
            )}
            {isEnabled("finance_portal") && (
              <Link
                href="/finance/dashboard"
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD] transition-all"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <ExternalLink className="h-4 w-4 text-[#60A5FA] shrink-0" />
                  <span className="truncate">Bursary &amp; Finance</span>
                </div>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </Link>
            )}
          </div>
        )}
      </nav>

      {/* Sidebar Footer with Super Admin Details and Logout Button */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/80">
        {/* User Card */}
        <Link
          href="/superadmin/settings?tab=platform"
          onClick={() => setMobileOpen(false)}
          title="View My Profile & Photo"
          className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 hover:border-[#3882F6]/40 mb-2.5 shadow-2xs transition-colors"
        >
          <div className="relative">
            <UserAvatar src={avatarUrl} name={userName} size="md" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-800" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate leading-snug">
              {userName}
            </div>
            <div className="text-[10px] text-[#3882F6] dark:text-[#60A5FA] font-medium truncate">
              {userRole}
            </div>
          </div>
        </Link>

        {/* Prominent Modern Logout Button matching Admin layout */}
        <button
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-red-50 dark:bg-red-950/50 hover:bg-red-100/90 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-xs font-semibold transition-all border border-red-200/80 dark:border-red-900/70 shadow-2xs active:scale-[0.98] cursor-pointer disabled:opacity-50"
          title="Sign out of Super Admin Console"
        >
          {isSigningOut ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-red-600 dark:text-red-400" />
              <span>Signing out...</span>
            </>
          ) : (
            <>
              <LogOut className="h-4 w-4 text-red-600 dark:text-red-400" />
              <span>Log Out</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex text-slate-800 dark:text-slate-100 font-sans antialiased">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Mobile Drawer Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 w-64 z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </div>

      {/* Desktop Sidebar: Permanent fixed width w-64 */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 lg:z-40 border-r border-slate-200/80 dark:border-slate-800 shadow-xs">
        {sidebarContent}
      </aside>

      {/* Main Viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:pl-64">
        {/* Top App Bar matching Admin Portal */}
        <header className="h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          {/* Left: Mobile hamburger + Search input */}
          <div className="flex items-center gap-3 flex-1 max-w-xs sm:max-w-md">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden h-9 w-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <GlobalSearchBar
              portal="superadmin"
              placeholder="Search schools, modules, admins, background jobs, logs..."
            />
          </div>

          {/* Center: Live Date & Time pill */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-xl text-[12px] text-slate-600 dark:text-slate-300 font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <Clock className="h-3.5 w-3.5 text-[#3882F6] dark:text-[#60A5FA]" />
            <span>
              Date & time: <span className="font-semibold text-slate-800 dark:text-slate-100">{currentTime || "Loading..."}</span>
            </span>
          </div>

          {/* Right: Scope Badge & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Actions Stack */}
            <div className="flex items-center gap-1.5">
              <ThemeToggle variant="compact" align="right" />

              {/* Notifications */}
              <Link
                href="/superadmin/audit"
                className="relative h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                title="Security Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </Link>

              {/* Chat / Messages */}
              <Link
                href="/superadmin/communications"
                className="relative h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                title={
                  unreadEmailsCount > 0
                    ? `${unreadEmailsCount} Unread Leads & School Messages`
                    : "Communications Hub"
                }
              >
                <MessageSquare className="h-4 w-4" />
                {unreadEmailsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                    {unreadEmailsCount}
                  </span>
                )}
              </Link>

              {/* Fullscreen Toggle */}
              <button
                onClick={() => {
                  if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                  } else {
                    document.exitFullscreen().catch(() => {});
                  }
                }}
                className="hidden md:flex h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Toggle Fullscreen"
              >
                <Maximize2 className="h-4 w-4" />
              </button>

              {/* Profile Avatar & Dropdown */}
              <div className="relative pl-2 border-l border-slate-200 dark:border-slate-700 ml-1">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <UserAvatar src={avatarUrl} name={userName} size="sm" />
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 hidden sm:block" />
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{userName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{userEmail}</div>
                    </div>

                    <Link
                      href="/superadmin/settings?tab=platform"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD]"
                    >
                      <User className="h-3.5 w-3.5 text-[#3882F6] dark:text-[#60A5FA]" />
                      <span>My Profile &amp; Photo</span>
                    </Link>

                    <Link
                      href="/superadmin/roles"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD]"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-[#3882F6] dark:text-[#60A5FA]" />
                      <span>Roles & Access Control</span>
                    </Link>

                    <Link
                      href="/superadmin/health"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD]"
                    >
                      <Activity className="h-3.5 w-3.5 text-[#60A5FA]" />
                      <span>Platform Health</span>
                    </Link>

                    <Link
                      href="/superadmin/audit"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD]"
                    >
                      <FileCheck2 className="h-3.5 w-3.5 text-[#3882F6] dark:text-[#60A5FA]" />
                      <span>Global Audit Trail</span>
                    </Link>

                    <Link
                      href="/superadmin/settings"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6] dark:hover:text-[#93C5FD]"
                    >
                      <Sliders className="h-3.5 w-3.5 text-[#60A5FA]" />
                      <span>Platform Settings</span>
                    </Link>

                    <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer text-left font-medium"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function SuperAdminLayout({ children }: SuperAdminLayoutProps) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center text-slate-500 dark:text-slate-400 text-xs font-medium">
          Loading Super Admin Console...
        </div>
      }
    >
      <SuperAdminLayoutInner>{children}</SuperAdminLayoutInner>
    </React.Suspense>
  );
}
