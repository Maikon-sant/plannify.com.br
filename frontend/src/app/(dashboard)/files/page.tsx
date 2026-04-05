"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { filesService } from "@/services/files.service";
import { jobsService } from "@/services/jobs.service";
import { FileItem } from "@/types";
import { Navbar } from "@/components/layout/Navbar";
import { EmptyState } from "@/components/ui/EmptyState";
import { DataTable, DataTableBody, DataTableHead, DataTableHeaderCell } from "@/components/ui/DataTable";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import { formatBytes, formatDate, getCategoryLabel } from "@/lib/utils";
import { FolderOpen, Cpu, FileText, Image, Music, Table } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/lib/api";

const categoryIcon: Record<string, React.ReactNode> = {
  pdf: <FileText className="h-4 w-4 text-rose-500" />,
  image: <Image className="h-4 w-4 text-sky-500" />,
  audio: <Music className="h-4 w-4 text-brand-cyan-dark" />,
  spreadsheet: <Table className="h-4 w-4 text-emerald-500" />,
  text: <FileText className="h-4 w-4 text-zinc-400" />,
};

export default function FilesPage() {
  const router = useRouter();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);

  useEffect(() => {
    filesService
      .list()
      .then((r) => {
        setFiles(r.items);
        setTotal(r.total);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleProcess = async (fileId: number) => {
    setProcessing(fileId);
    try {
      const job = await jobsService.process(fileId);
      toast.success(`Job #${job.id} finalizado.`);
      if (job.status === "completed") {
        router.push(`/results/${job.id}`);
      } else {
        router.push("/jobs");
      }
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Erro ao processar"));
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div>
      <Navbar title="Arquivos" subtitle={`${total} no total`} />
      <div className="p-6">
        <div className="mb-4 flex justify-end">
          <Link
            href="/upload"
            className="rounded-full bg-brand-navy px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-navy-light"
          >
            + Novo upload
          </Link>
        </div>

        {loading ? (
          <DataTable>
            <DataTableHead>
              <DataTableHeaderCell>Arquivo</DataTableHeaderCell>
              <DataTableHeaderCell>Tipo</DataTableHeaderCell>
              <DataTableHeaderCell>Tamanho</DataTableHeaderCell>
              <DataTableHeaderCell>Data</DataTableHeaderCell>
              <DataTableHeaderCell className="text-right">Ação</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              <TableRowSkeleton cols={5} />
              <TableRowSkeleton cols={5} />
            </DataTableBody>
          </DataTable>
        ) : files.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
            <EmptyState
              icon={FolderOpen}
              title="Nenhum arquivo ainda"
              description="Envie PDFs, imagens, áudio ou planilhas para começar."
              actionLabel="Fazer upload"
              actionHref="/upload"
            />
          </div>
        ) : (
          <DataTable>
            <DataTableHead>
              <DataTableHeaderCell>Arquivo</DataTableHeaderCell>
              <DataTableHeaderCell>Tipo</DataTableHeaderCell>
              <DataTableHeaderCell>Tamanho</DataTableHeaderCell>
              <DataTableHeaderCell>Data</DataTableHeaderCell>
              <DataTableHeaderCell className="text-right">Ação</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {files.map((file) => (
                <tr
                  key={file.id}
                  className="transition hover:bg-zinc-50/80"
                >
                  <td className="px-6 py-4">
                    <div className="flex max-w-xs items-center gap-3">
                      {categoryIcon[file.category] ?? (
                        <FileText className="h-4 w-4 text-zinc-400" />
                      )}
                      <span className="truncate text-sm font-medium text-zinc-800">
                        {file.original_name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                      {getCategoryLabel(file.category)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-zinc-600">
                    {formatBytes(file.size_bytes)}
                  </td>
                  <td className="px-4 py-4 text-sm text-zinc-500">
                    {formatDate(file.created_at)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleProcess(file.id)}
                      disabled={processing === file.id}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-cyan-dark hover:text-brand-navy disabled:opacity-50"
                    >
                      <Cpu className="h-3.5 w-3.5" />
                      {processing === file.id ? "…" : "Processar"}
                    </button>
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
