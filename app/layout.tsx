import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "../components/sidebar";

export const metadata: Metadata = {
  title: "TORIA | Customer Management",
  description: "TORIA CRM — Single source of truth",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8F5EF] text-[#3C3028] antialiased">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Sidebar />

          <main className="w-full min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
