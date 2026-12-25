import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/styles/globals.css";

const neoGrotesque = Inter({
  subsets: ["latin"],
  variable: "--font-neo-grotesque",
  display: "swap",
});

const SITE_URL = "https://www.ltmnukotatangerang.com";
const DEFAULT_OG_IMAGE = "/images/hero-masjid-illustration.jpg";
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID?.trim();
const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Portal LTMNU Kota Tangerang",
    template: "%s | LTMNU Kota Tangerang",
  },
  description:
    "Portal resmi Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang — Direktori Masjid, Program Kemakmuran, Crowdfunding, Transparansi Kas, dan Publikasi.",
  keywords: [
    "LTMNU Kota Tangerang",
    "Lembaga Takmir Masjid Nahdlatul Ulama",
    "Direktori Masjid Kota Tangerang",
    "Takmir Digital",
    "Crowdfunding Masjid",
    "Transparansi Keuangan Masjid",
    "Khutbah Jumat",
  ],
  authors: [{ name: "LTMNU Kota Tangerang", url: SITE_URL }],
  creator: "LTMNU Kota Tangerang",
  publisher: "LTMNU Kota Tangerang",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "LTMNU Kota Tangerang",
    title: "Portal LTMNU Kota Tangerang",
    description:
      "Portal resmi Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang — Direktori Masjid, Berita, Crowdfunding, dan Ekosistem Digital Masjid.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Portal LTMNU Kota Tangerang",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Portal LTMNU Kota Tangerang",
    description:
      "Portal resmi LTMNU Kota Tangerang — Direktori Masjid, Program Kemakmuran, Crowdfunding, dan Publikasi.",
    images: [DEFAULT_OG_IMAGE],
  },
  ...(GSC_VERIFICATION ? { verification: { google: GSC_VERIFICATION } } : {}),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon0.svg", type: "image/svg+xml" },
      { url: "/icon1.png", type: "image/png" },
      { url: "/icon.png", type: "image/png", sizes: "64x64" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const shouldLoadGa =
    process.env.NODE_ENV === "production" && Boolean(GA_MEASUREMENT_ID);

  return (
    <html
      lang="id"
      className={`${neoGrotesque.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
        {shouldLoadGa && GA_MEASUREMENT_ID ? (
          <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
        ) : null}
      </body>
    </html>
  );
}
