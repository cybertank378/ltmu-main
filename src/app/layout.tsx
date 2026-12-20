import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Portal LTMNU Kota Tangerang",
  description:
    "Portal resmi Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang — Direktori Masjid, Berita, Crowdfunding, dan Ekosistem Digital Masjid.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
