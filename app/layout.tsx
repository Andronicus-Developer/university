import type { Metadata } from "next";
import { Poppins, Geist } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { getCachedLandingPageContent } from "@/lib/landing/landing-content-service";
import { buildPublicSiteMetadata } from "@/lib/seo/seo-config";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const content = await getCachedLandingPageContent();
  return buildPublicSiteMetadata(content);
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", poppins.variable, "font-sans", geist.variable)}
    >
      <body
        suppressHydrationWarning
        className="min-h-full font-sans bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B0F19] dark:text-slate-100 transition-colors"
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
