import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Great_Vibes } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
const cormorant = Cormorant_Garamond({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const dmSans = DM_Sans({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"] });
const greatVibes = Great_Vibes({ variable: "--font-script", subsets: ["latin"], weight: "400" });
export const metadata: Metadata = { title: "Ana Carolina & Thiago", description: "Casamento de Ana Carolina e Thiago — 08 de agosto de 2027" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body className={`${cormorant.variable} ${dmSans.variable} ${greatVibes.variable}`}><SiteHeader /><main>{children}</main><SiteFooter /></body></html>; }
