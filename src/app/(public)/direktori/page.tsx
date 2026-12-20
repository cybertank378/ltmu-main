import type { Metadata } from "next";
import { DirectorySection } from "@/sections/directory/pages/DirectorySection";

export const metadata: Metadata = {
  title: "Direktori Masjid & Mushola | LTMNU Kota Tangerang",
  description:
    "Pencarian direktori masjid dan mushola terverifikasi PC LTMNU di 13 kecamatan dan 104 kelurahan Kota Tangerang.",
};

export default function DirektoriPublikPage() {
  return <DirectorySection />;
}
