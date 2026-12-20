"use client";

import { Download, Search } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import {
  DirectoryHeroView,
  type DirectorySummary,
} from "@/sections/directory/molecules/DirectoryHeroView";
import {
  type DirectoryItem,
  DirectoryTableView,
} from "@/sections/directory/molecules/DirectoryTableView";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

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

export function DirectoryView() {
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
        if (search.trim()) params.set("search", search.trim());
        if (districtCode) params.set("districtCode", districtCode);
        if (villageCode.trim()) params.set("villageCode", villageCode.trim());
        if (typeFilter) params.set("type", typeFilter);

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
    if (search.trim()) params.set("search", search.trim());
    if (districtCode) params.set("districtCode", districtCode);
    if (villageCode.trim()) params.set("villageCode", villageCode.trim());
    if (typeFilter) params.set("type", typeFilter);
    const qs = params.toString();
    window.open(
      `/api/public/export${qs ? `?${qs}` : ""}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="space-y-8">
      <DirectoryHeroView summary={summary} />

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

      <DirectoryTableView items={items} isLoading={isLoading} />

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
