import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

/* One family, two extremes: wide like the cosmos, compact like the sphere. */
const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cosmosphyr: AI, automation, web and app development",
  description:
    "Cosmosphyr is a software studio. We build AI and automation, dashboards, custom software, websites and apps for businesses.",
};

export const viewport: Viewport = { themeColor: "#02040b" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={mona.variable}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
