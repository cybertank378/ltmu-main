"use client";

import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import type { ExternalScoreCardDTO } from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";
import type {
  SecurityCheckResult,
  SecurityGrade,
  SecurityScoreReport,
} from "@/modules/security/domain/services/SecurityScoreEvaluator";
import { useSecurityScoreApi } from "@/modules/security/presentation/hooks/useSecurityScoreApi";
import { Button } from "@/shared-ui/components/Button";

interface SecurityScoreSectionProps {
  readonly report: SecurityScoreReport;
  readonly externalScores: readonly ExternalScoreCardDTO[];
  readonly targetUrl: string;
  readonly checkedAtIso: string;
}

function getGradeBadgeStyle(grade: SecurityGrade): string {
  if (grade === "A+" || grade === "A") {
    return "border-[#c9a227] bg-gradient-to-br from-[#0a472c] via-[#0f5c3a] to-[#157a4e] text-[#f8e7a8]";
  }
  if (grade === "B" || grade === "C") {
    return "border-amber-300 bg-amber-50 text-amber-900";
  }
  return "border-red-300 bg-red-50 text-red-800";
}

function CheckStatusBadge({
  status,
}: {
  readonly status: SecurityCheckResult["status"];
}) {
  if (status === "pass") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
        <CheckCircle2 size={12} aria-hidden="true" />
        Lulus
      </span>
    );
  }
  if (status === "warn") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
        <AlertTriangle size={12} aria-hidden="true" />
        Perhatian
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
      <XCircle size={12} aria-hidden="true" />
      Gagal
    </span>
  );
}

export function SecurityScoreSection({
  report: initialReport,
  externalScores: initialExternalScores,
  targetUrl: initialTargetUrl,
  checkedAtIso: initialCheckedAtIso,
}: SecurityScoreSectionProps) {
  const { isLoading, errorMessage, refreshScore } = useSecurityScoreApi();
  const [report, setReport] = useState(initialReport);
  const [externalScores, setExternalScores] = useState(initialExternalScores);
  const [targetUrl, setTargetUrl] = useState(initialTargetUrl);
  const [checkedAtIso, setCheckedAtIso] = useState(initialCheckedAtIso);

  const headerChecks = report.checks.filter((c) => c.category === "headers");
  const configChecks = report.checks.filter((c) => c.category === "config");
  const percent =
    report.maxScore > 0
      ? Math.round((report.score / report.maxScore) * 100)
      : 0;

  const formattedCheckedAt = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(checkedAtIso));

  async function handleRefresh() {
    const updated = await refreshScore();
    if (updated) {
      setReport(updated.report);
      setExternalScores(updated.externalScores);
      setTargetUrl(updated.targetUrl);
      setCheckedAtIso(updated.checkedAtIso);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
            Skor Keamanan Sistem
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Seluruh nilai audit internal dan eksternal ditampilkan langsung di
            dashboard (khusus Super Admin).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          leftIcon={RefreshCw}
          isLoading={isLoading}
          onClick={() => void handleRefresh()}
        >
          Periksa Ulang
        </Button>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Hero Score Card */}
      <section className="grid grid-cols-1 gap-5 rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:items-center">
        <div className="flex items-center gap-5 lg:col-span-5">
          <div
            className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border-2 shadow-sm ${getGradeBadgeStyle(report.grade)}`}
          >
            <span className="text-[10px] font-bold tracking-widest uppercase opacity-80">
              Grade
            </span>
            <span className="text-3xl font-extrabold leading-none">
              {report.grade}
            </span>
          </div>
          <div className="min-w-0 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0f5c3a] uppercase">
              <ShieldCheck size={14} aria-hidden="true" />
              Skor Keamanan Internal
            </p>
            <p className="text-3xl font-extrabold tabular-nums text-slate-950">
              {report.score}
              <span className="text-base font-medium text-slate-400">
                {" "}
                / {report.maxScore}
              </span>
            </p>
            <p className="truncate font-mono text-[11px] text-slate-500">
              {targetUrl}
            </p>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                percent >= 85
                  ? "bg-emerald-700"
                  : percent >= 60
                    ? "bg-amber-500"
                    : "bg-red-600"
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-2.5">
              <p className="text-lg font-bold tabular-nums text-emerald-900">
                {report.passedCount}
              </p>
              <p className="text-[11px] font-medium text-emerald-800">Lulus</p>
            </div>
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-2.5">
              <p className="text-lg font-bold tabular-nums text-amber-900">
                {report.warnedCount}
              </p>
              <p className="text-[11px] font-medium text-amber-800">
                Perhatian
              </p>
            </div>
            <div className="rounded-xl border border-red-200/80 bg-red-50/50 p-2.5">
              <p className="text-lg font-bold tabular-nums text-red-800">
                {report.failedCount}
              </p>
              <p className="text-[11px] font-medium text-red-700">Gagal</p>
            </div>
          </div>
          <p className="text-right text-[11px] text-slate-400">
            Diperiksa: {formattedCheckedAt}
          </p>
        </div>
      </section>

      {/* Inline External & Summary Score Cards */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-950">
          Ringkasan Nilai Pemindai (Live)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {externalScores.map((card) => {
            const cardPercent =
              card.numericScore !== null && card.maxScore > 0
                ? Math.round((card.numericScore / card.maxScore) * 100)
                : 0;
            return (
              <article
                key={card.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-950">
                      {card.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {card.category}
                    </p>
                  </div>
                  {card.grade ? (
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-extrabold ${getGradeBadgeStyle(card.grade)}`}
                    >
                      {card.grade}
                    </span>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <p className="text-xl font-extrabold tabular-nums text-slate-950">
                    {card.scoreLabel}
                  </p>
                  {card.numericScore !== null ? (
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          cardPercent >= 85
                            ? "bg-emerald-700"
                            : cardPercent >= 60
                              ? "bg-amber-500"
                              : "bg-red-600"
                        }`}
                        style={{ width: `${cardPercent}%` }}
                      />
                    </div>
                  ) : null}
                  <p className="text-[11px] leading-relaxed text-slate-600">
                    {card.summary}
                  </p>
                  {card.metrics && card.metrics.length > 0 ? (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {card.metrics.map((metric) => (
                        <div
                          key={metric.label}
                          className="rounded-lg border border-slate-100 bg-slate-50 px-2 py-1 text-center"
                        >
                          <p className="text-[10px] text-slate-500">
                            {metric.label}
                          </p>
                          <p className="text-xs font-bold tabular-nums text-slate-900">
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Checklists */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-950">
            HTTP Security Headers ({headerChecks.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {headerChecks.map((check) => (
              <div
                key={check.id}
                className="flex flex-wrap items-start justify-between gap-2 py-3 first:pt-1 last:pb-0"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-xs font-bold text-slate-900">
                    {check.title}
                  </p>
                  <p className="text-xs text-slate-600">{check.detail}</p>
                  {check.recommendation ? (
                    <p className="text-[11px] font-medium text-amber-800">
                      Saran: {check.recommendation}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    {check.points}/{check.maxPoints}
                  </span>
                  <CheckStatusBadge status={check.status} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="text-sm font-bold text-slate-950">
            Konfigurasi Server &amp; Cookie ({configChecks.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {configChecks.map((check) => (
              <div
                key={check.id}
                className="flex flex-wrap items-start justify-between gap-2 py-3 first:pt-1 last:pb-0"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-xs font-bold text-slate-900">
                    {check.title}
                  </p>
                  <p className="text-xs text-slate-600">{check.detail}</p>
                  {check.recommendation ? (
                    <p className="text-[11px] font-medium text-amber-800">
                      Saran: {check.recommendation}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    {check.points}/{check.maxPoints}
                  </span>
                  <CheckStatusBadge status={check.status} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
