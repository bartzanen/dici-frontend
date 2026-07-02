import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const SITE_NAME = "Dici";
const TITLE = "Dici — Il tuo tutor d'italiano";
const DESCRIPTION =
  "Impara l'italiano chiacchierando con Dici: conversazione con correzioni in tempo reale, sfide quotidiane e flashcard create dai tuoi errori. Tutto in locale, tutto privato.";

export const metadata: Metadata = {
  metadataBase: new URL("https://dici-frontend.vercel.app/"),
  title: {
    default: TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "italiano",
    "Italian tutor",
    "language learning",
    "flashcards",
    "AI tutor",
    "local LLM",
  ],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: SITE_NAME,
    type: "website",
    locale: "it_IT",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport = {
  themeColor: "#0d0d0f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
