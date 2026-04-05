"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardService } from "@/services/dashboard.service";
import { DashboardStats } from "@/types";
import { DashboardCard } from "@/components/shared/DashboardCard";
import { JobStatusBadge } from "@/components/shared/JobStatusBadge";
import { Navbar } from "@/components/layout/Navbar";
import { formatBytes, formatDate, getCategoryLabel } from "@/lib/utils";
import {
  FolderOpen,
  Cpu,
  CheckCircle,
  XCircle,
  Upload,
  ArrowRight,
} from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService
      .getStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <Navbar title="Início" subtitle="Visão geral da sua conta" />
        <div className="p-6 flex justify-center items-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-cyan" />
            <p className="text-sm text-zinc-500">Carregando métricas…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar title="Início" subtitle="Visão geral da sua conta" />
      <div className="p-6 space-y-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardCard
            title="Arquivos"
            value={stats?.total_files ?? 0}
            icon={<FolderOpen className="h-6 w-6" />}
            color="navy"
          />
          <DashboardCard
            title="Processamentos"
            value={stats?.total_jobs ?? 0}
            icon={<Cpu className="h-6 w-6" />}
            color="cyan"
          />
          <DashboardCard
            title="Concluídos"
            value={stats?.completed_jobs ?? 0}
            icon={<CheckCircle className="h-6 w-6" />}
            color="emerald"
          />
          <DashboardCard
            title="Com falha"
            value={stats?.failed_jobs ?? 0}
            icon={<XCircle className="h-6 w-6" />}
            color="rose"
          />
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-white/20 bg-brand-gradient p-6 text-white shadow-lg shadow-brand-navy/25 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Enviar novo arquivo</h2>
            <p className="mt-1 text-sm text-white/85">
              Extração e estruturação em um fluxo só — do upload ao export.
            </p>
          </div>
          <Link
            href="/upload"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-navy shadow-md transition hover:bg-slate-100"
          >
            <Upload className="h-4 w-4" />
            Novo upload
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <h3 className="font-semibold text-zinc-900">Arquivos recentes</h3>
              <Link
                href="/files"
                className="flex items-center gap-1 text-sm font-medium text-brand-cyan-dark hover:text-brand-navy"
              >
                Ver todos <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-zinc-50">
              {stats?.recent_files?.length === 0 && (
                <p className="px-5 py-10 text-center text-sm text-zinc-500">
                  Nenhum arquivo ainda
                </p>
              )}
              {stats?.recent_files?.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between gap-4 px-5 py-3 transition hover:bg-zinc-50/80"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-800">
                      {file.original_name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {getCategoryLabel(file.category)} · {formatBytes(file.size_bytes)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-zinc-400">
                    {formatDate(file.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <h3 className="font-semibold text-zinc-900">Últimos jobs</h3>
              <Link
                href="/jobs"
                className="flex items-center gap-1 text-sm font-medium text-brand-cyan-dark hover:text-brand-navy"
              >
                Ver todos <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-zinc-50">
              {stats?.recent_jobs?.length === 0 && (
                <p className="px-5 py-10 text-center text-sm text-zinc-500">
                  Nenhum processamento ainda
                </p>
              )}
              {stats?.recent_jobs?.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-4 px-5 py-3 transition hover:bg-zinc-50/80"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-800">Job #{job.id}</p>
                    <p className="text-xs text-zinc-500">{job.pipeline_type}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <JobStatusBadge status={job.status} />
                    {job.status === "completed" && (
                      <Link
                        href={`/results/${job.id}`}
                        className="text-xs font-medium text-brand-cyan-dark hover:underline"
                      >
                        Abrir
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
