import type { Config } from "tailwindcss";

/**
 * Sistema de design Côra — café artesanal premium.
 * Canvas creme quente · caramelo (ação) · espresso (bandas) · ouro (cerimônia/fidelidade).
 * Display serif (Cormorant) + corpo Manrope. Estrutura inspirada no DESIGN.md (Starbucks):
 * ritmo de blocos, pílulas, sombras whisper-soft, FAB.
 */
const config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.5rem", screens: { "2xl": "1280px" } },
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        // tokens diretos da marca Côra
        bg: { DEFAULT: "var(--bg)", 2: "var(--bg-2)" },
        surface: { DEFAULT: "var(--surface)", 2: "var(--surface-2)" },
        ink: { DEFAULT: "var(--ink)", 2: "var(--ink-2)", 3: "var(--ink-3)" },
        espresso: { DEFAULT: "var(--espresso)", 2: "var(--espresso-2)" },
        forest: { DEFAULT: "var(--forest)", 2: "var(--forest-2)" },
        caramel: { DEFAULT: "var(--caramel)", d: "var(--caramel-d)", l: "var(--caramel-l)" },
        gold: { DEFAULT: "var(--gold)", d: "var(--gold-d)" },
        "on-dark": { DEFAULT: "var(--on-dark)", 2: "var(--on-dark-2)" },
        // aliases shadcn (mapeados p/ a paleta Côra)
        border: "var(--border)",
        input: "var(--border)",
        ring: "var(--caramel)",
        background: "var(--bg)",
        foreground: "var(--ink)",
        primary: { DEFAULT: "var(--caramel)", foreground: "#ffffff" },
        secondary: { DEFAULT: "var(--surface-2)", foreground: "var(--ink)" },
        destructive: { DEFAULT: "#c0392b", foreground: "#ffffff" },
        success: { DEFAULT: "#2f7d54", foreground: "#ffffff" },
        muted: { DEFAULT: "var(--surface-2)", foreground: "var(--ink-2)" },
        accent: { DEFAULT: "var(--surface-2)", foreground: "var(--ink)" },
        popover: { DEFAULT: "var(--surface)", foreground: "var(--ink)" },
        card: { DEFAULT: "var(--surface)", foreground: "var(--ink)" },
      },
      borderRadius: {
        pill: "999px",
        xl: "20px",
        lg: "16px",
        md: "12px",
        sm: "8px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(33,25,19,.05), 0 8px 24px rgba(33,25,19,.07)",
        lift: "0 2px 4px rgba(33,25,19,.06), 0 18px 40px rgba(33,25,19,.12)",
        fab: "0 0 8px rgba(33,25,19,.20), 0 12px 22px rgba(33,25,19,.22)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        steam: { "0%,100%": { transform: "translateY(0) scaleX(1)", opacity: ".5" }, "50%": { transform: "translateY(-8px) scaleX(1.1)", opacity: "0" } },
      },
      animation: {
        "fade-up": "fade-up .6s cubic-bezier(.22,.61,.36,1) both",
        "fade-in": "fade-in .5s ease both",
        shimmer: "shimmer 1.8s infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
