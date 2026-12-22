import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/providers/session-provider";

const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const display = Gabarito({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Mailuto - Email Automation Made Simple",
  description: "Write a reminder once. Mailuto fills in each name and date and sends it on the day.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="font-sans">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
