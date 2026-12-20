"use client";

import { Building2, Download, MapPin, Search } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

interface DirectorySummary {
  readonly totalDistricts: number;
  readonly totalVillages: number;
  readonly totalMasjids: number;
  readonly totalMusholas: number;
}

interface DirectoryItem {
  readonly id: string;
  readonly name: string;
  readonly type: "MASJID" | "MUSHOLA";
  readonly tipologi: string | null;
  readonly address: string;
  readonly districtName: string;
  readonly villageName: string;
  readonly capacity: number | null;
  readonly isPremium: boolean;
}

interface DirectoryApiResponse {
  readonly success?: boolean;
  readonly data?: readonly DirectoryItem[];
  readonly meta?: {
    readonly pagination?: {
      readonly totalPages?: number;
      readonly totalItems?: number;
    };
  };
}

const TYPE_OPTIONS = [
  { value: "", label: "Semua Jenis" },
  { value: "MASJID", label: "Masjid" },
  { value: "MUSHOLA", label: "Mushola" },
] as const;

const DISTRICT_OPTIONS = [
  { value: "", label: "Semua 13 Kecamatan" },
  { value: "367101", label: "Batuceper" },
  { value: "367102", label: "Benda" },
  { value: "367103", label: "Cibodas" },
  { value: "367104", label: "Ciledug" },
  { value: "367105", label: "Cipondoh" },
  { value: "367106", label: "Jatiuwung" },
  { value: "367107", label: "Karang Tengah" },
  { value: "367108", label: "Karawaci" },
  { value: "367109", label: "Larangan" },
  { value: "367110", label: "Neglasari" },
  { value: "367111", label: "Periuk" },
  { value: "367112", label: "Pinang" },
  { value: "367113", label: "Tangerang" },
] as const;

export function PublicDirectoryExplorer() {
  const [summary, setSummary] = useState<DirectorySummary | null>(null);
  const [items, setItems] = useState<readonly DirectoryItem[]>([]);
  const [search, setSearch] = useState("");
  const [districtCode, setDistrictCode] = useState("");
  const [villageCode, setVillageCode] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        const res = await fetch("/api/public/dashboard");
        const body = (await res.json()) as {
          success?: boolean;
          data?: DirectorySummary;
        };
        if (active && res.ok && body.success && body.data) {
          setSummary(body.data);
        }
      } catch {
        // Ignore transient summary error
      }
    }
    void loadSummary();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadDirectory() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "12",
        });
        if (search.trim()) {
          params.set("search", search.trim());
        }
        if (districtCode) {
          params.set("districtCode", districtCode);
        }
        if (villageCode.trim()) {
          params.set("villageCode", villageCode.trim());
        }
        if (typeFilter) {
          params.set("type", typeFilter);
        }

        const res = await fetch(`/api/public/directory?${params.toString()}`);
        const body = (await res.json()) as DirectoryApiResponse;
        if (active && res.ok && body.success) {
          setItems(Array.isArray(body.data) ? body.data : []);
          setTotalPages(Math.max(1, body.meta?.pagination?.totalPages ?? 1));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadDirectory();
    return () => {
      active = false;
    };
  }, [page, search, districtCode, villageCode, typeFilter]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
  }

  function handleExportCsv() {
    const params = new URLSearchParams();
    if (search.trim()) {
      params.set("search", search.trim());
    }
    if (districtCode) {
      params.set("districtCode", districtCode);
    }
    if (villageCode.trim()) {
      params.set("villageCode", villageCode.trim());
    }
    if (typeFilter) {
      params.set("type", typeFilter);
    }
    const qs = params.toString();
    window.open(
      `/api/public/export${qs ? `?${qs}` : ""}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI Summary */}
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-medium text-slate-500">
            Kecamatan Terpetakan
          </dt>
          <dd className="mt-1 font-mono text-2xl font-bold text-ltmnu-950">
            {summary?.totalDistricts ?? 13}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-medium text-slate-500">
            Kelurahan Terpetakan
          </dt>
          <dd className="mt-1 font-mono text-2xl font-bold text-ltmnu-950">
            {summary?.totalVillages ?? 104}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-medium text-slate-500">
            Masjid Terdaftar
          </dt>
          <dd className="mt-1 font-mono text-2xl font-bold text-ltmnu-950">
            {summary?.totalMasjids ?? 0}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-medium text-slate-500">
            Mushola Terdaftar
          </dt>
          <dd className="mt-1 font-mono text-2xl font-bold text-ltmnu-950">
            {summary?.totalMusholas ?? 0}
          </dd>
        </div>
      </dl>

      {/* Filter & Export Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="grid grid-cols-1 items-end gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-12"
      >
        <div className="sm:col-span-4">
          <TextField
            id="dir-search"
            name="search"
            label="Cari Nama Masjid / Alamat"
            placeholder="Ketik nama masjid, mushola, atau wilayah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={Search}
          />
        </div>
        <div className="sm:col-span-3">
          <SelectField
            id="dir-district"
            name="districtCode"
            label="Kecamatan"
            value={districtCode}
            onChange={(e) => {
              setDistrictCode(e.target.value);
              setPage(1);
            }}
            options={DISTRICT_OPTIONS}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            id="dir-village"
            name="villageCode"
            label="Kode Kelurahan"
            placeholder="Opsional"
            value={villageCode}
            onChange={(e) => {
              setVillageCode(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="sm:col-span-3">
          <SelectField
            id="dir-type"
            name="type"
            label="Jenis"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            options={TYPE_OPTIONS}
          />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 sm:col-span-12">
          <Button type="submit" size="md">
            Terapkan Filter
          </Button>
          <Button
            type="button"
            variant="outline"
            size="md"
            leftIcon={Download}
            onClick={handleExportCsv}
          >
            Ekspor CSV (UTF-8)
          </Button>
        </div>
      </form>

      {/* Directory Grid */}
      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Memuat direktori masjid Kota Tangerang...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada data masjid atau mushola yang sesuai filter pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-ltmnu-50 px-2.5 py-0.5 text-[11px] font-bold text-ltmnu-900">
                    <Building2 size={12} aria-hidden="true" />
                    {item.type}
                  </span>
                  {item.isPremium ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                      Terverifikasi
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-950">
                  {item.name}
                </h2>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600">
                  <MapPin
                    size={13}
                    className="mt-0.5 shrink-0 text-ltmnu-700"
                    aria-hidden="true"
                  />
                  <span>
                    {item.address}, Kel. {item.villageName}, Kec.{" "}
                    {item.districtName}
                  </span>
                </p>
              </div>
              {item.capacity ? (
                <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  Kapasitas Jamaah:{" "}
                  <span className="font-mono font-bold text-slate-800">
                    {item.capacity}
                  </span>
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </Button>
          <span className="font-mono text-xs font-semibold text-slate-600">
            Halaman {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
          </Button>
        </div>
      ) : null}
    </div>
  );
}
