import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color?: "navy" | "cyan" | "emerald" | "rose" | "amber";
}

const colorMap = {
  navy: "bg-brand-navy/10 text-brand-navy ring-brand-navy/15",
  cyan: "bg-brand-cyan/10 text-brand-cyan-dark ring-brand-cyan/20",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rose: "bg-rose-50 text-rose-700 ring-rose-100",
  amber: "bg-amber-50 text-amber-800 ring-amber-100",
};

export function DashboardCard({
  title,
  value,
  subtitle,
  icon,
  color = "navy",
}: DashboardCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-950/5 transition hover:border-brand-cyan/25">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-brand-navy">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1",
            colorMap[color]
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
