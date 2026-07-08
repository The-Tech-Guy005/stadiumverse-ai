import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StadiumVerse AI | The World's First AI Chief Operating Officer",
  description: "An intelligent platform that coordinates fans, security teams, volunteers, medical staff and organizers through one AI-powered operating system.",
  keywords: ["Stadium Management", "AI COO", "Crowd Intelligence", "Digital Twin", "Event Security", "Stadium Tech"],
  authors: [{ name: "StadiumVerse AI Team" }],
  openGraph: {
    title: "StadiumVerse AI | The World's First AI Chief Operating Officer",
    description: "An intelligent platform that coordinates fans, security teams, volunteers, medical staff and organizers through one AI-powered operating system.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#030014] text-slate-100">
        {children}
      </body>
    </html>
  );
}
