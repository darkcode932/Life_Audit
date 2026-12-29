import type { Metadata } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/lib/theme/useTheme";
import { LocaleProvider } from "@/lib/i18n/useLocale";
import { AuditProvider } from "@/lib/state/useAuditStore";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Life_Audit — Bilan annuel & Vision Board",
  description:
    "Un rituel éditorial de fin d'année pour faire le bilan honnête de ta vie, définir tes priorités et bâtir ton Vision Board interactif — 100 % privé sur ton appareil.",
};

const THEME_INIT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('life_audit:v1:prefs')||'{}');var t=p.theme||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);if(p.locale==='fr'||p.locale==='en'){document.documentElement.lang=p.locale;}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      data-theme="light"
      suppressHydrationWarning
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <head>
        <script>{THEME_INIT_SCRIPT}</script>
      </head>
      <body className="min-h-dvh flex flex-col">
        <MotionConfig reducedMotion="user">
          <ThemeProvider>
            <LocaleProvider>
              <AuditProvider>{children}</AuditProvider>
            </LocaleProvider>
          </ThemeProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
