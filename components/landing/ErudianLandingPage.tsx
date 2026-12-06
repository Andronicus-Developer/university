"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  CreditCard,
  FileCheck2,
  GraduationCap,
  Hammer,
  LayoutDashboard,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  Phone,
  School,
  Search,
  Settings,
  Sliders,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  User,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { RequestDemoModal } from "@/components/landing/RequestDemoModal";
import { ChatWithSalesModal } from "@/components/landing/ChatWithSalesModal";
import {
  DEFAULT_LANDING_PAGE_CONTENT,
  type FeatureCardItem,
  type FeatureIconKey,
  type FooterActionLink,
  type HeroSectionContent,
  type LandingPageContent,
  type ResultsHighlightItem,
  type SchoolTypeShowcaseItem,
  type TestimonialItem,
} from "@/lib/landing/default-content";

interface ErudianLandingPageProps {
  initialContent?: LandingPageContent;
}

const FEATURE_ICON_MAP: Record<
  FeatureIconKey,
  React.ComponentType<{ className?: string }>
> = {
  users: Users,
  chart: BarChart3,
  "credit-card": CreditCard,
  "user-check": UserCheck,
  "message-square": MessageSquare,
  "graduation-cap": GraduationCap,
  calendar: Calendar,
  "book-open": BookOpen,
  award: Award,
  sparkles: Sparkles,
};

const RESULT_ICON_MAP: Record<
  ResultsHighlightItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  "check-circle": CheckCircle2,
  "trending-up": TrendingUp,
  award: Award,
};

function BrandMark({
  variant = "light",
  brandPrimary = "Erudian",
  brandAccent = "360",
  logoUrl = "",
}: {
  variant?: "light" | "dark";
  brandPrimary?: string;
  brandAccent?: string;
  logoUrl?: string;
}) {
  const isDark = variant === "dark";

  if (logoUrl) {
    return (
      <span className="inline-flex items-center gap-2.5 select-none">
        <img
          src={logoUrl}
          alt={`${brandPrimary}${brandAccent} logo`}
          className="h-8 w-auto max-w-[140px] object-contain"
        />
        {(brandPrimary || brandAccent) && (
          <span
            className={`text-[19px] font-extrabold tracking-tight leading-none ${
              isDark ? "text-white" : "text-[#0F172A] dark:text-white"
            }`}
          >
            {brandPrimary}
            <span className={isDark ? "text-[#93C5FD]" : "text-[#3882F6]"}>
              {brandAccent}
            </span>
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-7 w-7 shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={isDark ? "erudianBlueCapTopDark" : "erudianBlueCapTopLight"}
            x1="4"
            y1="7"
            x2="36"
            y2="24"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isDark ? "#FFFFFF" : "#60A5FA"} />
            <stop offset="100%" stopColor={isDark ? "#DBEAFE" : "#3882F6"} />
          </linearGradient>
          <linearGradient
            id={isDark ? "erudianBlueCapBaseDark" : "erudianBlueCapBaseLight"}
            x1="10"
            y1="21"
            x2="30"
            y2="34"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isDark ? "#93C5FD" : "#3882F6"} />
            <stop offset="100%" stopColor={isDark ? "#60A5FA" : "#2563EB"} />
          </linearGradient>
        </defs>
        <path
          d="M18.9 7.55C19.6 7.2 20.4 7.2 21.1 7.55L35.8 14.9C36.7 15.35 36.7 16.25 35.8 16.7L21.1 24.05C20.4 24.4 19.6 24.4 18.9 24.05L4.2 16.7C3.3 16.25 3.3 15.35 4.2 14.9L18.9 7.55Z"
          fill={`url(#${isDark ? "erudianBlueCapTopDark" : "erudianBlueCapTopLight"})`}
        />
        <path
          d="M10.5 21.6L20 26.35L29.5 21.6V28.6C29.5 31.6 25.25 34 20 34C14.75 34 10.5 31.6 10.5 28.6V21.6Z"
          fill={`url(#${isDark ? "erudianBlueCapBaseDark" : "erudianBlueCapBaseLight"})`}
        />
        <path
          d="M33.5 17.6V26.4"
          stroke={isDark ? "#93C5FD" : "#2563EB"}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M33.5 25.3C34.8 25.3 35.6 27.5 35.6 29.7C35.6 30.7 34.7 31.4 33.5 31.4C32.3 31.4 31.4 30.7 31.4 29.7C31.4 27.5 32.2 25.3 33.5 25.3Z"
          fill={isDark ? "#DBEAFE" : "#3882F6"}
        />
      </svg>
      <span
        className={`text-[20px] font-extrabold tracking-tight leading-none ${
          isDark ? "text-white" : "text-[#0F172A] dark:text-white"
        }`}
      >
        {brandPrimary}
        <span className={isDark ? "text-[#60A5FA]" : "text-[#3882F6]"}>
          {brandAccent}
        </span>
      </span>
    </span>
  );
}

function SourceBadge({ source }: { source: TestimonialItem["source"] }) {
  if (source === "Trustpilot") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
        <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
        Trustpilot
      </span>
    );
  }
  if (source === "G2") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#3882F6] dark:text-[#93C5FD]">
        <span className="h-3.5 w-3.5 rounded-full bg-[#3882F6] text-white text-[8px] flex items-center justify-center font-extrabold">
          G
        </span>
        G2
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 dark:text-sky-400">
      <span className="h-2.5 w-2.5 rotate-45 bg-[#60A5FA] inline-block" />
      Capterra
    </span>
  );
}

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <div className="h-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-2xs hover:shadow-md hover:border-[#93C5FD] dark:hover:border-[#3882F6]/60 transition-all flex flex-col justify-between gap-5">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className={`h-10 w-10 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                item.avatarBg || "bg-[#EFF6FF] text-[#3882F6]"
              }`}
            >
              {item.initials}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {item.name}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                {item.role}
              </div>
            </div>
          </div>
          <SourceBadge source={item.source} />
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          &ldquo;{item.quote}&rdquo;
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
            />
          ))}
        </div>
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
          5.0
        </span>
      </div>
    </div>
  );
}

function FeatureBentoCard({
  item,
  onOpenDemo,
}: {
  item: FeatureCardItem;
  onOpenDemo: (mod?: string) => void;
}) {
  const Icon = FEATURE_ICON_MAP[item.icon] || Sparkles;
  return (
    <div className="flex-1 rounded-3xl bg-[#F8FAFC] dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between gap-5 hover:border-[#93C5FD] dark:hover:border-[#3882F6]/60 hover:bg-white dark:hover:bg-slate-900 hover:shadow-md transition-all">
      <div className="space-y-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#3882F6] to-[#60A5FA] text-white flex items-center justify-center shadow-sm shadow-[#3882F6]/25">
          <Icon className="h-4.5 w-4.5" />
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          {item.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {item.description}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onOpenDemo(item.demoModule || item.title)}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3882F6] dark:text-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#93C5FD] cursor-pointer w-fit transition-colors"
      >
        <span>Learn More</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function SchoolTypeCard({
  item,
  onExplore,
}: {
  item: SchoolTypeShowcaseItem;
  onExplore: (mod: string) => void;
}) {
  const styles =
    item.typeKey === "vocational"
      ? {
          icon: Hammer,
          iconBg: "from-[#2563EB] to-[#3882F6] shadow-[#3882F6]/25",
          badge:
            "bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#2563EB] dark:text-[#93C5FD]",
          check: "text-[#3882F6] dark:text-[#60A5FA]",
        }
      : item.typeKey === "high_school"
      ? {
          icon: School,
          iconBg: "from-[#3882F6] to-[#60A5FA] shadow-[#3882F6]/25",
          badge:
            "bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD]",
          check: "text-[#3882F6] dark:text-[#60A5FA]",
        }
      : {
          icon: GraduationCap,
          iconBg: "from-[#3882F6] to-[#93C5FD] shadow-[#3882F6]/25",
          badge:
            "bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD]",
          check: "text-[#3882F6] dark:text-[#60A5FA]",
        };

  const Icon = styles.icon;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-7 flex flex-col justify-between gap-6 shadow-2xs hover:shadow-lg hover:border-[#93C5FD] dark:hover:border-[#3882F6]/60 transition-all">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div
            className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${styles.iconBg} text-white flex items-center justify-center shadow-md`}
          >
            <Icon className="h-5 w-5" />
          </div>
          {item.badge && (
            <span
              className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${styles.badge}`}
            >
              {item.badge}
            </span>
          )}
        </div>

        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {item.title}
          </h3>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {item.description}
          </p>
        </div>

        {Array.isArray(item.bullets) && item.bullets.length > 0 && (
          <ul className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
            {item.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 mt-0.5 ${styles.check}`}
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={() => onExplore(item.title)}
        className="w-full py-2.5 px-4 rounded-full bg-[#F8FAFC] dark:bg-slate-800 hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/40 border border-slate-200/80 dark:border-slate-700 hover:border-[#93C5FD] text-xs font-bold text-slate-900 dark:text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <span>{item.ctaLabel || "Request Demo"}</span>
        <ArrowRight className="h-3.5 w-3.5 text-[#3882F6] dark:text-[#60A5FA]" />
      </button>
    </div>
  );
}

/**
 * High School System Admin Dashboard Preview in the Hero section,
 * wired dynamically to CMS hero metrics & alert badges and themed in #3882F6.
 */
function HeroDashboardShowcase({
  hero,
  onOpenDemo,
}: {
  hero: HeroSectionContent;
  onOpenDemo: (mod?: string) => void;
}) {
  const navGroups = [
    {
      title: "Overview",
      items: [{ label: "Dashboard", Icon: LayoutDashboard, active: true }],
    },
    {
      title: "Academics & Terms",
      items: [
        { label: "Classes / Forms", Icon: Award, active: false },
        { label: "Subjects", Icon: BookOpen, active: false },
        { label: "Terms & Year", Icon: Calendar, active: false },
      ],
    },
    {
      title: "People & Guardians",
      items: [
        { label: "Students", Icon: GraduationCap, active: false },
        { label: "Teachers", Icon: UserCheck, active: false },
        { label: "Parents / Guardians", Icon: Users, active: false },
      ],
    },
    {
      title: "Operations",
      items: [
        { label: "Class Timetable", Icon: CalendarDays, active: false },
        { label: "Attendance & Conduct", Icon: CheckSquare, active: false },
        { label: "Term Report Cards", Icon: FileCheck2, active: false },
        { label: "School Fees & Levies", Icon: CreditCard, active: false },
      ],
    },
    {
      title: "System",
      items: [{ label: "Settings", Icon: Sliders, active: false }],
    },
  ];

  const formBreakdown = [
    { name: "Form 3 Science A", students: 38, att: 97 },
    { name: "Grade 11 Arts", students: 34, att: 94 },
    { name: "Form 2 General", students: 41, att: 92 },
    { name: "Grade 9 STEM", students: 36, att: 95 },
  ];

  const feeBars = [
    { month: "Jan", collected: 72, target: 85 },
    { month: "Feb", collected: 84, target: 90 },
    { month: "Mar", collected: 78, target: 88 },
    { month: "Apr", collected: 91, target: 95 },
    { month: "May", collected: 86, target: 92 },
    { month: "Jun", collected: 94, target: 96 },
  ];

  const notices = (hero.alertBadges || []).slice(0, 3);

  return (
    <div
      data-keep-light="true"
      className="relative rounded-2xl bg-white border border-slate-200/90 shadow-[0_24px_70px_-15px_rgba(56,130,246,0.22)] overflow-hidden text-left select-none"
    >
      <div className="grid grid-cols-12">
        {/* Left High School System Admin Sidebar */}
        <div className="hidden sm:flex sm:col-span-3 flex-col justify-between border-r border-slate-100 bg-[#FAFCFF]">
          <div>
            <div className="px-3 py-2.5 border-b border-slate-100 flex items-center justify-between gap-1.5 bg-white">
              <div className="flex items-center gap-2 min-w-0">
                <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-[#3882F6] to-[#60A5FA] flex items-center justify-center shrink-0 shadow-xs shadow-[#3882F6]/30">
                  <School className="h-3.5 w-3.5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10.5px] font-extrabold tracking-tight text-slate-900 truncate">
                    Erudian360
                  </div>
                  <div className="text-[7.5px] font-bold text-[#3882F6] truncate">
                    High School Portal
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2 space-y-2">
              {navGroups.map((group) => (
                <div key={group.title}>
                  <div className="px-2 pb-0.5 text-[7px] font-bold uppercase tracking-wider text-slate-400">
                    {group.title}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map(({ label, Icon, active }) => (
                      <div
                        key={label}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[9.5px] font-medium transition-colors ${
                          active
                            ? "bg-[#3882F6] text-white font-semibold shadow-xs shadow-[#3882F6]/30"
                            : "text-slate-600"
                        }`}
                      >
                        <Icon
                          className={`h-2.5 w-2.5 shrink-0 ${
                            active ? "text-white" : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-2">
            <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]/80 p-2 space-y-1">
              <div className="text-[8.5px] font-bold text-slate-900 leading-tight">
                Term 2 Report Cards
              </div>
              <div className="text-[7.5px] text-slate-500 leading-snug">
                High school grading &amp; guardian alerts ready.
              </div>
              <button
                type="button"
                onClick={() => onOpenDemo("High School System Admin")}
                className="w-full py-1 rounded-lg bg-[#3882F6] hover:bg-[#2563EB] text-white text-[8px] font-bold cursor-pointer transition-colors"
              >
                Explore Demo
              </button>
            </div>
          </div>
        </div>

        {/* Main High School System Admin Workspace */}
        <div className="col-span-12 sm:col-span-9 p-3 sm:p-3.5 bg-[#F8FAFC]/80 space-y-2.5">
          {/* Top Breadcrumb + Quick Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[8px] font-semibold text-slate-400">
                Dashboard <span className="text-slate-300">/</span>{" "}
                <span className="text-[#3882F6] font-bold">
                  High School System Admin
                </span>
              </div>
              <div className="text-xs font-extrabold text-slate-900 leading-tight">
                System Admin Dashboard
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenDemo("Student Enrollment")}
                className="px-2 py-1 rounded-lg bg-[#3882F6] hover:bg-[#2563EB] text-white text-[8.5px] font-bold cursor-pointer transition-colors"
              >
                + Add Student
              </button>
              <span className="px-2 py-1 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#3882F6] text-[8.5px] font-bold">
                Fees Details
              </span>
            </div>
          </div>

          {/* High School System Admin Welcome Banner */}
          <div
            className="rounded-xl px-3.5 py-2.5 text-white flex items-center justify-between gap-3 shadow-sm shadow-[#3882F6]/20"
            style={{
              background:
                "linear-gradient(125deg, #1E3A8A 0%, #3882F6 58%, #60A5FA 100%)",
            }}
          >
            <div className="space-y-0.5 min-w-0">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[7.5px] font-bold uppercase tracking-wider text-blue-50">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                Academic Term Active · High School Portal
              </div>
              <div className="text-xs sm:text-[13px] font-extrabold truncate">
                Welcome back, Principal Mensah!
              </div>
              <div className="text-[8px] text-blue-100 truncate">
                Forms, subjects, attendance roll calls, report cards &amp; term fees in one view.
              </div>
            </div>
            <div className="hidden md:flex flex-col items-end shrink-0 text-right">
              <span className="text-[8px] text-blue-100 font-medium">
                {hero.summaryTitle || "Academic Summary"}
              </span>
              <span className="text-xs font-extrabold text-white">
                {hero.summaryStatus || "Live"} · 18 Forms
              </span>
            </div>
          </div>

          {/* 4 High School KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="rounded-xl bg-white border border-slate-200/70 p-2 shadow-2xs">
              <div className="text-[8px] font-semibold text-slate-500 truncate">
                Classes / Forms
              </div>
              <div className="mt-1 flex items-end justify-between">
                <span className="text-sm font-extrabold text-slate-900 leading-none">
                  18
                </span>
                <span className="text-[7.5px] font-bold text-[#3882F6]">
                  Active
                </span>
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-[#3882F6]" />
              </div>
            </div>

            <div className="rounded-xl bg-white border border-slate-200/70 p-2 shadow-2xs">
              <div className="text-[8px] font-semibold text-slate-500 truncate">
                Enrolled Students
              </div>
              <div className="mt-1 flex items-end justify-between">
                <span className="text-sm font-extrabold text-slate-900 leading-none">
                  1,248
                </span>
                <span className="text-[7.5px] font-bold text-emerald-600">
                  +4.2%
                </span>
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-11/12 rounded-full bg-[#60A5FA]" />
              </div>
            </div>

            <div className="rounded-xl bg-white border border-slate-200/70 p-2 shadow-2xs">
              <div className="text-[8px] font-semibold text-slate-500 truncate">
                {hero.attendanceLabel || "Attendance Rate"}
              </div>
              <div className="mt-1 flex items-end justify-between">
                <span className="text-sm font-extrabold text-slate-900 leading-none">
                  {hero.attendanceValue || "94.6%"}
                </span>
                <span className="text-[7.5px] font-bold text-[#3882F6]">
                  Today
                </span>
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[94%] rounded-full bg-[#3882F6]" />
              </div>
            </div>

            <div className="rounded-xl bg-white border border-slate-200/70 p-2 shadow-2xs">
              <div className="text-[8px] font-semibold text-slate-500 truncate">
                {hero.feeCollectionLabel || "Fee Collection"}
              </div>
              <div className="mt-1 flex items-end justify-between">
                <span className="text-sm font-extrabold text-slate-900 leading-none">
                  {hero.feeCollectionValue || "88.2%"}
                </span>
                <span className="text-[7.5px] font-bold text-emerald-600">
                  Term 2
                </span>
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[88%] rounded-full bg-[#60A5FA]" />
              </div>
            </div>
          </div>

          {/* Middle Row: Attendance Ring & Form Overview + Fee Collection Chart */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <div className="md:col-span-7 rounded-xl bg-white border border-slate-200/70 p-2.5 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9.5px] font-bold text-slate-900">
                  Forms &amp; Attendance Overview
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-[#EFF6FF] text-[7.5px] font-bold text-[#3882F6]">
                  24 Subjects
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#DBEAFE"
                      strokeWidth="4"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#3882F6"
                      strokeWidth="4"
                      strokeDasharray="94, 100"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-[9.5px] font-extrabold text-slate-900">
                    {hero.attendanceValue || "94.6%"}
                  </span>
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  {formBreakdown.map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between gap-2 text-[8px]"
                    >
                      <span className="font-semibold text-slate-700 truncate w-24">
                        {row.name}
                      </span>
                      <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#3882F6] to-[#60A5FA]"
                          style={{ width: `${row.att}%` }}
                        />
                      </div>
                      <span className="font-bold text-[#3882F6] shrink-0">
                        {row.att}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-5 rounded-xl bg-white border border-slate-200/70 p-2.5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9.5px] font-bold text-slate-900">
                  School Fees Trend
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[7.5px] font-semibold text-slate-600">
                  This Term
                </span>
              </div>
              <div className="h-16 flex items-end justify-between gap-1.5 pt-1 px-0.5">
                {feeBars.map((bar) => (
                  <div
                    key={bar.month}
                    className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end"
                  >
                    <div className="w-full flex items-end justify-center gap-0.5 h-12">
                      <div
                        className="w-1.5 rounded-t-sm bg-[#3882F6]"
                        style={{ height: `${bar.collected}%` }}
                      />
                      <div
                        className="w-1.5 rounded-t-sm bg-[#93C5FD]"
                        style={{ height: `${bar.target}%` }}
                      />
                    </div>
                    <span className="text-[7px] font-medium text-slate-400">
                      {bar.month}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3 pt-1 text-[7px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3882F6]" />
                  Collected
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#93C5FD]" />
                  Expected
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Row: High School Notice Board (CMS alertBadges) + Star Student Highlight */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <div className="md:col-span-7 rounded-xl bg-white border border-slate-200/70 p-2.5 shadow-2xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9.5px] font-bold text-slate-900">
                  High School Notice Board
                </span>
                <span className="text-[8px] font-semibold text-[#3882F6]">
                  Live Updates
                </span>
              </div>
              <div className="space-y-1">
                {(notices.length > 0
                  ? notices
                  : [
                      { label: "Term Report Cards Ready", value: "94.2%", tone: "purple" as const },
                      { label: "Parent-Teacher Conference", value: "Thu 10AM", tone: "sky" as const },
                      { label: "Mid-Term Exam Schedule", value: "Published", tone: "emerald" as const },
                    ]
                ).map((pill, idx) => (
                  <div
                    key={`${pill.label}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] px-2 py-1"
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span className="h-3.5 w-3.5 rounded-md bg-[#EFF6FF] text-[#3882F6] text-[7.5px] font-bold flex items-center justify-center shrink-0">
                        ✓
                      </span>
                      <span className="text-[8px] font-semibold text-slate-700 truncate">
                        {pill.label}
                      </span>
                    </span>
                    <span className="text-[7.5px] font-bold text-[#3882F6] shrink-0">
                      {pill.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="md:col-span-5 rounded-xl p-2.5 text-white flex flex-col justify-between shadow-sm shadow-[#3882F6]/20"
              style={{
                background:
                  "linear-gradient(145deg, #3882F6 0%, #60A5FA 100%)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-bold uppercase tracking-wider text-blue-100">
                  Star Student · Term 2
                </span>
                <Award className="h-3.5 w-3.5 text-white/90" />
              </div>
              <div className="flex items-center gap-2 my-1">
                <div className="h-7 w-7 rounded-full bg-white text-[#3882F6] font-extrabold text-[9.5px] flex items-center justify-center shrink-0">
                  AM
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold truncate">
                    Ama Boateng
                  </div>
                  <div className="text-[7.5px] text-blue-100 truncate">
                    Form 3 Science A · 98.4% Avg
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-[7.5px] font-semibold bg-white/15 rounded-lg px-2 py-1">
                <span>Teachers: 58 Active</span>
                <span>Parents: 96% Linked</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable Erudian360 compact mobile preview screen shown in Bottom CTA Banner.
 */
function CenterPhoneScreen({
  compact = false,
  onOpenDemo,
}: {
  compact?: boolean;
  onOpenDemo?: () => void;
}) {
  return (
    <div
      data-keep-light="true"
      className="relative bg-[#111827] rounded-t-[36px] p-2.5 pb-0 shadow-2xl border border-slate-800/80"
    >
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-full z-20" />
      <div className="bg-[#FAFBFD] rounded-t-[28px] pt-7 px-3.5 pb-4 text-left overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-[#3882F6] text-white text-[10px] font-bold flex items-center justify-center">
              KM
            </div>
            <div>
              <div className="text-[10.5px] font-bold text-slate-900 leading-none">
                Kwame Mensah
              </div>
              <div className="text-[8.5px] text-slate-500 mt-0.5">
                ID: ERD-2026-0418
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-6 w-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500">
              <Search className="h-3 w-3" />
            </span>
            <span className="h-6 w-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500">
              <Bell className="h-3 w-3" />
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] p-3 mb-3 border border-[#BFDBFE]/80">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="text-[11px] font-extrabold text-slate-900">
                Ready to Learn?
              </div>
              <p className="text-[8.5px] text-slate-600 leading-snug max-w-[130px]">
                Track live attendance, exams, and schedules across all schools.
              </p>
              <button
                type="button"
                onClick={onOpenDemo}
                className="mt-1 px-2.5 py-1 rounded-full bg-[#3882F6] text-white text-[8.5px] font-semibold cursor-pointer"
              >
                View Schedule
              </button>
            </div>
            <div className="h-12 w-12 rounded-xl bg-white border border-[#BFDBFE] flex items-center justify-center shrink-0">
              <GraduationCap className="h-6 w-6 text-[#3882F6]" />
            </div>
          </div>
        </div>

        <div className="mb-3">
          <div className="flex items-center justify-between text-[9px] font-bold text-slate-800 mb-2">
            <span>Quick Access</span>
            <span className="text-[#3882F6]">See all</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {[
              { label: "Attendance", Icon: UserCheck, bg: "bg-[#EFF6FF] text-[#3882F6]" },
              { label: "Timetable", Icon: Calendar, bg: "bg-sky-50 text-sky-600" },
              { label: "Results", Icon: Award, bg: "bg-amber-50 text-amber-600" },
              { label: "Fees", Icon: CreditCard, bg: "bg-emerald-50 text-emerald-600" },
            ].map(({ label, Icon, bg }) => (
              <div
                key={label}
                className="rounded-xl bg-white border border-slate-100 py-2 px-1 flex flex-col items-center gap-1"
              >
                <span className={`h-6 w-6 rounded-lg flex items-center justify-center ${bg}`}>
                  <Icon className="h-3 w-3" />
                </span>
                <span className="text-[7.5px] font-semibold text-slate-700 truncate w-full">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {!compact && (
          <div className="rounded-xl bg-white border border-slate-100 p-2.5 flex items-center justify-between">
            <div>
              <div className="text-[9px] font-bold text-slate-900">
                Academic Overview
              </div>
              <div className="text-[8px] text-slate-500">
                Term GPA: 3.85 · 96% Attendance
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[8px] font-bold">
              Active
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ErudianLandingPage({
  initialContent = DEFAULT_LANDING_PAGE_CONTENT,
}: ErudianLandingPageProps) {
  const content = initialContent || DEFAULT_LANDING_PAGE_CONTENT;
  const visibility = content.visibility || DEFAULT_LANDING_PAGE_CONTENT.visibility;

  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoModule, setDemoModule] = useState<string | undefined>(undefined);
  const [demoPlan, setDemoPlan] = useState<string | undefined>(undefined);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");
  const [salesModalOpen, setSalesModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [profileMenuOpen]);

  const isDarkTheme = mounted && resolvedTheme === "dark";
  const toggleDarkMode = () => {
    setTheme(isDarkTheme ? "light" : "dark");
  };

  const openDemo = (moduleName?: string, planName?: string) => {
    setDemoModule(moduleName);
    setDemoPlan(planName);
    setSalesModalOpen(false);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setDemoModalOpen(true);
  };

  const openSales = () => {
    setDemoModalOpen(false);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setSalesModalOpen(true);
  };

  const renderFooterItem = (item: FooterActionLink, keyPrefix: string) => {
    if (item.action === "demo") {
      return (
        <li key={`${keyPrefix}-${item.label}`}>
          <button
            type="button"
            onClick={() => openDemo(item.demoModule)}
            className="hover:text-white transition-colors cursor-pointer text-left"
          >
            {item.label}
          </button>
        </li>
      );
    }
    if (item.action === "sales") {
      return (
        <li key={`${keyPrefix}-${item.label}`}>
          <button
            type="button"
            onClick={openSales}
            className="hover:text-white transition-colors cursor-pointer text-left"
          >
            {item.label}
          </button>
        </li>
      );
    }
    const href = item.href || "#home";
    const isInternalRoute = href.startsWith("/");
    return (
      <li key={`${keyPrefix}-${item.label}`}>
        {isInternalRoute ? (
          <Link href={href} className="hover:text-white transition-colors">
            {item.label}
          </Link>
        ) : (
          <a href={href} className="hover:text-white transition-colors">
            {item.label}
          </a>
        )}
      </li>
    );
  };

  const {
    navbar,
    hero,
    features,
    school_types,
    results_spotlight,
    about_stats,
    pricing,
    testimonials,
    faq,
    cta_banner,
    footer,
  } = content;

  const featureItems = features.items || [];
  const col1Features = featureItems.slice(0, 2);
  const col2Feature = featureItems[2];
  const col3Features = featureItems.slice(3, 5);
  const extraFeatures = featureItems.slice(5);

  const proficiencyNum = Math.min(
    100,
    Math.max(
      0,
      Number.parseInt(
        String(results_spotlight.proficiencyValue).replace(/[^0-9]/g, ""),
        10
      ) || 95
    )
  );

  // Ensure Image 1's "Watch Demo" / "Watch Video" slot always becomes "Chat with Sales"
  // while preserving custom CMS labels when customized.
  const secondaryHeroCta =
    !hero.secondaryCtaLabel ||
    hero.secondaryCtaLabel.toLowerCase() === "watch demo" ||
    hero.secondaryCtaLabel.toLowerCase() === "watch video"
      ? "Chat with Sales"
      : hero.secondaryCtaLabel;

  const secondaryBannerCta =
    !cta_banner.secondaryCtaLabel ||
    cta_banner.secondaryCtaLabel.toLowerCase() === "watch demo" ||
    cta_banner.secondaryCtaLabel.toLowerCase() === "watch video"
      ? "Chat with Sales"
      : cta_banner.secondaryCtaLabel;

  return (
    <div className="min-h-screen bg-[#FAFBFD] dark:bg-[#0B0F19] text-[#111827] dark:text-slate-100 font-sans overflow-x-clip transition-colors">
      {/* ===================================================================== */}
      {/* 1. STICKY NAVBAR (MATCHING IMAGE 1 3-ZONE HEADER + #3882F6 THEME)      */}
      {/* ===================================================================== */}
      {visibility.navbar && (
        <header
          className={`sticky top-0 z-50 w-full transition-all duration-200 ${
            scrolled
              ? "bg-white/90 dark:bg-[#0B0F19]/90 backdrop-blur-lg border-b border-slate-200/70 dark:border-slate-800/80 shadow-xs"
              : "bg-[#FAFBFD]/85 dark:bg-[#0B0F19]/80 backdrop-blur-md border-b border-transparent"
          }`}
        >
          <div className="max-w-[1260px] mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            {/* Left: Smooth-Scroll Navigation Links separated by subtle dots */}
            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-2.5 flex-1 min-w-0"
            >
              {(navbar.navLinks || []).map((link, idx) => (
                <React.Fragment key={`${link.label}-${idx}`}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="text-slate-300 dark:text-slate-600 text-xs select-none"
                    >
                      •
                    </span>
                  )}
                  <a
                    href={link.href || "#home"}
                    className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-[#3882F6] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
                  >
                    {link.label}
                  </a>
                </React.Fragment>
              ))}
            </nav>

            {/* Center: Brand Logo / Wordmark */}
            <div className="flex items-center justify-start lg:justify-center shrink-0">
              <Link
                href="/"
                className="inline-flex items-center"
                aria-label="Erudian360 Home"
              >
                <BrandMark
                  variant="light"
                  brandPrimary={navbar.brandPrimary}
                  brandAccent={navbar.brandAccent}
                  logoUrl={navbar.logoUrl}
                />
              </Link>
            </div>

            {/* Right: Desktop Dark Mode Toggle + Sign In + Request Demo Pill CTA */}
            <div className="hidden md:flex items-center justify-end gap-3.5 flex-1 shrink-0">
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label={isDarkTheme ? "Switch to light mode" : "Switch to dark mode"}
                title={isDarkTheme ? "Switch to light mode" : "Switch to dark mode"}
                className="h-9 w-9 rounded-full border border-slate-200/90 dark:border-slate-700/90 bg-white dark:bg-slate-900 hover:border-[#93C5FD] dark:hover:border-[#60A5FA] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/40 text-slate-700 dark:text-slate-200 hover:text-[#3882F6] dark:hover:text-[#93C5FD] flex items-center justify-center transition-all shadow-2xs cursor-pointer"
              >
                {mounted ? (
                  isDarkTheme ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )
                ) : (
                  <Moon className="h-4 w-4 opacity-70" />
                )}
              </button>
              <Link
                href={navbar.signInHref || "/login"}
                className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-[#3882F6] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap px-2 py-1.5"
              >
                {navbar.signInLabel || "Sign In"}
              </Link>
              <button
                type="button"
                onClick={() => openDemo()}
                className="pl-4 pr-1.5 py-1.5 rounded-full bg-gradient-to-r from-[#3882F6] to-[#60A5FA] hover:from-[#2563EB] hover:to-[#3882F6] text-white text-xs font-semibold shadow-md shadow-[#3882F6]/25 inline-flex items-center gap-2.5 transition-all cursor-pointer active:scale-[0.98]"
              >
                <span>{navbar.ctaLabel || "Request Demo"}</span>
                <span className="h-6 w-6 rounded-full bg-white text-[#3882F6] flex items-center justify-center shrink-0">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </button>
            </div>

            {/* Mobile & Tablet Actions (User profile dropdown on mobile + Hamburger below lg) */}
            <div className="flex items-center gap-2 lg:hidden">
              {/* Mobile Profile Icon Dropdown (md:hidden — replaces Dark Mode toggle on mobile) */}
              <div ref={profileMenuRef} className="relative md:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((v) => !v);
                    setMobileMenuOpen(false);
                  }}
                  aria-label="Open account menu"
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="h-9 w-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 hover:border-[#93C5FD] text-slate-700 dark:text-slate-200 hover:text-[#3882F6] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
                >
                  <User className="h-4 w-4" />
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Account and demo options"
                    className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/90 shadow-xl py-1.5 z-[60]"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => openDemo()}
                      className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/40 hover:text-[#3882F6] dark:hover:text-[#93C5FD] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>{navbar.ctaLabel || "Request Demo"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#3882F6] dark:text-[#60A5FA]" />
                    </button>
                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                    <Link
                      href={navbar.signInHref || "/login"}
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/40 hover:text-[#3882F6] dark:hover:text-[#93C5FD] flex items-center justify-between transition-colors"
                    >
                      <span>{navbar.signInLabel || "Sign In"}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                className="h-9 w-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 hover:border-[#93C5FD] text-slate-700 dark:text-slate-200 hover:text-[#3882F6] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Navigation Drawer */}
          {mobileMenuOpen && (
            <div
              id="mobile-nav-drawer"
              className="lg:hidden mx-4 mb-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 p-4 shadow-xl space-y-3"
            >
              <div className="flex flex-col gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                {(navbar.navLinks || []).map((link, idx) => (
                  <a
                    key={`mob-${link.label}-${idx}`}
                    href={link.href || "#home"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-xl hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#3882F6]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <Link
                  href={navbar.signInHref || "/login"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold"
                >
                  {navbar.signInLabel || "Sign In"}
                </Link>
                <button
                  type="button"
                  onClick={() => openDemo()}
                  className="flex-1 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#3882F6] to-[#60A5FA] text-white text-xs font-bold cursor-pointer"
                >
                  {navbar.ctaLabel || "Request Demo"}
                </button>
              </div>
            </div>
          )}
        </header>
      )}

      <main>
        {/* =================================================================== */}
        {/* 2. HERO SECTION (IMAGE 1 SPLIT LAYOUT + TRUST STRIP)                */}
        {/* =================================================================== */}
        {visibility.hero && (
          <section
            id="home"
            className="scroll-mt-20 relative w-full overflow-hidden bg-[#FAFBFD] dark:bg-[#0B0F19]"
          >
            {/* Soft #3882F6 / #60A5FA Radial Aura behind Dashboard Showcase */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 74% 44%, rgba(56, 130, 246, 0.16), rgba(96, 165, 250, 0.08) 38%, transparent 68%)",
              }}
            />

            <div className="relative z-10 max-w-[1260px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-10 sm:pb-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                {/* Left Column: Pill Badge, Headline, Subheading, Dual CTAs */}
                <div className="lg:col-span-5 space-y-6 text-left">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD] text-xs font-semibold">
                    <Star className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      All-in-One Platform for K-12, Universities &amp; Vocational
                    </span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-[50px] font-bold tracking-tight leading-[1.08] text-[#111827] dark:text-white">
                    {hero.headlineLine1}
                    {hero.headlineLine2 && (
                      <>
                        <br />
                        {hero.headlineLine2}
                      </>
                    )}
                  </h1>

                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                    {hero.subheading}
                  </p>

                  {/* Dual Hero CTAs matching Image 1: Request Demo + Chat with Sales */}
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <button
                      type="button"
                      onClick={() => openDemo()}
                      className="pl-6 pr-2 py-2 rounded-full bg-gradient-to-r from-[#3882F6] to-[#60A5FA] hover:from-[#2563EB] hover:to-[#3882F6] text-white text-xs sm:text-[13px] font-semibold shadow-lg shadow-[#3882F6]/25 inline-flex items-center gap-3 transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <span>{hero.primaryCtaLabel || "Request Demo"}</span>
                      <span className="h-7 w-7 rounded-full bg-white text-[#3882F6] flex items-center justify-center shrink-0">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={openSales}
                      className="px-5 py-2.5 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/60 border border-[#BFDBFE]/80 dark:border-[#3882F6]/40 text-[#2563EB] dark:text-[#93C5FD] text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2.5 transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <span className="h-6 w-6 rounded-full bg-[#3882F6] text-white flex items-center justify-center shrink-0">
                        <MessageCircle className="h-3 w-3" />
                      </span>
                      <span>{secondaryHeroCta}</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Custom CMS Hero Image OR Interactive Erudian360 Dashboard Showcase */}
                <div className="lg:col-span-7">
                  {hero.heroImageUrl ? (
                    <div className="rounded-2xl overflow-hidden shadow-[0_24px_70px_-15px_rgba(56,130,246,0.25)] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <img
                        src={hero.heroImageUrl}
                        alt={
                          [hero.headlineLine1, hero.headlineLine2]
                            .filter(Boolean)
                            .join(" ") ||
                          "Erudian360 platform dashboard for K-12, Universities, and Vocational Institutions"
                        }
                        className="w-full max-h-[460px] object-cover"
                      />
                    </div>
                  ) : (
                    <HeroDashboardShowcase
                      hero={hero}
                      onOpenDemo={(mod) => openDemo(mod)}
                    />
                  )}
                </div>
              </div>

              {/* Hero Bottom Trust Bar (Matching Image 1) */}
              <div className="mt-12 sm:mt-14 pt-6 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                {/* Left: Overlapping Avatars + 5 Stars + Trust Copy */}
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2.5">
                    {[
                      { init: "KM", bg: "bg-[#3882F6] text-white" },
                      { init: "GA", bg: "bg-[#60A5FA] text-white" },
                      { init: "DA", bg: "bg-[#1D4ED8] text-white" },
                      { init: "EB", bg: "bg-[#93C5FD] text-slate-900" },
                    ].map((av) => (
                      <div
                        key={av.init}
                        className={`h-10 w-10 rounded-full border-2 border-white dark:border-slate-900 font-bold text-[11px] flex items-center justify-center shadow-xs ${av.bg}`}
                      >
                        {av.init}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-0.5 mb-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-snug">
                      Trusted by 2,500+ K-12 Schools, Universities &amp;
                      <br className="hidden sm:inline" /> Vocational Institutions
                    </p>
                  </div>
                </div>

                {/* Right: Institution Badges */}
                <div className="space-y-2 w-full lg:w-auto">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Used by leading institutions worldwide
                  </div>
                  <div className="flex flex-wrap items-center gap-6 text-slate-700 dark:text-slate-300">
                    {[
                      { name: "Greenfield K-12 Academy", Icon: School },
                      { name: "Westbridge University", Icon: GraduationCap },
                      { name: "Apex Vocational Inst.", Icon: Building2 },
                    ].map(({ name, Icon }) => (
                      <div
                        key={name}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        <span className="h-7 w-7 rounded-lg bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE]/60 dark:border-slate-700 text-[#3882F6] dark:text-[#60A5FA] flex items-center justify-center">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="max-w-[125px] leading-tight">{name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 3. BENTO FEATURE GRID: PLATFORM CAPABILITIES                        */}
        {/* =================================================================== */}
        {visibility.features && (
          <section
            id="features"
            className="scroll-mt-20 max-w-[1160px] mx-auto px-5 sm:px-8 pt-20 sm:pt-24 pb-16"
          >
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">
                {features.headlineLine1}
                {features.headlineLine2 && (
                  <>
                    <br />
                    {features.headlineLine2}
                  </>
                )}
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {features.subtitle}
              </p>
            </div>

            {/* 3-Column Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              <div className="flex flex-col gap-5">
                {col1Features.map((item) => (
                  <FeatureBentoCard
                    key={item.id || item.title}
                    item={item}
                    onOpenDemo={openDemo}
                  />
                ))}
              </div>

              <div className="flex flex-col gap-5">
                <div
                  className="rounded-3xl p-5 pb-0 overflow-hidden border border-[#93C5FD]/50 dark:border-[#3882F6]/30 flex flex-col items-center justify-end shadow-lg shadow-[#3882F6]/15"
                  style={{
                    background:
                      "linear-gradient(165deg, #3882F6 0%, #60A5FA 65%, #93C5FD 100%)",
                  }}
                >
                  <div
                    data-keep-light="true"
                    className="w-[215px] bg-[#111827] rounded-t-[28px] p-2 pb-0 shadow-xl"
                  >
                    <div className="bg-white rounded-t-[22px] p-3 pb-4 text-left">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-900">
                          {features.phoneCardTitle}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#3882F6] text-[9px] font-bold">
                          {features.phoneCardBadge}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {[
                          {
                            cls: "Computer Science",
                            st: "Present",
                            col: "text-emerald-600",
                          },
                          {
                            cls: "Grade 11 Math",
                            st: "Present",
                            col: "text-emerald-600",
                          },
                          {
                            cls: "Welding Lab II",
                            st: "Verified",
                            col: "text-[#3882F6]",
                          },
                        ].map((row) => (
                          <div
                            key={row.cls}
                            className="rounded-xl bg-slate-50 border border-slate-100 px-2.5 py-1.5 flex items-center justify-between"
                          >
                            <span className="text-[9px] font-semibold text-slate-800">
                              {row.cls}
                            </span>
                            <span className={`text-[8.5px] font-bold ${row.col}`}>
                              {row.st}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {col2Feature && (
                  <FeatureBentoCard
                    key={col2Feature.id || col2Feature.title}
                    item={col2Feature}
                    onOpenDemo={openDemo}
                  />
                )}
              </div>

              <div className="flex flex-col gap-5">
                {col3Features.map((item) => (
                  <FeatureBentoCard
                    key={item.id || item.title}
                    item={item}
                    onOpenDemo={openDemo}
                  />
                ))}
              </div>
            </div>

            {/* Extra dynamic features added from Super Admin Editor */}
            {extraFeatures.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
                {extraFeatures.map((item) => (
                  <FeatureBentoCard
                    key={item.id || item.title}
                    item={item}
                    onOpenDemo={openDemo}
                  />
                ))}
              </div>
            )}

            {/* Centered #3882F6 Pill CTA */}
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => openDemo()}
                className="pl-6 pr-2 py-2 rounded-full bg-gradient-to-r from-[#3882F6] to-[#60A5FA] hover:from-[#2563EB] hover:to-[#3882F6] text-white text-xs font-bold inline-flex items-center gap-3 shadow-md shadow-[#3882F6]/25 transition-all cursor-pointer"
              >
                <span>{features.bottomCtaLabel || "Request Demo"}</span>
                <span className="h-7 w-7 rounded-full bg-white text-[#3882F6] flex items-center justify-center">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </button>
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 4. SOLUTIONS FOR K-12, UNIVERSITIES & VOCATIONAL INSTITUTIONS       */}
        {/* =================================================================== */}
        {visibility.school_types && (
          <section
            id="school-types"
            className="scroll-mt-20 bg-white dark:bg-slate-950/60 border-y border-slate-200/70 dark:border-slate-800/80 py-16 sm:py-20"
          >
            <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                {school_types.badge && (
                  <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD] text-[11px] font-bold">
                    {school_types.badge}
                  </span>
                )}
                <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">
                  {school_types.headlineLine1}
                  {school_types.headlineLine2 && (
                    <>
                      <br />
                      {school_types.headlineLine2}
                    </>
                  )}
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {school_types.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(school_types.items || []).map((item) => (
                  <SchoolTypeCard
                    key={item.id || item.title}
                    item={item}
                    onExplore={(mod) => openDemo(mod)}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 5. EXAM RESULTS & PERFORMANCE ANALYTICS SPOTLIGHT                   */}
        {/* =================================================================== */}
        {visibility.results_spotlight && (
          <section
            id="results-spotlight"
            className="scroll-mt-20 max-w-[1160px] mx-auto px-5 sm:px-8 py-14 sm:py-20"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <div
                className="rounded-[32px] p-8 pb-0 border border-[#93C5FD]/50 dark:border-[#3882F6]/30 flex justify-center items-end overflow-hidden min-h-[380px] shadow-xl shadow-[#3882F6]/15"
                style={{
                  background:
                    "linear-gradient(150deg, #3882F6 0%, #60A5FA 55%, #93C5FD 100%)",
                }}
              >
                <div
                  data-keep-light="true"
                  className="w-[270px] sm:w-[295px] bg-[#111827] rounded-t-[36px] p-2.5 pb-0 shadow-2xl"
                >
                  <div className="bg-white rounded-t-[28px] p-5 pb-6 text-left">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-extrabold text-slate-900">
                        {results_spotlight.phoneTitle}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#3882F6] text-[10px] font-bold">
                        {results_spotlight.phoneTerm}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 mb-5">
                      <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3">
                        <div className="text-[10px] text-slate-500 font-medium">
                          {results_spotlight.rankLabel}
                        </div>
                        <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                          {results_spotlight.rankValue}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3">
                        <div className="text-[10px] text-slate-500 font-medium">
                          {results_spotlight.averageLabel}
                        </div>
                        <div className="text-lg font-extrabold text-[#3882F6] mt-0.5">
                          {results_spotlight.averageValue}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-100 p-4 flex flex-col items-center">
                      <div className="text-[10.5px] font-bold text-slate-700 mb-3 self-start">
                        {results_spotlight.proficiencyLabel}
                      </div>
                      <div className="relative h-28 w-28 flex items-center justify-center">
                        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                          <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#DBEAFE"
                            strokeWidth="3.8"
                          />
                          <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#3882F6"
                            strokeWidth="3.8"
                            strokeDasharray={`${proficiencyNum}, 100`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="absolute text-xl font-extrabold text-slate-900">
                          {results_spotlight.proficiencyValue}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  {results_spotlight.badge && (
                    <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD] text-[11px] font-bold">
                      {results_spotlight.badge}
                    </span>
                  )}
                  <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">
                    {results_spotlight.headlineLine1}
                    {results_spotlight.headlineLine2 && (
                      <>
                        <br />
                        {results_spotlight.headlineLine2}
                      </>
                    )}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                    {results_spotlight.subtitle}
                  </p>
                </div>

                <div className="space-y-4">
                  {(results_spotlight.highlights || []).map((hl, idx) => {
                    const Icon = RESULT_ICON_MAP[hl.icon] || CheckCircle2;
                    return (
                      <div
                        key={`${hl.title}-${idx}`}
                        className="flex items-start gap-3.5"
                      >
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#3882F6] to-[#60A5FA] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#3882F6]/25">
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {hl.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {hl.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 6. WORKFLOW / OVERVIEW & IMPACT METRICS                             */}
        {/* =================================================================== */}
        {visibility.about_stats && (
          <section
            id="about"
            className="scroll-mt-20 max-w-[1160px] mx-auto px-5 sm:px-8 py-14 sm:py-20"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <div className="space-y-5">
                {about_stats.badge && (
                  <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD] text-[11px] font-bold">
                    {about_stats.badge}
                  </span>
                )}

                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">
                  {about_stats.headlineLine1}
                  {about_stats.headlineLine2 && (
                    <>
                      <br />
                      {about_stats.headlineLine2}
                    </>
                  )}
                </h2>

                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                  {about_stats.description}
                </p>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      openDemo(
                        about_stats.ctaModule || "Multi-Tenant Governance"
                      )
                    }
                    className="pl-6 pr-2 py-2 rounded-full bg-gradient-to-r from-[#3882F6] to-[#60A5FA] hover:from-[#2563EB] hover:to-[#3882F6] text-white text-xs font-bold shadow-md shadow-[#3882F6]/25 inline-flex items-center gap-3 transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <span>{about_stats.ctaLabel || "Request Demo"}</span>
                    <span className="h-7 w-7 rounded-full bg-white text-[#3882F6] flex items-center justify-center">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </div>
              </div>

              <div className="relative pb-6 sm:pb-0 sm:pl-10">
                <div className="rounded-[28px] overflow-hidden shadow-xl border border-slate-200/80 dark:border-slate-800 aspect-[4/3] bg-slate-100 dark:bg-slate-900">
                  <img
                    src={about_stats.imageUrl || "/images/classroom-showcase.png"}
                    alt={
                      about_stats.imageAlt ||
                      "Students learning in a connected classroom powered by Erudian360"
                    }
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="relative sm:absolute sm:-bottom-6 sm:left-0 mt-4 sm:mt-0 w-full sm:w-52 rounded-2xl bg-white dark:bg-slate-900 border border-[#BFDBFE]/60 dark:border-slate-800 p-5 shadow-xl space-y-4">
                  {(about_stats.stats || []).map((st, idx) => (
                    <div
                      key={`${st.label}-${idx}`}
                      className={
                        idx > 0
                          ? "pt-3 border-t border-slate-100 dark:border-slate-800"
                          : ""
                      }
                    >
                      <div className="text-xl font-extrabold text-[#3882F6] dark:text-[#60A5FA] leading-none">
                        {st.value}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 7. PRICING SECTION                                                  */}
        {/* =================================================================== */}
        {visibility.pricing && (
          <section
            id="pricing"
            className="scroll-mt-20 max-w-[1160px] mx-auto px-5 sm:px-8 py-16 sm:py-24"
          >
            <div className="text-center max-w-2xl mx-auto">
              {pricing.badge && (
                <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD] text-[11px] font-bold">
                  {pricing.badge}
                </span>
              )}
              <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">
                {pricing.headlineLine1}
                {pricing.headlineLine2 && (
                  <>
                    <br />
                    {pricing.headlineLine2}
                  </>
                )}
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {pricing.subtitle}
              </p>

              <div className="mt-6 inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] dark:bg-slate-900 border border-[#BFDBFE]/80 dark:border-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {pricing.monthlyLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("annual")}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                    billingCycle === "annual"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <span>{pricing.annualLabel}</span>
                  {pricing.annualBadge && (
                    <span className="px-2 py-0.5 rounded-full bg-[#3882F6] text-white text-[10px] font-bold">
                      {pricing.annualBadge}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch mt-12">
              {(pricing.tiers || []).map((tier) => {
                const displayPrice =
                  tier.customPriceLabel?.trim() ||
                  (billingCycle === "annual"
                    ? tier.annualPrice
                    : tier.monthlyPrice);
                const isCustomPrice =
                  Boolean(tier.customPriceLabel?.trim()) ||
                  displayPrice.toLowerCase() === "custom";
                const billingNote =
                  billingCycle === "annual"
                    ? tier.annualBillingNote
                    : tier.monthlyBillingNote;

                if (tier.highlighted) {
                  return (
                    <div
                      key={tier.id || tier.name}
                      className="relative rounded-3xl p-7 flex flex-col justify-between gap-6 text-white shadow-2xl shadow-[#3882F6]/25 border border-[#93C5FD]/40 lg:-translate-y-2"
                      style={{
                        background:
                          "linear-gradient(155deg, #2563EB 0%, #3882F6 52%, #60A5FA 100%)",
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-lg font-extrabold text-white">
                            {tier.name}
                          </h3>
                          {tier.badge && (
                            <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 text-white text-[10px] font-bold">
                              {tier.badge}
                            </span>
                          )}
                        </div>
                        {tier.audienceSubtitle && (
                          <p className="mt-1 text-[11px] font-semibold text-blue-100">
                            {tier.audienceSubtitle}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-blue-50/95 leading-relaxed">
                          {tier.description}
                        </p>

                        <div className="mt-6 pb-6 border-b border-white/20">
                          <div className="flex items-baseline gap-1">
                            <span className="text-4xl font-extrabold text-white tracking-tight">
                              {displayPrice}
                            </span>
                            {!isCustomPrice && (
                              <span className="text-xs font-semibold text-blue-100">
                                /mo
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 text-[11px] font-medium text-blue-100">
                            {billingNote}
                          </p>
                        </div>

                        <ul className="mt-6 space-y-3 text-xs text-white/95">
                          {(tier.features || []).map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <CheckCircle2 className="h-4 w-4 text-[#DBEAFE] shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          tier.ctaAction === "sales"
                            ? openSales()
                            : openDemo(undefined, tier.name)
                        }
                        className="w-full py-3 rounded-full bg-white hover:bg-[#EFF6FF] text-[#3882F6] text-xs font-bold shadow-md inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>{tier.ctaLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={tier.id || tier.name}
                    className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-7 flex flex-col justify-between gap-6 hover:border-[#93C5FD] dark:hover:border-[#3882F6]/60 transition-colors shadow-2xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                          {tier.name}
                        </h3>
                        {tier.badge && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE] dark:border-slate-700 text-[10px] font-bold text-[#3882F6] dark:text-[#93C5FD]">
                            {tier.badge}
                          </span>
                        )}
                      </div>
                      {tier.audienceSubtitle && (
                        <p className="mt-1 text-[11px] font-semibold text-[#3882F6] dark:text-[#93C5FD]">
                          {tier.audienceSubtitle}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {tier.description}
                      </p>

                      <div className="mt-6 pb-6 border-b border-slate-200/80 dark:border-slate-800">
                        <div className="flex items-baseline gap-1">
                          <span className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {displayPrice}
                          </span>
                          {!isCustomPrice && (
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              /mo
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {billingNote}
                        </p>
                      </div>

                      <ul className="mt-6 space-y-3 text-xs text-slate-700 dark:text-slate-300">
                        {(tier.features || []).map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-[#3882F6] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {tier.ctaAction === "sales" ? (
                      <button
                        type="button"
                        onClick={openSales}
                        className="w-full py-3 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/60 text-[#3882F6] dark:text-[#93C5FD] border border-[#BFDBFE] dark:border-[#3882F6]/40 text-xs font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#3882F6] dark:text-[#60A5FA]" />
                        <span>{tier.ctaLabel}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openDemo(undefined, tier.name)}
                        className="w-full py-3 rounded-full bg-[#3882F6] hover:bg-[#2563EB] text-white text-xs font-bold shadow-sm shadow-[#3882F6]/20 inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>{tier.ctaLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <span>{pricing.trustNote}</span>
              {pricing.trustActionLabel && (
                <button
                  type="button"
                  onClick={openSales}
                  className="font-bold text-[#3882F6] dark:text-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#93C5FD] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{pricing.trustActionLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 8. TESTIMONIALS SECTION (3-COLUMN GRID)                             */}
        {/* =================================================================== */}
        {visibility.testimonials && (
          <section
            id="reviews"
            className="scroll-mt-20 bg-white dark:bg-slate-950/60 border-y border-slate-200/70 dark:border-slate-800/80 py-16 sm:py-22"
          >
            <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
              <div className="max-w-2xl mx-auto text-center mb-12">
                {testimonials.badge && (
                  <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD] text-[11px] font-bold">
                    {testimonials.badge}
                  </span>
                )}
                <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">
                  {testimonials.headlineLine1}
                  {testimonials.headlineLine2 && (
                    <>
                      <br />
                      {testimonials.headlineLine2}
                    </>
                  )}
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {testimonials.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(testimonials.items || []).map((item, idx) => (
                  <TestimonialCard key={`${item.name}-${idx}`} item={item} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 9. FAQ ACCORDION SECTION                                            */}
        {/* =================================================================== */}
        {visibility.faq && (faq.items || []).length > 0 && (
          <section
            id="faq"
            className="scroll-mt-20 max-w-[920px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-6"
          >
            <div className="text-center max-w-2xl mx-auto mb-10">
              {faq.badge && (
                <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#BFDBFE] dark:border-[#3882F6]/40 text-[#3882F6] dark:text-[#93C5FD] text-[11px] font-bold">
                  {faq.badge}
                </span>
              )}
              <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">
                {faq.headlineLine1}
                {faq.headlineLine2 && (
                  <>
                    <br />
                    {faq.headlineLine2}
                  </>
                )}
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {faq.subtitle}
              </p>
            </div>

            <div className="space-y-3">
              {faq.items.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={`${item.question}-${idx}`}
                    className={`rounded-2xl bg-white dark:bg-slate-900 border overflow-hidden transition-colors ${
                      isOpen
                        ? "border-[#93C5FD] dark:border-[#3882F6]/60 shadow-xs"
                        : "border-slate-200/80 dark:border-slate-800"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#3882F6] dark:text-[#60A5FA] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-4 pt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 10. FULL-WIDTH #3882F6 CTA BANNER                                   */}
        {/* =================================================================== */}
        {visibility.cta_banner && (
          <section
            id="cta-banner"
            className="scroll-mt-20 max-w-[1160px] mx-auto px-5 sm:px-8 py-16 sm:py-20"
          >
            <div
              className="relative rounded-[32px] overflow-hidden px-7 sm:px-12 pt-10 sm:pt-12 pb-10 lg:pb-0 text-white shadow-2xl shadow-[#3882F6]/25"
              style={{
                background:
                  "linear-gradient(135deg, #2563EB 0%, #3882F6 52%, #60A5FA 100%)",
              }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 lg:pb-12 space-y-4">
                  <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.1]">
                    {cta_banner.headlineLine1}
                    {cta_banner.headlineLine2 && (
                      <>
                        <br />
                        {cta_banner.headlineLine2}
                      </>
                    )}
                    {cta_banner.headlineLine3 && (
                      <>
                        <br />
                        {cta_banner.headlineLine3}
                      </>
                    )}
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-50 max-w-md leading-relaxed">
                    {cta_banner.subtitle}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openDemo()}
                      className="pl-5 pr-2 py-2 rounded-full bg-[#0F172A] hover:bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-2.5 shadow-lg transition-all cursor-pointer"
                    >
                      <span>{cta_banner.primaryCtaLabel || "Request Demo"}</span>
                      <span className="h-6 w-6 rounded-full bg-[#3882F6] text-white flex items-center justify-center">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={openSales}
                      className="px-6 py-2.5 rounded-full bg-white hover:bg-[#EFF6FF] text-[#2563EB] text-xs font-bold inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#3882F6]" />
                      <span>{secondaryBannerCta}</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 flex justify-center lg:justify-end">
                  <div className="w-[260px] sm:w-[285px]">
                    <CenterPhoneScreen compact onOpenDemo={() => openDemo()} />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ===================================================================== */}
      {/* 11. DARK OBSIDIAN FOOTER + OVERSIZED ERUDIAN360 WORDMARK (IMAGE 2)    */}
      {/* ===================================================================== */}
      {visibility.footer && (
        <footer
          id="footer"
          className="scroll-mt-20 bg-[#09090D] text-white pt-16 overflow-hidden border-t border-slate-800/80"
        >
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
              <div className="md:col-span-6 space-y-4">
                <BrandMark
                  variant="dark"
                  brandPrimary={navbar.brandPrimary}
                  brandAccent={navbar.brandAccent}
                  logoUrl={navbar.logoUrl}
                />
                <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                  {footer.description}
                </p>
                <div className="space-y-2 text-xs text-slate-200 pt-1">
                  {footer.email && (
                    <a
                      href={`mailto:${footer.email}`}
                      className="flex items-center gap-2 font-semibold hover:text-[#60A5FA] transition-colors w-fit"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#60A5FA]" />
                      <span>{footer.email}</span>
                    </a>
                  )}
                  {footer.phone && (
                    <div className="flex items-center gap-2 text-slate-300">
                      <Phone className="h-3.5 w-3.5 text-[#3882F6]" />
                      <span>{footer.phone}</span>
                    </div>
                  )}
                  {footer.address && (
                    <div className="flex items-center gap-2 text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-[#3882F6]" />
                      <span>{footer.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-3 space-y-3">
                <h3 className="text-xs font-bold text-white">
                  {footer.productHeading}
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  {(footer.productLinks || []).map((item) =>
                    renderFooterItem(item, "prod")
                  )}
                </ul>
              </div>

              <div className="md:col-span-3 space-y-3">
                <h3 className="text-xs font-bold text-white">
                  {footer.resourcesHeading}
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  {(footer.resourcesLinks || []).map((item) =>
                    renderFooterItem(item, "res")
                  )}
                </ul>
              </div>
            </div>

            <div className="py-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
              <span>{footer.copyright}</span>
              <div className="flex items-center gap-5">
                {(footer.legalLinks || []).map((link, idx) =>
                  link.href?.startsWith("/") ? (
                    <Link
                      key={`leg-${link.label}-${idx}`}
                      href={link.href}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      key={`leg-${link.label}-${idx}`}
                      href={link.href || "#home"}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Oversized Display Brand Wordmark directly under the footer (Image 2) */}
          <div className="max-w-[1260px] mx-auto px-3 sm:px-6 pt-2 select-none pointer-events-none overflow-hidden">
            <div
              className="text-center font-bold tracking-[-0.04em] leading-[0.82] text-white translate-y-[14%]"
              style={{ fontSize: "clamp(3.6rem, 16vw, 14rem)" }}
            >
              {footer.wordmark || "Erudian360"}
            </div>
          </div>
        </footer>
      )}

      {/* ===================================================================== */}
      {/* INTERACTIVE REQUEST DEMO & CHAT WITH SALES MODALS                      */}
      {/* ===================================================================== */}
      <RequestDemoModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        defaultModule={demoModule}
        defaultPlan={demoPlan}
      />

      <ChatWithSalesModal
        open={salesModalOpen}
        onClose={() => setSalesModalOpen(false)}
        onSwitchToDemo={() => openDemo()}
      />
    </div>
  );
}
