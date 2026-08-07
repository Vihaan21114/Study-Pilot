import type { Metadata, Viewport } from "next";
import { DM_Sans, Orbitron, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Shell from "@/components/shell";
import CapacitorInit from "@/components/CapacitorInit";

const heading = Space_Grotesk({ 
  subsets: ["latin"], 
  variable: "--font-heading",
  display: "swap",
  preload: true
});

const body = DM_Sans({ 
  subsets: ["latin"], 
  variable: "--font-body",
  display: "swap",
  preload: true
});

const orbitron = Orbitron({ 
  subsets: ["latin"], 
  variable: "--font-orbitron",
  display: "swap",
  preload: true
});

export const metadata: Metadata = {
  title: "StudyPilot",
  description: "Futuristic AI Study Companion",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "StudyPilot",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#080810",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${heading.variable} ${body.variable} ${orbitron.variable} font-sans safe-area-body`}>
        <CapacitorInit />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
