import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { APP_NAME } from "./_lib/constants";
import { getThemeScope } from "./_lib/problems";
import { themeBootScript } from "./_lib/themes";
import "./globals.css";
import { NavigationOverlay } from "./NavigationOverlay";
import { SpeedInsights } from "./SpeedInsights";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "React interview coding practice, by Clutch Up.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript(getThemeScope()) }} />
      </head>
      <body>
        <div id="app-root">{children}</div>
        <NavigationOverlay />
        <SpeedInsights />
      </body>
    </html>
  );
}
