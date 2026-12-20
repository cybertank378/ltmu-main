"use client";

import { Bell, Building2, ExternalLink, Home, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import { logoutAction } from "@/modules/auth/presentation/actions/AuthActions";
import Avatar from "@/shared-ui/components/Avatar";
import { Button } from "@/shared-ui/components/Button";
import SearchField from "@/shared-ui/components/SearchField";

interface AdminTopbarProps {
  readonly userEmail: string;
  readonly userRole: UserRole;
}

interface PageHeaderMeta {
  readonly title: string;
  readonly subtitle: string;
}

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin LTMNU",
  ADMIN_LTMNU: "Admin LTMNU",
};

function deriveDisplayName(email: string, role: UserRole): string {
  if (role === "SUPER_ADMIN") {
    return "Super Admin LTMNU Kota Tangerang";
  }
  const localPart = email.split("@")[0]?.trim();
  if (!localPart) {
    return "Admin LTMNU";
  }
  return localPart
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function resolvePageHeader(pathname: string): PageHeaderMeta {
  if (pathname.startsWith("/dashboard/hero")) {
    return {
      title: "Hero Slider Serambi",
      subtitle: "Kelola sorotan utama, ilustrasi, dan tombol ajakan beranda",
    };
  }
  if (pathname.startsWith("/dashboard/contents")) {
    return {
      title: "Konten Frontend",
      subtitle: "Kelola halaman statis, section dinamis, dan riwayat sampah",
    };
  }
  if (pathname.startsWith("/dashboard/profil")) {
    return {
      title: "Profil Lembaga & Pengurus",
      subtitle:
        "Visi, misi, 8 tujuan strategis, SK kepengurusan, dan bagan struktur",
    };
  }
  if (pathname.startsWith("/dashboard/timeline")) {
    return {
      title: "Sejarah & Timeline Organisasi",
      subtitle: "Atur tahapan perkembangan LTMNU yang tampil di Serambi",
    };
  }
  if (pathname.startsWith("/dashboard/takmir-digital")) {
    return {
      title: "Section TakmirDigital",
      subtitle:
        "Edit informasi, ilustrasi sisi kiri, dan status publikasi di Serambi",
    };
  }
  if (pathname.startsWith("/dashboard/program")) {
    return {
      title: "Program Prioritas & Agenda",
      subtitle: "Capaian program strategis dan jadwal kegiatan 13 kecamatan",
    };
  }
  if (pathname.startsWith("/dashboard/crowdfunding")) {
    return {
      title: "Crowdfunding & Bursa Hibah",
      subtitle: "Verifikasi donasi masuk, klaim hibah barang, dan serah terima",
    };
  }
  if (pathname.startsWith("/dashboard/keuangan")) {
    return {
      title: "Kas & Keuangan Multi-Wallet",
      subtitle: "Buku besar transaksi, ringkasan saldo, dan laporan mingguan",
    };
  }
  if (pathname.startsWith("/dashboard/premium")) {
    return {
      title: "Ekosistem Premium Masjid",
      subtitle:
        "Inventaris aset hibah, booking fasilitas, kurban QR, dan ZISWAF",
    };
  }
  if (pathname.startsWith("/dashboard/publikasi")) {
    return {
      title: "Publikasi, Galeri & SEO",
      subtitle: "Kelola berita, khutbah Jumat, dokumentasi, dan metadata SEO",
    };
  }
  if (pathname.startsWith("/dashboard/kotak-masuk")) {
    return {
      title: "Kotak Masuk & Pesan",
      subtitle: "Tinjau pesan publik dan tindak lanjut pendaftaran takmir",
    };
  }
  if (pathname.startsWith("/dashboard/audit-log")) {
    return {
      title: "Audit Log Aktivitas",
      subtitle: "Rekam jejak perubahan data dan pemulihan snapshot",
    };
  }
  if (pathname.startsWith("/dashboard/settings")) {
    return {
      title: "Pengaturan Global Website",
      subtitle: "Identitas situs, kontak WhatsApp, media sosial, dan analitik",
    };
  }
  return {
    title: "Ringkasan CMS & Transparansi",
    subtitle: "Pemantauan konten publik, program prioritas, dan kas LTMNU",
  };
}

export function AdminTopbar({ userEmail, userRole }: AdminTopbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const headerMeta = resolvePageHeader(pathname);
  const displayName = deriveDisplayName(userEmail, userRole);
  const roleLabel = ROLE_LABELS[userRole];

  function handleNavigate(href: string) {
    setIsOpen(false);
    router.push(href);
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeKey);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/20 bg-[#16734f]/90 px-4 py-3 text-white shadow-[0_8px_24px_rgba(6,77,54,0.18)] backdrop-blur-xl backdrop-saturate-150 md:border-slate-200/90 md:bg-white md:px-6 md:text-slate-900 md:shadow-none md:backdrop-blur-none print:hidden">
      <div className="flex min-w-0 items-center justify-between gap-3 md:gap-4">
        {/* LEFT SECTION: PAGE TITLE */}
        <div className="min-w-0">
          <h1 className="truncate text-base font-extrabold tracking-tight text-white md:text-lg md:text-slate-900">
            {headerMeta.title}
          </h1>
          <p className="hidden truncate text-xs font-medium text-slate-500 md:block">
            {headerMeta.subtitle}
          </p>
        </div>

        {/* RIGHT SECTION: SEARCH, BELL, AVATAR */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="hidden w-56 lg:block xl:w-72">
            <SearchField
              variant="subtle"
              value={searchValue}
              onChange={setSearchValue}
              placeholder="Cari konten atau publikasi..."
              ariaLabel="Cari konten atau publikasi"
            />
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Kotak Masuk & Notifikasi"
            onClick={() => handleNavigate("/dashboard/kotak-masuk")}
            className="h-10 w-10 rounded-xl border-white/30 bg-white/10 p-0 text-white hover:bg-white/20 md:border-slate-200 md:bg-white md:text-slate-700 md:hover:bg-slate-50"
          >
            <Bell size={18} aria-hidden="true" />
          </Button>

          {/* AVATAR DROPDOWN */}
          <div className="relative z-50 shrink-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label="Menu Profil Pengguna"
              aria-expanded={isOpen}
              className="flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-emerald-500/80 bg-emerald-600 p-0 shadow-xs transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <Avatar
                name={displayName}
                size="md"
                className="h-full w-full border-0 bg-emerald-600 font-bold text-white"
              />
            </button>

            {isOpen ? (
              <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl">
                <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                    <Avatar
                      name={displayName}
                      size="md"
                      className="h-full w-full border-0 bg-emerald-600 text-white"
                    />
                    <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {displayName}
                    </p>
                    <p className="truncate text-[11px] font-medium text-slate-400">
                      {userEmail}
                    </p>
                    <p className="truncate text-[11px] font-semibold text-emerald-700">
                      {roleLabel}
                    </p>
                  </div>
                </div>

                <div className="space-y-0.5 p-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    fullWidth
                    leftIcon={Home}
                    onClick={() => handleNavigate("/dashboard")}
                    className="min-h-10 justify-start px-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    Dashboard
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    fullWidth
                    leftIcon={Building2}
                    onClick={() => handleNavigate("/dashboard/profil")}
                    className="min-h-10 justify-start px-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    Profil Lembaga
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    fullWidth
                    leftIcon={ExternalLink}
                    onClick={() => handleNavigate("/")}
                    className="min-h-10 justify-start px-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    Lihat Serambi Publik
                  </Button>
                </div>

                <div className="border-t border-slate-100 p-3">
                  <form action={logoutAction}>
                    <Button
                      type="submit"
                      size="md"
                      fullWidth
                      leftIcon={LogOut}
                      className="bg-red-500 text-white hover:bg-red-600"
                    >
                      Keluar
                    </Button>
                  </form>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
