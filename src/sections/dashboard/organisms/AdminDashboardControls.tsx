"use client";

import { RefreshCw } from "lucide-react";
import { useActionState } from "react";
import {
  type CmsActionState,
  manualRevalidateAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import { Button } from "@/shared-ui/components/Button";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface AdminDashboardControlsProps {
  readonly canRevalidate: boolean;
}

export function AdminDashboardControls({
  canRevalidate,
}: AdminDashboardControlsProps) {
  const [state, formAction, isPending] = useActionState(
    manualRevalidateAction,
    INITIAL_STATE,
  );

  if (!canRevalidate) {
    return null;
  }

  return (
    <div className="relative inline-flex flex-col items-start sm:items-end">
      <form action={formAction}>
        <Button
          type="submit"
          size="md"
          leftIcon={RefreshCw}
          isLoading={isPending}
          className="bg-amber-400 text-ltmnu-950 hover:bg-amber-300"
        >
          {isPending ? "Merevalidasi..." : "Revalidate ISR Cache"}
        </Button>
      </form>
      {state.message ? (
        <output
          className={`mt-2 rounded-lg px-2.5 py-1 text-xs font-semibold shadow-sm sm:absolute sm:top-full sm:right-0 sm:z-10 sm:mt-2 sm:whitespace-nowrap ${
            state.ok
              ? "bg-emerald-50 text-emerald-900"
              : "bg-rose-50 text-rose-800"
          }`}
        >
          {state.message}
        </output>
      ) : null}
    </div>
  );
}
