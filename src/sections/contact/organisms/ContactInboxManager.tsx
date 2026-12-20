"use client";

import { useActionState, useMemo, useState } from "react";
import type { ContactSubmissionRecord } from "@/modules/contact/domain/interfaces/ContactInterfaces";
import {
  type ContactActionState,
  updateContactStatusAction,
} from "@/modules/contact/presentation/actions/ContactActions";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: ContactActionState = { ok: false, message: null };

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "Semua Status" },
  { value: "NEW", label: "Baru (NEW)" },
  { value: "READ", label: "Dibaca (READ)" },
  { value: "REPLIED", label: "Dibalas (REPLIED)" },
] as const;

const TYPE_FILTER_OPTIONS = [
  { value: "ALL", label: "Semua Kategori" },
  { value: "GENERAL", label: "Umum / Kemitraan" },
  { value: "TAKMIR_REGISTRATION", label: "Pendaftaran Takmir" },
] as const;

interface ContactInboxManagerProps {
  readonly submissions: readonly ContactSubmissionRecord[];
}

export function ContactInboxManager({ submissions }: ContactInboxManagerProps) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [state, formAction, isPending] = useActionState(
    updateContactStatusAction,
    INITIAL_STATE,
  );

  const filtered = useMemo(() => {
    return submissions.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      if (typeFilter !== "ALL" && item.type !== typeFilter) {
        return false;
      }
      return true;
    });
  }, [submissions, statusFilter, typeFilter]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <SelectField
          id="inbox-type"
          label="Filter Kategori"
          options={TYPE_FILTER_OPTIONS}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        />
        <SelectField
          id="inbox-status"
          label="Filter Status"
          options={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        />
      </div>

      {state.message ? (
        <output
          className={`block rounded-lg px-4 py-2.5 text-xs font-medium ${
            state.ok
              ? "bg-emerald-50 text-emerald-900"
              : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </output>
      ) : null}

      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Pengirim</TableHeaderCell>
            <TableHeaderCell>Kategori &amp; Masjid</TableHeaderCell>
            <TableHeaderCell>Subjek &amp; Pesan</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell className="text-right">
              Ubah Status
            </TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-slate-500">
                Tidak ada pesan masuk pada filter ini.
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="text-xs">
                  <p className="font-bold text-slate-950">{item.fullName}</p>
                  <p className="text-slate-500">{item.email}</p>
                  {item.phone ? (
                    <p className="text-slate-500">{item.phone}</p>
                  ) : null}
                </TableCell>
                <TableCell className="text-xs">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                    {item.type === "TAKMIR_REGISTRATION"
                      ? "Daftar Takmir"
                      : "Umum"}
                  </span>
                  {item.mosqueName ? (
                    <p className="mt-1 font-medium text-slate-700">
                      {item.mosqueName} ({item.districtName ?? "-"})
                    </p>
                  ) : null}
                </TableCell>
                <TableCell className="max-w-xs whitespace-normal text-xs">
                  <p className="font-semibold text-slate-900">{item.subject}</p>
                  <p className="mt-0.5 text-slate-600">{item.message}</p>
                </TableCell>
                <TableCell>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {item.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {item.status === "NEW" ? (
                      <form action={formAction}>
                        <TextField
                          name="id"
                          type="hidden"
                          defaultValue={item.id}
                        />
                        <TextField
                          name="status"
                          type="hidden"
                          defaultValue="READ"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          variant="outline"
                          isLoading={isPending}
                        >
                          Tandai Dibaca
                        </Button>
                      </form>
                    ) : null}
                    {item.status !== "REPLIED" ? (
                      <form action={formAction}>
                        <TextField
                          name="id"
                          type="hidden"
                          defaultValue={item.id}
                        />
                        <TextField
                          name="status"
                          type="hidden"
                          defaultValue="REPLIED"
                        />
                        <Button type="submit" size="sm" isLoading={isPending}>
                          Tandai Dibalas
                        </Button>
                      </form>
                    ) : (
                      <span className="text-xs font-medium text-emerald-700">
                        Selesai
                      </span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
