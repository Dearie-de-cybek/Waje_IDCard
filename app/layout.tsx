import type { Metadata, Viewport } from "next";
import { Archivo, Caveat, Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { profile, fullName } from "@/lib/profile";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const display = Archivo({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono" });
const serif = Fraunces({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-serif" });
const script = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-script" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: `${fullName} · ${profile.company}`,
  description: `${profile.title} at ${profile.company}. Save my contact in one tap.`,
};

export const viewport: Viewport = { themeColor: "#123d29", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable} ${script.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
