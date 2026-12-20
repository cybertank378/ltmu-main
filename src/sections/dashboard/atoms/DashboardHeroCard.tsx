import { Badge, type BadgeColor } from "@/shared-ui/components/Badge";

interface DashboardHeroCardProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly badgeLabel: string;
  readonly badgeTone?: "emerald" | "amber" | "slate" | "red";
}

const TONE_TO_COLOR: Readonly<Record<string, BadgeColor>> = {
  emerald: "primary",
  amber: "warning",
  slate: "secondary",
  red: "error",
};

export function DashboardHeroCard({
  eyebrow,
  title,
  subtitle,
  badgeLabel,
  badgeTone = "emerald",
}: DashboardHeroCardProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-ltmnu-800">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      </div>
      <Badge color={TONE_TO_COLOR[badgeTone] ?? "primary"}>{badgeLabel}</Badge>
    </div>
  );
}
