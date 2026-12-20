"use client";

import { Download, Network, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  buildOrgChartMermaid,
  type OrgChartMemberInput,
} from "@/sections/organization/utils/buildOrgChartMermaid";
import { Button } from "@/shared-ui/components/Button";

export interface OrgStructureMermaidCardProps {
  readonly organizationName: string;
  readonly boardMembers: readonly OrgChartMemberInput[];
  readonly subtitle?: string;
}

function sanitizeSvgElement(svgElement: Element): void {
  const scripts = svgElement.querySelectorAll("script");
  for (const node of scripts) {
    node.remove();
  }

  const allNodes = [
    svgElement,
    ...Array.from(svgElement.querySelectorAll("*")),
  ];
  for (const node of allNodes) {
    for (const attr of Array.from(node.attributes)) {
      if (attr.name.toLowerCase().startsWith("on")) {
        node.removeAttribute(attr.name);
      }
    }
  }
}

export function OrgStructureMermaidCard({
  organizationName,
  boardMembers,
  subtitle = "Bagan visual hierarki pengurus berdasarkan data struktur kepengurusan yang aktif.",
}: OrgStructureMermaidCardProps) {
  const reactId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [renderedSvgText, setRenderedSvgText] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(true);

  const { definition, isPlaceholder } = useMemo(
    () => buildOrgChartMermaid(organizationName, boardMembers),
    [organizationName, boardMembers],
  );

  useEffect(() => {
    let isCancelled = false;

    async function renderDiagram() {
      setIsRendering(true);
      setRenderError(null);

      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: {
            fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
            lineColor: "#047857",
            primaryColor: "#ecfdf5",
            primaryBorderColor: "#059669",
          },
          flowchart: {
            htmlLabels: true,
            curve: "basis",
            nodeSpacing: 36,
            rankSpacing: 52,
          },
        });

        const safeRenderId = `org-chart-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${Date.now()}`;
        const { svg } = await mermaid.render(safeRenderId, definition);

        if (isCancelled || !containerRef.current) {
          return;
        }

        const parser = new DOMParser();
        const doc = parser.parseFromString(svg, "image/svg+xml");
        const svgElement = doc.querySelector("svg");
        if (!svgElement) {
          setRenderError("Bagan struktur organisasi gagal dimuat.");
          return;
        }

        sanitizeSvgElement(svgElement);
        svgElement.style.maxWidth = "100%";
        svgElement.style.height = "auto";

        const imported = document.importNode(svgElement, true);
        containerRef.current.replaceChildren(imported);
        setRenderedSvgText(svg);
      } catch {
        if (!isCancelled) {
          setRenderError(
            "Terjadi kendala saat menampilkan bagan struktur organisasi.",
          );
        }
      } finally {
        if (!isCancelled) {
          setIsRendering(false);
        }
      }
    }

    void renderDiagram();

    return () => {
      isCancelled = true;
    };
  }, [definition, reactId]);

  function handleDownloadSvg() {
    if (!renderedSvgText) {
      return;
    }
    const blob = new Blob([renderedSvgText], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "struktur-organisasi-ltmnu.svg";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
            <Network size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-slate-950">
              Bagan Struktur Posisi Organisasi
            </h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            leftIcon={ZoomOut}
            onClick={() =>
              setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))
            }
            aria-label="Perkecil bagan"
          >
            Perkecil
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            leftIcon={RotateCcw}
            onClick={() => setZoom(1)}
            aria-label="Reset ukuran bagan"
          >
            {Math.round(zoom * 100)}%
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            leftIcon={ZoomIn}
            onClick={() =>
              setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))
            }
            aria-label="Perbesar bagan"
          >
            Perbesar
          </Button>
          {renderedSvgText ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={Download}
              onClick={handleDownloadSvg}
            >
              Unduh Bagan
            </Button>
          ) : null}
        </div>
      </div>

      {isPlaceholder ? (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
          Menampilkan contoh bagan bawaan karena belum ada pengurus aktif.
          Tambahkan pengurus pada panel Struktur Kepengurusan agar bagan
          otomatis mengikuti susunan pengurus resmi.
        </div>
      ) : null}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-100 bg-[#fafcf9] p-6">
        {isRendering ? (
          <div className="flex h-56 items-center justify-center text-xs font-medium text-slate-500">
            Menyusun bagan struktur organisasi...
          </div>
        ) : null}

        {renderError ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {renderError}
          </div>
        ) : null}

        <div
          className="flex min-h-[220px] items-center justify-center transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "top center",
          }}
        >
          <div ref={containerRef} className="flex justify-center" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-xs bg-[#064e3b]"
            aria-hidden="true"
          />
          Lembaga
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-xs border border-[#d97706] bg-[#fef3c7]"
            aria-hidden="true"
          />
          Ketua
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-xs border border-[#059669] bg-[#ecfdf5]"
            aria-hidden="true"
          />
          Pengurus Inti
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-xs bg-[#047857]"
            aria-hidden="true"
          />
          Bidang / Divisi
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-xs border border-slate-300 bg-white"
            aria-hidden="true"
          />
          Anggota Bidang
        </span>
      </div>
    </section>
  );
}
