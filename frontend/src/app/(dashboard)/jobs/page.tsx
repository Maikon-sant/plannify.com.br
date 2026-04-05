"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { jobsService } from "@/services/jobs.service";
import { Job } from "@/types";
import { Navbar } from "@/components/layout/Navbar";
import { JobStatusBadge } from "@/components/shared/JobStatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { DataTable, DataTableBody, DataTableHead, DataTableHeaderCell } from "@/components/ui/DataTable";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/lib/utils";
import { Cpu, Eye } from "lucide-react";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobsService
      .list()
      .then((r) => {
        setJobs(r.items);
        setTotal(r.total);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Navbar title="Processamentos" subtitle={`${total} jobs`} />
      <div className="p-6">
        {loading ? (
          <DataTable>
            <DataTableHead>
              <DataTableHeaderCell>Job</DataTableHeaderCell>
              <DataTableHeaderCell>Pipeline</DataTableHeaderCell>
              <DataTableHeaderCell>Status</DataTableHeaderCell>
              <DataTableHeaderCell>Confiança</DataTableHeaderCell>
              <DataTableHeaderCell>Criado</DataTableHeaderCell>
              <DataTableHeaderCell className="text-right">Ação</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              <TableRowSkeleton cols={6} />
              <TableRowSkeleton cols={6} />
            </DataTableBody>
          </DataTable>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
            <EmptyState
              icon={Cpu}
              title="Nenhum processamento"
              description="Processe um arquivo na área de upload para ver o status aqui."
              actionLabel="Ir para upload"
              actionHref="/upload"
            />
          </div>
        ) : (
          <DataTable>
            <DataTableHead>
              <DataTableHeaderCell>Job</DataTableHeaderCell>
              <DataTableHeaderCell>Pipeline</DataTableHeaderCell>
              <DataTableHeaderCell>Status</DataTableHeaderCell>
              <DataTableHeaderCell>Confiança</DataTableHeaderCell>
              <DataTableHeaderCell>Criado</DataTableHeaderCell>
              <DataTableHeaderCell className="text-right">Ação</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {jobs.map((job) => (
                <tr key={job.id} className="transition hover:bg-zinc-50/80">
                  <td className="px-6 py-4 text-sm font-medium text-zinc-900">
                    #{job.id}
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-zinc-600">
                    {job.pipeline_type}
                  </td>
                  <td className="px-4 py-4">
                    <JobStatusBadge status={job.status} />
                  </td>
                  <td className="px-4 py-4 text-sm text-zinc-600">
                    {job.confidence_score != null
                      ? `${(job.confidence_score * 100).toFixed(0)}%`
                      : "—"}
                  </td>
                  <td className="px-4 py-4 text-sm text-zinc-500">
                    {formatDate(job.created_at)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {job.status === "completed" ? (
                      <Link
                        href={`/results/${job.id}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-brand-cyan-dark hover:text-brand-navy"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Resultado
                      </Link>
                    ) : (
                      <span className="text-xs text-zinc-400">
                        {job.status === "failed"
                          ? `${(job.error_message ?? "Erro").slice(0, 48)}…`
                          : "—"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </DataTableBody>
          </DataTable>
        )}
      </div>
    </div>
  );
}
