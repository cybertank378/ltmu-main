import { StatCard } from "@/shared-ui/components/StatCard";

export interface DashboardStatItem {
  readonly label: string;
  readonly value: string | number;
  readonly helper?: string;
}

interface DashboardStatsGridProps {
  readonly items: readonly DashboardStatItem[];
  readonly columns?: 3 | 4;
}

export function DashboardStatsGrid({
  items,
  columns = 3,
}: DashboardStatsGridProps) {
  const gridCols =
    columns === 4
      ? "grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      : "grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={`grid ${gridCols}`}>
      {items.map((item) => (
        <StatCard
          key={item.label}
          label={item.label}
          value={item.value}
          helper={item.helper}
        />
      ))}
    </div>
  );
}
