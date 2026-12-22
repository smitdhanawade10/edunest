import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { PortalProvider } from "@/components/providers/portal-provider";
import "animate.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "EduNest — Mini Tutoring Portal",
  description:
    "Connect with verified, admin-approved tutors and book 1-on-1 class slots with zero double bookings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
