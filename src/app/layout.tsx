import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Language Companion",
  description: "Your 24/7 AI language learning friend",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-gray-50 dark:bg-gray-950">{children}</body>
    </html>
  );
}
