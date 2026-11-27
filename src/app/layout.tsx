import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Fraunces, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { themeVars } from "@/lib/themes";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CustomCursor from "@/components/ui/CustomCursor";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Izza Iftikhar · Python Developer",
  description:
    "Computer science student building Flask apps, REST APIs and web projects.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { theme } = await getSettings();

  return (
    <html
      lang="en"
      data-theme={theme}
      style={themeVars(theme)}
      className={`${inter.variable} ${fraunces.variable} ${geistMono.variable} antialiased`}
    >
      <body className="flex min-h-screen flex-col">
        <Suspense fallback={null}>
          <CustomCursor />
          <Navbar />
        </Suspense>

        {children}

        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}