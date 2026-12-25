import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Condensed } from "next/font/google";
import { Footer } from "@/components/footer";
import { NavBar } from "@/components/nav-bar";
import { Providers } from "@/components/providers";
import "./globals.css";

const sofia = Sofia_Sans({ subsets: ["latin"], variable: "--font-sofia" });
const sofiaCondensed = Sofia_Sans_Condensed({ subsets: ["latin"], variable: "--font-sofia-condensed" });

export const metadata: Metadata = {
  title: { default: "CUI Clinic Booking", template: "%s | CUI Clinic Booking" },
  description: "Book an appointment at the campus clinic.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sofia.variable} ${sofiaCondensed.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <NavBar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
