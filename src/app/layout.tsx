import type { Metadata, Viewport } from "next";
import ChatWidgetMount from "@/components/ChatWidgetMount";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SpeedInsights } from "@vercel/speed-insights/next";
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
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: APP.url,
    title: "Côra · Gestão Inteligente para Cafeterias",
    description: APP.description,
    siteName: APP.name,
  },
  twitter: { card: "summary_large_image", title: "Côra" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4eee2" },
    { media: "(prefers-color-scheme: dark)", color: "#1a120c" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${display.variable} ${body.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
        <SpeedInsights />
      <ChatWidgetMount appName="Coffee" accent="#b45309" /></body>
    </html>
  );
}
