"use client";

import { Eye, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { ContentResponseDTO } from "@/modules/cms/domain/dto/ContentResponseDTO";
import { Button } from "@/shared-ui/components/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface ContentTableViewProps {
  readonly items: readonly ContentResponseDTO[];
  readonly onSelectDetail: (item: ContentResponseDTO) => void;
  readonly onSelectEdit: (item: ContentResponseDTO) => void;
  readonly onDelete: (id: string) => void;
  readonly onRestore: (id: string) => void;
}

export function ContentTableView({
  items,
  onSelectDetail,
  onSelectEdit,
  onDelete,
  onRestore,
}: ContentTableViewProps) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Judul &amp; Kode</TableHeaderCell>
          <TableHeaderCell>Bahasa</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Versi</TableHeaderCell>
          <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-slate-500">
              Belum ada konten frontend terdaftar.
            </TableCell>
          </TableRow>
        ) : (
          items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onSelectEdit(item)}
                  className="cursor-pointer text-left transition hover:text-emerald-800"
                >
                  <p className="text-sm font-semibold text-slate-950 hover:text-emerald-800">
                    {item.title}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    /{item.code}
                  </p>
                </button>
              </TableCell>
              <TableCell className="text-xs font-semibold uppercase text-slate-700">
                {item.locale}
              </TableCell>
              <TableCell>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                  {item.deletedAt ? "DELETED" : item.status}
                </span>
              </TableCell>
              <TableCell className="font-mono text-xs text-slate-600">
                v{item.version}
              </TableCell>
              <TableCell className="text-right">
                <div className="inline-flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="Lihat detail konten"
                    onClick={() => onSelectDetail(item)}
                  >
                    <Eye size={14} />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="Edit konten"
                    onClick={() => onSelectEdit(item)}
                  >
                    <Pencil size={14} />
                  </Button>
                  {item.deletedAt ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={RotateCcw}
                      onClick={() => onRestore(item.id)}
                    >
                      Pulihkan
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label="Hapus konten"
                      onClick={() => onDelete(item.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
