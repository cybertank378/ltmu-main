import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type { CmsPageResponseDTO } from "@/modules/cms/domain/dto/CmsPageDTO";
import type { CmsPageRepositoryPort } from "@/modules/cms/domain/interfaces/CmsPageRepository";
import {
  type CmsLocaleCode,
  normalizeCmsLocale,
} from "@/modules/cms/domain/value-objects/CmsLocale";

export function buildDefaultLandingPage(
  locale: CmsLocaleCode,
): CmsPageResponseDTO {
  const isEn = locale === "en";
  return {
    id: `default-home-${locale}`,
    slug: "home",
    locale,
    title: isEn
      ? "LTMNU Tangerang City — Official Mosque Ecosystem Portal"
      : "LTMNU Kota Tangerang — Portal Resmi Ekosistem Masjid",
    seoTitle: isEn
      ? "LTMNU Tangerang City | Mosque Directory, Goods Grant & Digital Finance"
      : "LTMNU Kota Tangerang | Direktori Masjid, Bursa Hibah & Keuangan Digital",
    seoDescription: isEn
      ? "Official profile and digital ecosystem of Lembaga Takmir Masjid Nahdlatul Ulama Tangerang City covering 13 districts and 104 sub-districts."
      : "Profil resmi dan ekosistem digital Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang mencakup 13 kecamatan dan 104 kelurahan.",
    ogImageUrl: null,
    status: "PUBLISHED",
    publishedAt: "2026-12-14T00:00:00.000Z",
    version: 1,
    updatedAt: "2026-12-14T00:00:00.000Z",
    sections: [
      {
        id: "default-hero",
        sectionType: "HERO",
        sortOrder: 1,
        isVisible: true,
        contentJson: {
          eyebrow: isEn ? "LTMNU Tangerang City" : "LTMNU Kota Tangerang",
          heading: isEn
            ? "Empowering 13 Districts & 104 Sub-Districts of Mosques Digitally"
            : "Memakmurkan Masjid & Mushola di 13 Kecamatan & 104 Kelurahan",
          subtitle: isEn
            ? "Integrated Single Sign-On portal connecting public mosque directories, inter-mosque goods grants, and transparent multi-wallet financial management."
            : "Portal terintegrasi dengan Single Sign-On Takmir Digital untuk direktori masjid, bursa hibah barang antar-masjid, dan manajemen keuangan transparan.",
          ctaLabel: isEn
            ? "Sign In with Takmir SSO"
            : "Masuk SSO Takmir Digital",
          ctaPath: "/login",
        },
      },
      {
        id: "default-about",
        sectionType: "ABOUT",
        sortOrder: 2,
        isVisible: true,
        contentJson: {
          eyebrow: isEn ? "About Us" : "Tentang Kami",
          heading: isEn
            ? "Institutional Governance Rooted in Ahlussunnah wal Jamaah"
            : "Tata Kelola Kemakmuran Masjid Berbasis Idarah, Imarah & Riayah",
          body: isEn
            ? "LTMNU Tangerang City assists mosque boards (DKM/Takmir) in modernizing administration, asset stewardship, and community welfare programs."
            : "Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang mendampingi pengurus DKM dalam penguatan manajemen, pemeliharaan fisik, serta transparansi kas berbasis standar ISO/IEC 27001.",
          highlights: isEn
            ? [
                "13 Districts & 104 Sub-Districts Verified",
                "56 Facility Standards & 28 Assessment Indicators",
                "Zero-Modification SSO with Takmir Digital",
              ]
            : [
                "Cakupan 13 Kecamatan & 104 Kelurahan",
                "56 Standar Fasilitas & 28 Indikator Penilaian",
                "Integrasi SSO Penuh dengan Takmir Digital",
              ],
        },
      },
      {
        id: "default-services",
        sectionType: "SERVICES",
        sortOrder: 3,
        isVisible: true,
        contentJson: {
          eyebrow: isEn ? "Core Ecosystem" : "Layanan Ekosistem",
          heading: isEn
            ? "Digital Pillars for Modern Mosques"
            : "Pilar Layanan Digital Masjid Modern",
          items: isEn
            ? [
                {
                  title: "Public Mosque Directory",
                  description:
                    "Verified regional mapping with UTF-8 BOM Excel CSV export.",
                },
                {
                  title: "Hybrid Crowdfunding & Goods Grant",
                  description:
                    "Channel surplus prayer rugs and equipment from Mosque A to Mushola B atomically.",
                },
                {
                  title: "Premium Finance Subdomain",
                  description:
                    "Multi-wallet ledger, Friday transparency reports, QRIS, and 16:9 Smart TV display.",
                },
              ]
            : [
                {
                  title: "Direktori Publik Masjid",
                  description:
                    "Pemetaan resmi 13 kecamatan & 104 kelurahan dengan ekspor CSV UTF-8 BOM.",
                },
                {
                  title: "Hybrid Crowdfunding & Bursa Hibah",
                  description:
                    "Penyaluran donasi uang dan hibah kelebihan barang antar-masjid secara atomik.",
                },
                {
                  title: "Subdomain Keuangan Premium",
                  description:
                    "Multi-kas terpisah, laporan mading Jumat, QRIS Dinamis, ZISWAF, Kurban QR, & Display TV.",
                },
              ],
        },
      },
      {
        id: "default-portfolio",
        sectionType: "PORTFOLIO",
        sortOrder: 4,
        isVisible: true,
        contentJson: {
          eyebrow: isEn ? "Impact Highlights" : "Portofolio & Dampak",
          heading: isEn
            ? "Featured Mosque Digitalization Programs"
            : "Program Unggulan Digitalisasi Masjid",
          items: isEn
            ? [
                {
                  title: "Inter-Mosque Prayer Rug Grant",
                  metric: "15 → 10 Rolls Tracked Atomically",
                  summary:
                    "Verified handover proof stored as private ISO-compliant document.",
                },
                {
                  title: "Friday Transparency Board & TV Signage",
                  metric: "1920×1080 Real-Time",
                  summary:
                    "Automated prayer schedule, iqamah countdown, and live cash balances.",
                },
              ]
            : [
                {
                  title: "Bursa Hibah Sajadah Antar-Masjid",
                  metric: "Stok Terkendali Optimistic Lock",
                  summary:
                    "Berita acara serah terima tersimpan aman pada penyimpanan dokumen privat.",
                },
                {
                  title: "Transparansi Kas & Display TV Masjid",
                  metric: "Layar Smart TV 16:9 Real-Time",
                  summary:
                    "Jadwal sholat otomatis, hitung mundur iqamah, dan saldo 4 dompet kas.",
                },
              ],
        },
      },
      {
        id: "default-testimonials",
        sectionType: "TESTIMONIALS",
        sortOrder: 5,
        isVisible: true,
        contentJson: {
          eyebrow: isEn ? "Testimonials" : "Testimoni Pengurus",
          heading: isEn
            ? "Trusted by Mosque Boards Across Tangerang"
            : "Dipercaya Pengurus Masjid & Mushola se-Kota Tangerang",
          items: isEn
            ? [
                {
                  quote:
                    "Friday cash reporting and asset grants to neighboring musholas are now transparent and effortless.",
                  author: "H. Ahmad Fauzi",
                  role: "Chairman, Masjid Jami Al-Ikhlas",
                },
                {
                  quote:
                    "Single Sign-On connects our directory profile directly to our premium finance subdomain without logging in twice.",
                  author: "Ust. Rahmat Hidayat",
                  role: "Treasurer, Masjid Al-Huda Karawaci",
                },
              ]
            : [
                {
                  quote:
                    "Laporan kas Jumat dan penyaluran hibah karpet ke mushola sekitar kini jauh lebih tertib dan transparan.",
                  author: "H. Ahmad Fauzi",
                  role: "Ketua DKM Masjid Jami Al-Ikhlas",
                },
                {
                  quote:
                    "Dengan SSO LTMNU, satu kali login langsung membuka portal utama, Takmir Digital, dan subdomain keuangan masjid kami.",
                  author: "Ust. Rahmat Hidayat",
                  role: "Bendahara Masjid Al-Huda Karawaci",
                },
              ],
        },
      },
      {
        id: "default-faq",
        sectionType: "FAQ",
        sortOrder: 6,
        isVisible: true,
        contentJson: {
          eyebrow: "FAQ",
          heading: isEn
            ? "Frequently Asked Questions"
            : "Pertanyaan yang Sering Diajukan",
          items: isEn
            ? [
                {
                  question:
                    "Do we need a separate account from Takmir Digital?",
                  answer:
                    "No. Portal LTMNU shares a secure HttpOnly SSO session across .ltmnukotatangerang.com.",
                },
                {
                  question: "How do we activate a Premium mosque subdomain?",
                  answer:
                    "Mosque administrators can upgrade from their dashboard to activate [slug].ltmnukotatangerang.com.",
                },
              ]
            : [
                {
                  question:
                    "Apakah perlu membuat akun baru di luar Takmir Digital?",
                  answer:
                    "Tidak. Portal LTMNU terhubung SSO dengan cookie HttpOnly lintas subdomain .ltmnukotatangerang.com.",
                },
                {
                  question:
                    "Bagaimana cara mengaktifkan subdomain Keuangan Premium masjid?",
                  answer:
                    "Pengurus masjid dapat mengaktifkan paket Premium/Pro untuk mendapatkan [slug].ltmnukotatangerang.com secara otomatis.",
                },
              ],
        },
      },
      {
        id: "default-latest-news",
        sectionType: "LATEST_NEWS",
        sortOrder: 7,
        isVisible: true,
        contentJson: {
          eyebrow: isEn ? "Latest News" : "Berita & Publikasi",
          heading: isEn
            ? "Updates from LTMNU Tangerang City"
            : "Kabar Terbaru LTMNU Kota Tangerang",
          emptyText: isEn
            ? "Published articles will appear automatically here."
            : "Artikel resmi yang berstatus Terbit akan tampil otomatis di sini.",
        },
      },
      {
        id: "default-contact",
        sectionType: "CONTACT_LEAD",
        sortOrder: 8,
        isVisible: true,
        contentJson: {
          eyebrow: isEn ? "Contact & Partnership" : "Kontak & Kolaborasi",
          heading: isEn
            ? "Connect with LTMNU Tangerang City"
            : "Hubungi Sekretariat LTMNU Kota Tangerang",
          subtitle: isEn
            ? "Send inquiries regarding mosque verification, goods grant coordination, or Premium subdomain onboarding."
            : "Kirim pertanyaan terkait verifikasi direktori masjid, koordinasi hibah barang, atau pendampingan paket Premium.",
        },
      },
    ],
  };
}

export class GetCmsLandingPageUseCase extends BaseUseCase<
  {
    readonly slug: string;
    readonly locale: string;
    readonly includeDraft?: boolean;
  },
  CmsPageResponseDTO
> {
  private readonly repository: CmsPageRepositoryPort;

  public constructor(repository: CmsPageRepositoryPort) {
    super();
    this.repository = repository;
  }

  public async execute(input: {
    readonly slug: string;
    readonly locale: string;
    readonly includeDraft?: boolean;
  }): Promise<Result<CmsPageResponseDTO, ResultError>> {
    const locale = normalizeCmsLocale(input.locale);
    try {
      const found = await this.repository.findBySlugAndLocale(
        input.slug,
        locale,
        input.includeDraft ?? false,
      );
      if (found) {
        return Result.ok(found);
      }
    } catch {
      // Fall back to deterministic bilingual default content
    }

    return Result.ok(buildDefaultLandingPage(locale));
  }
}
