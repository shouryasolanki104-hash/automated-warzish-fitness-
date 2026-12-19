import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });

export const metadata: Metadata = {
  title: "Warzish Fitness Club — Train Smart, Leave Stronger",
  description:
    "Warzish Fitness Club, Mahalaxmi Nagar, Indore. Strength, cardio, Zumba and coaching. Membership plans, member dashboard and gym management for owners.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable}`}>
      <body className="min-h-screen bg-black font-sans text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
