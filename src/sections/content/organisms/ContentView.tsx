"use client";

import { Plus, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { ContentResponseDTO } from "@/modules/cms/domain/dto/ContentResponseDTO";
import { useContentApi } from "@/modules/cms/presentation/hooks/useContentApi";
import { ContentDetailCard } from "@/sections/content/molecules/ContentDetailCard";
import { ContentFormView } from "@/sections/content/molecules/ContentFormView";
import { ContentHeroView } from "@/sections/content/molecules/ContentHeroView";
import { ContentRestorePanel } from "@/sections/content/molecules/ContentRestorePanel";
import { ContentTableView } from "@/sections/content/molecules/ContentTableView";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export function ContentView() {
  const {
    isLoading,
    errorMessage,
    paginateContents,
    createContent,
    updateContent,
    deleteContent,
    restoreContent,
  } = useContentApi();

  const [items, setItems] = useState<readonly ContentResponseDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [trashFilter, setTrashFilter] = useState<"active" | "trash" | "all">(
    "all",
  );
  const [mode, setMode] = useState<"list" | "create" | "edit" | "detail">(
    "list",
  );
  const [selected, setSelected] = useState<ContentResponseDTO | null>(null);

  const loadList = useCallback(async () => {
    const res = await paginateContents({
      search: search.trim() || undefined,
      includeDeleted: true,
      page: 1,
      limit: 20,
    });
    if (res) {
      setItems(res.items);
      setTotal(res.meta.total);
    }
  }, [paginateContents, search]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const publishedCount = items.filter(
    (item) => item.status === "PUBLISHED" && !item.deletedAt,
  ).length;
  const draftCount = items.filter(
    (item) => item.status === "DRAFT" && !item.deletedAt,
  ).length;
  const trashedCount = items.filter((item) => Boolean(item.deletedAt)).length;
  const visibleItems = items.filter((item) => {
    if (trashFilter === "active") return !item.deletedAt;
    if (trashFilter === "trash") return Boolean(item.deletedAt);
    return true;
  });

  return (
    <div className="space-y-6">
      <ContentHeroView
        total={total}
        publishedCount={publishedCount}
        draftCount={draftCount}
      />

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {errorMessage}
        </div>
      ) : null}

      {mode === "create" ? (
        <ContentFormView
          key="create-content"
          isSubmitting={isLoading}
          onCancel={() => setMode("list")}
          onSubmit={async (payload) => {
            const created = await createContent(payload);
            if (created) {
              setMode("list");
              await loadList();
            }
          }}
        />
      ) : mode === "edit" && selected ? (
        <ContentFormView
          key={selected.id}
          initialData={selected}
          isSubmitting={isLoading}
          onCancel={() => {
            setSelected(null);
            setMode("list");
          }}
          onSubmit={async (payload) => {
            const updated = await updateContent(selected.id, payload);
            if (updated) {
              setSelected(null);
              setMode("list");
              await loadList();
            }
          }}
        />
      ) : mode === "detail" && selected ? (
        <div className="space-y-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMode("list")}
          >
            Kembali ke Daftar Konten
          </Button>
          <ContentDetailCard content={selected} />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <TextField
                id="content-list-search"
                label="Cari Konten Frontend"
                placeholder="Cari judul atau kode halaman..."
                leftIcon={Search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                leftIcon={RefreshCw}
                isLoading={isLoading}
                onClick={() => void loadList()}
              >
                Muat Ulang
              </Button>
              <Button
                type="button"
                leftIcon={Plus}
                onClick={() => setMode("create")}
              >
                Buat Konten
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={trashFilter === "all" ? "primary" : "outline"}
              onClick={() => setTrashFilter("all")}
            >
              Semua ({items.length})
            </Button>
            <Button
              type="button"
              size="sm"
              variant={trashFilter === "active" ? "primary" : "outline"}
              onClick={() => setTrashFilter("active")}
            >
              Aktif ({items.length - trashedCount})
            </Button>
            <Button
              type="button"
              size="sm"
              variant={trashFilter === "trash" ? "primary" : "outline"}
              onClick={() => setTrashFilter("trash")}
            >
              Sampah ({trashedCount})
            </Button>
          </div>

          <ContentTableView
            items={visibleItems}
            onSelectDetail={(item) => {
              setSelected(item);
              setMode("detail");
            }}
            onSelectEdit={(item) => {
              setSelected(item);
              setMode("edit");
            }}
            onDelete={async (id) => {
              const ok = await deleteContent(id);
              if (ok) {
                await loadList();
              }
            }}
            onRestore={async (id) => {
              const ok = await restoreContent(id);
              if (ok) {
                await loadList();
              }
            }}
          />
          <ContentRestorePanel onRestored={() => void loadList()} />
        </div>
      )}
    </div>
  );
}
