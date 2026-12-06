import React from "react";

interface ErudianLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  brandPrimary?: string;
  brandAccent?: string;
  className?: string;
}

const SIZE_CONFIG = {
  sm: {
    icon: "h-7 w-7",
    text: "text-base",
    badge: "text-[11px]",
  },
  md: {
    icon: "h-8 w-8",
    text: "text-[19px]",
    badge: "text-[12px]",
  },
  lg: {
    icon: "h-10 w-10",
    text: "text-[26px]",
    badge: "text-[15px]",
  },
} as const;

/**
 * Shared Erudian360 brand mark & wordmark used identically on the landing page
 * navbar, dark footer, and `/login` portal card.
 */
export function ErudianLogo({
  variant = "light",
  size = "md",
  brandPrimary = "Erudian",
  brandAccent = "360",
  className = "",
}: ErudianLogoProps) {
  const cfg = SIZE_CONFIG[size];
  const isDark = variant === "dark";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${cfg.icon} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={isDark ? "erudianCapTopDark" : "erudianCapTopLight"}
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
            id={isDark ? "erudianCapBaseDark" : "erudianCapBaseLight"}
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

        {/* Mortarboard top */}
        <path
          d="M18.9 7.55C19.6 7.2 20.4 7.2 21.1 7.55L35.8 14.9C36.7 15.35 36.7 16.25 35.8 16.7L21.1 24.05C20.4 24.4 19.6 24.4 18.9 24.05L4.2 16.7C3.3 16.25 3.3 15.35 4.2 14.9L18.9 7.55Z"
          fill={`url(#${isDark ? "erudianCapTopDark" : "erudianCapTopLight"})`}
        />

        {/* Cap crown */}
        <path
          d="M10.5 21.6L20 26.35L29.5 21.6V28.6C29.5 31.6 25.25 34 20 34C14.75 34 10.5 31.6 10.5 28.6V21.6Z"
          fill={`url(#${isDark ? "erudianCapBaseDark" : "erudianCapBaseLight"})`}
        />

        {/* Tassel cord & drop */}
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
        className={`${cfg.text} font-extrabold tracking-tight leading-none ${
          isDark
            ? "text-white"
            : "text-[#0F172A] dark:text-white"
        }`}
      >
        {brandPrimary}
        <span
          className={
            isDark
              ? "text-[#93C5FD]"
              : "text-[#3882F6] dark:text-[#60A5FA]"
          }
        >
          {brandAccent}
        </span>
      </span>
    </span>
  );
}
