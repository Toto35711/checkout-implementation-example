import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { SiteShell } from "./components/site-shell";

export const metadata: Metadata = {
  title: "NICEPAY Shop | Demo Store",
  description: "NICEPAY hosted checkout integration demo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteShell>{children}</SiteShell>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
