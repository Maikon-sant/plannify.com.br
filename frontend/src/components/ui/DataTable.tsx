import { cn } from "@/lib/utils";

interface DataTableProps {
  children: React.ReactNode;
  className?: string;
}

/** Container para tabelas — bordas suaves e overflow responsivo. */
export function DataTable({ children, className }: DataTableProps) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-2xl border border-zinc-200/80 bg-white shadow-sm shadow-zinc-950/5",
        className
      )}
    >
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  );
}

export function DataTableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-zinc-100 bg-zinc-50/80">{children}</tr>
    </thead>
  );
}

export function DataTableHeaderCell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={cn(
        "px-6 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500",
        className
      )}
    >
      {children}
    </th>
  );
}

export function DataTableBody({
  children,
}: {
  children: React.ReactNode;
}) {
  return <tbody className="divide-y divide-zinc-100">{children}</tbody>;
}
