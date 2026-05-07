import type { Metadata } from "next";
import { DM_Sans, Orbitron, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Shell from "@/components/shell";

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
  description: "Futuristic AI Study Companion"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${heading.variable} ${body.variable} ${orbitron.variable} font-sans`}>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
