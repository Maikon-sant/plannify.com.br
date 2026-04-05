"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { outputsService } from "@/services/outputs.service";
import { jobsService } from "@/services/jobs.service";
import { Output, Job } from "@/types";
import { Navbar } from "@/components/layout/Navbar";
import { JobStatusBadge } from "@/components/shared/JobStatusBadge";
import { JsonPreview } from "@/components/shared/JsonPreview";
import { ExportButtons } from "@/components/shared/ExportButtons";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, FileText, Code } from "lucide-react";
import Link from "next/link";

export default function ResultPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = Number(params.jobId);
  const [job, setJob] = useState<Job | null>(null);
  const [output, setOutput] = useState<Output | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"text" | "json">("json");

  useEffect(() => {
    if (!jobId) return;
    Promise.all([jobsService.get(jobId), outputsService.get(jobId)])
      .then(([j, o]) => {
        setJob(j);
        setOutput(o);
      })
      .catch(() => router.push("/jobs"))
      .finally(() => setLoading(false));
  }, [jobId, router]);

  if (loading) {
    return (
      <div>
        <Navbar title="Resultado" />
        <div className="flex flex-col items-center justify-center gap-3 p-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-brand-cyan" />
          <p className="text-sm text-zinc-500">Carregando resultado…</p>
        </div>
      </div>
    );
  }

  if (!job || !output) return null;

  const structuredData = output.structured_json
    ? JSON.parse(output.structured_json)
    : null;

  return (
    <div>
      <Navbar title="Resultado" subtitle={`Job #${job.id}`} />
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/jobs"
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <JobStatusBadge status={job.status} />
          {job.confidence_score != null && (
            <span className="text-sm text-zinc-500">
              Confiança média: {(job.confidence_score * 100).toFixed(0)}%
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Pipeline", value: job.pipeline_type },
            { label: "Criado", value: formatDate(job.created_at) },
            { label: "Início", value: job.started_at ? formatDate(job.started_at) : "—" },
            { label: "Fim", value: job.finished_at ? formatDate(job.finished_at) : "—" },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                {label}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-zinc-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
          <div className="flex border-b border-zinc-100">
            <button
              type="button"
              onClick={() => setActiveTab("json")}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition ${
                activeTab === "json"
                  ? "border-b-2 border-brand-cyan text-brand-navy bg-brand-cyan/10"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <Code className="h-4 w-4" />
              JSON estruturado
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("text")}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition ${
                activeTab === "text"
                  ? "border-b-2 border-brand-cyan text-brand-navy bg-brand-cyan/10"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <FileText className="h-4 w-4" />
              Texto bruto
            </button>
          </div>

          <div className="p-5">
            {activeTab === "json" && structuredData && (
              <div className="rounded-xl ring-1 ring-zinc-200/80">
                <JsonPreview data={structuredData} maxHeight="500px" />
              </div>
            )}
            {activeTab === "json" && !structuredData && (
              <p className="text-sm text-zinc-500">Nenhum dado estruturado disponível.</p>
            )}
            {activeTab === "text" && (
              <div className="max-h-96 overflow-auto rounded-xl bg-zinc-50 p-4 ring-1 ring-zinc-200/60">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-800">
                  {output.normalized_text || "Nenhum texto extraído."}
                </pre>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-semibold text-zinc-900">Exportar</h3>
          <ExportButtons jobId={jobId} />
        </div>
      </div>
    </div>
  );
}
