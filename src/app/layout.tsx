import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { BookshopProvider } from "@/context/BookshopContext";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FULAFIA Bookshop — Inventory & Forecasting",
  description:
    "Campus bookshop inventory management, point of sale, demand forecasting, and predictive restocking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F8FAFC] font-sans text-[#0F172A]">
        <BookshopProvider>
          <AppShell>{children}</AppShell>
        </BookshopProvider>
      </body>
    </html>
  );
}
