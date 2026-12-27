import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/core/seo/metadata";
import { getCachedPostBySlug } from "@/libs/publicCachedQueries";

export const alt = "Publikasi LTMNU Kota Tangerang";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function truncateText(text: string, maxLength: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxLength - 1).trim()}…`;
}

interface OpenGraphImageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export default async function OpenGraphImage({ params }: OpenGraphImageProps) {
  const { slug } = await params;

  let title = "Portal Publikasi Resmi";
  let excerpt =
    "Berita, Khutbah Jumat, dan dokumentasi kemakmuran masjid di Kota Tangerang.";
  let badge = "Publikasi LTMNU";

  try {
    const post = await getCachedPostBySlug(slug);
    if (post) {
      title = truncateText(post.metaTitle || post.title, 96);
      const rawExcerpt = post.metaDescription || post.excerpt || "";
      if (rawExcerpt.trim().length > 0) {
        excerpt = truncateText(rawExcerpt, 160);
      }
      badge = post.type === "KHUTBAH" ? "Khutbah Jumat" : "Berita & Artikel";
    }
  } catch {
    // Gunakan fallback branding standar jika database tidak dapat diakses
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        background:
          "linear-gradient(135deg, #0a472c 0%, #0f5c3a 55%, #157a4e 100%)",
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 22px",
            borderRadius: "9999px",
            backgroundColor: "rgba(255, 255, 255, 0.14)",
            border: "1px solid rgba(243, 216, 122, 0.55)",
            color: "#f8e7a8",
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {badge}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: "22px",
            fontWeight: 700,
            color: "#f3d87a",
          }}
        >
          {SITE_NAME}
        </div>
      </div>

      {/* Main Headline & Excerpt */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "24px",
          maxWidth: "1020px",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "96px",
            height: "6px",
            borderRadius: "9999px",
            backgroundColor: "#c9a227",
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: "52px",
            fontWeight: 800,
            lineHeight: 1.18,
            letterSpacing: "-0.02em",
            color: "#ffffff",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: "26px",
            fontWeight: 400,
            lineHeight: 1.4,
            color: "rgba(236, 253, 245, 0.9)",
          }}
        >
          {excerpt}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(255, 255, 255, 0.2)",
          paddingTop: "24px",
          fontSize: "20px",
          color: "rgba(236, 253, 245, 0.85)",
        }}
      >
        <div style={{ display: "flex", fontWeight: 600 }}>
          Lembaga Takmir Masjid Nahdlatul Ulama
        </div>
        <div style={{ display: "flex", color: "#f3d87a", fontWeight: 600 }}>
          ltmnukotatangerang.com
        </div>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
