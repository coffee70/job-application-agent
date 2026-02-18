import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { Nav } from "@/components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Job Application Agent",
  description: "Automate job applications with AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <Nav />
        <main className="container mx-auto max-w-4xl px-6 py-8">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
