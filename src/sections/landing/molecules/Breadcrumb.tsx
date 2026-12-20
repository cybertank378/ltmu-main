"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

interface BreadcrumbProps {
  readonly items: readonly BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  const router = useRouter();

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1 text-xs text-slate-500"
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => router.push("/")}
        className="h-auto px-1 py-0.5 text-xs text-slate-600 hover:bg-transparent hover:text-emerald-800"
      >
        Serambi
      </Button>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1">
          <ChevronRight size={13} aria-hidden="true" />
          {item.href ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => router.push(item.href ?? "/")}
              className="h-auto px-1 py-0.5 text-xs text-slate-600 hover:bg-transparent hover:text-emerald-800"
            >
              {item.label}
            </Button>
          ) : (
            <span className="font-semibold text-emerald-900">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
