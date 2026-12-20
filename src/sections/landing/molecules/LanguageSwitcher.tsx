"use client";

import { useRouter } from "next/navigation";
import type { CmsLocaleCode } from "@/modules/cms/domain/value-objects/CmsLocale";
import { Button } from "@/shared-ui/components/Button";

interface LanguageSwitcherProps {
  readonly currentLocale: CmsLocaleCode;
}

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const router = useRouter();

  return (
    <nav
      aria-label="Pilih Bahasa"
      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
    >
      <Button
        type="button"
        size="sm"
        variant={currentLocale === "id" ? "filled" : "ghost"}
        onClick={() => router.push("/id")}
      >
        ID
      </Button>
      <Button
        type="button"
        size="sm"
        variant={currentLocale === "en" ? "filled" : "ghost"}
        onClick={() => router.push("/en")}
      >
        EN
      </Button>
    </nav>
  );
}
