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
  title: "Cosmosphyr: software studio for AI, web, mobile and cloud",
  description:
    "Cosmosphyr takes scattered ideas and builds them into AI systems, web and mobile products, and the cloud they run on.",
};

export const viewport: Viewport = { themeColor: "#02040b" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={mona.variable}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
