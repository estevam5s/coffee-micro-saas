import type { Metadata, Viewport } from "next";
import ChatWidgetMount from "@/components/ChatWidgetMount";
import { CookieConsent } from "@/components/cookie-consent";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { createClient as createSb } from "@supabase/supabase-js";
import { APP } from "@/lib/constants";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});
const body = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(APP.url),
  title: {
    default: "Côra · Gestão Inteligente para Cafeterias",
    template: "%s · Côra",
  },
  description: APP.description,
  keywords: ["cafeteria", "coffee shop", "PDV", "POS café", "gestão de cafeteria", "franquia café", "SaaS café"],
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: APP.url,
    title: "Côra · Gestão Inteligente para Cafeterias",
    description: APP.description,
    siteName: APP.name,
    images: [{ url: `${APP.url}/icon.png`, width: 1200, height: 630, alt: "Côra" }],
  },
  twitter: { card: "summary_large_image", title: "Côra · Gestão Inteligente para Cafeterias", description: APP.description, images: [`${APP.url}/icon.png`] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4eee2" },
    { media: "(prefers-color-scheme: dark)", color: "#1a120c" },
  ],
};

async function brandCss(): Promise<string> {
  try {
    const key = process.env.SUPABASE_SERVICE_ROLE || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !key) return "";
    const sb = createSb(process.env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false } });
    const { data } = await sb.from("brand_settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return "";
    const v: string[] = [];
    const map: Record<string, string> = { logo_site_px: "--logo-site", logo_login_px: "--logo-login", logo_dashboard_px: "--logo-dashboard", logo_admin_px: "--logo-admin", favicon_px: "--favicon-size" };
    for (const [col, cssvar] of Object.entries(map)) if ((data as any)[col]) v.push(`${cssvar}:${(data as any)[col]}px`);
    return v.length ? `:root{${v.join(";")}}` : "";
  } catch { return ""; }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const css = await brandCss();
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      {css && <head><style dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body className={`${display.variable} ${body.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
        <SpeedInsights />
      <ChatWidgetMount appName="Côra" accent="#b45309" /><CookieConsent /></body>
    </html>
  );
}
