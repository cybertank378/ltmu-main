"use client";

import { type ReactNode, useSyncExternalStore } from "react";

interface ClientOnlyChartFrameProps {
  readonly height: number;
  readonly children: ReactNode;
}

const emptySubscribe = () => () => {};

export function ClientOnlyChartFrame({
  height,
  children,
}: ClientOnlyChartFrameProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!isClient) {
    return (
      <div
        className="w-full animate-pulse rounded-xl bg-slate-100"
        style={{ height }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="w-full min-w-0" style={{ height }}>
      {children}
    </div>
  );
}
