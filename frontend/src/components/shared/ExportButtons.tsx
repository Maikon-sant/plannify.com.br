"use client";

import { useState } from "react";
import { Download, FileJson, FileSpreadsheet, FileCode, Table } from "lucide-react";
import { toast } from "sonner";
import { outputsService } from "@/services/outputs.service";
import { getApiErrorMessage } from "@/lib/api";

interface ExportButtonsProps {
  jobId: number;
}

const formats = [
  { id: "json", label: "JSON", icon: FileJson, color: "text-yellow-600" },
  { id: "csv", label: "CSV", icon: Table, color: "text-green-600" },
  { id: "xml", label: "XML", icon: FileCode, color: "text-blue-600" },
  { id: "xlsx", label: "XLSX", icon: FileSpreadsheet, color: "text-emerald-600" },
];

export function ExportButtons({ jobId }: ExportButtonsProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleExport = async (format: string) => {
    setLoading(format);
    try {
      const result = await outputsService.export(jobId, format);
      toast.success(`Exportando ${format.toUpperCase()}...`);
      await outputsService.download(result.filename);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Erro ao exportar"));
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {formats.map(({ id, label, icon: Icon, color }) => (
        <button
          key={id}
          onClick={() => handleExport(id)}
          disabled={loading === id}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-700 transition-colors disabled:opacity-50"
        >
          <Icon className={`w-4 h-4 ${color}`} />
          {loading === id ? "..." : `Exportar ${label}`}
        </button>
      ))}
    </div>
  );
}
