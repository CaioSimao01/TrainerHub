import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { temaInicialScript } from "@/components/ThemeToggle";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow" });
const cond = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800"], style: ["italic"], variable: "--font-cond" });

export const metadata: Metadata = {
  title: { default: "TrainerHub", template: "%s · TrainerHub" },
  description: "Gestão de alunos, fichas de treino, avaliações e mensalidades para personal trainers.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icons/icon-192.png" },
  appleWebApp: { capable: true, title: "TrainerHub", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#13A89E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${barlow.variable} ${cond.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: temaInicialScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
