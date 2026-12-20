"use client";

import { BadgeCheck, Download, MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { DirectoryEntryDTO } from "@/modules/publications/application/services/PublicPortalService";
import { usePublicationsApi } from "@/modules/publications/presentation/hooks/usePublicationsApi";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

interface PublicDirectorySectionProps {
  readonly entries: readonly DirectoryEntryDTO[];
}

const TYPE_OPTIONS = [
  { value: "ALL", label: "Semua Tipe" },
  { value: "MASJID", label: "Masjid" },
  { value: "MUSHOLA", label: "Mushola" },
] as const;

export function PublicDirectorySection({
  entries,
}: PublicDirectorySectionProps) {
  const { isLoading, downloadDirectoryCsv } = usePublicationsApi();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("ALL");

  const filteredEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesType =
        selectedType === "ALL" || entry.type.toUpperCase() === selectedType;
      if (!matchesType) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack =
        `${entry.name} ${entry.address} ${entry.districtName} ${entry.villageName}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [entries, searchQuery, selectedType]);

  return (
    <section aria-labelledby="directory-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
            Direktori Resmi
          </p>
          <h2
            id="directory-heading"
            className="font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Direktori Masjid &amp; Mushola Kota Tangerang
          </h2>
          <p className="text-sm text-slate-600">
            Cari masjid atau mushola berdasarkan nama, alamat, kelurahan, atau
            kecamatan.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          leftIcon={Download}
          isLoading={isLoading}
          onClick={() => void downloadDirectoryCsv()}
        >
          {isLoading ? "Mengunduh CSV..." : "Unduh CSV Direktori (UTF-8)"}
        </Button>
      </div>

      {/* Interactive Filter Toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-8">
          <TextField
            id="directory-search"
            label="Pencarian Direktori"
            placeholder="Cari nama masjid, kelurahan, atau kecamatan..."
            leftIcon={Search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <SelectField
            id="directory-type-filter"
            label="Filter Tipe"
            options={TYPE_OPTIONS}
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          />
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Data masjid sedang dalam proses sinkronisasi 13 kecamatan &amp; 104
            kelurahan.
          </p>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Tidak ditemukan masjid atau mushola yang cocok dengan kata kunci
            tersebut.
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs font-medium text-slate-500">
            Menampilkan {filteredEntries.length} dari {entries.length} entri
            direktori
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-ltmnu-800/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {entry.type}
                    </span>
                    {entry.isPremium ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-ltmnu-50 px-2.5 py-0.5 text-xs font-semibold text-ltmnu-900">
                        <BadgeCheck size={13} aria-hidden="true" />
                        <span>Terverifikasi Premium</span>
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-950">
                    {entry.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {entry.address}
                  </p>
                </div>
                <p className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                  <MapPin
                    size={13}
                    className="shrink-0 text-ltmnu-800"
                    aria-hidden="true"
                  />
                  <span>
                    Kel. {entry.villageName}, Kec. {entry.districtName}
                  </span>
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
