import type { Metadata } from "next";
import { DM_Sans, Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "SolarCast — AI-Powered Solar Optimization",
    template: "%s | SolarCast",
  },
  description:
    "Stop guessing, start scheduling. AI-powered solar production forecasts with actionable scheduling recommendations for battery owners and TOU rate planners.",
  keywords: [
    "solar forecast",
    "solar production",
    "battery scheduling",
    "time-of-use optimization",
    "TOU rate planner",
    "solar energy",
    "photovoltaic",
    "home battery",
    "solar savings",
    "renewable energy",
  ],
  openGraph: {
    title: "SolarCast — AI-Powered Solar Optimization",
    description:
      "Stop guessing, start scheduling. AI-powered solar forecasts with actionable recommendations for battery owners and TOU rate planners.",
    type: "website",
    siteName: "SolarCast",
  },
  twitter: {
    card: "summary_large_image",
    title: "SolarCast — AI-Powered Solar Optimization",
    description:
      "Stop guessing, start scheduling. AI-powered solar forecasts with actionable recommendations for battery owners and TOU rate planners.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${inter.variable} font-sans antialiased`}
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
