"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { filesService } from "@/services/files.service";
import { jobsService } from "@/services/jobs.service";
import { UploadDropzone } from "@/components/shared/UploadDropzone";
import { Navbar } from "@/components/layout/Navbar";
import { Card } from "@/components/ui/Card";
import { FileItem } from "@/types";
import { Cpu, CheckCircle, Upload } from "lucide-react";
import { getCategoryLabel } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";

type UploadStep = "select" | "uploaded" | "processing" | "done";

const stepLabels = ["Arquivo", "Envio", "Processar", "Pronto"];

export default function UploadPage() {
  const router = useRouter();
  const [step, setStep] = useState<UploadStep>("select");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedFile, setUploadedFile] = useState<FileItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [jobId, setJobId] = useState<number | null>(null);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const result = await filesService.upload(selectedFile);
      setUploadedFile(result);
      setStep("uploaded");
      toast.success("Arquivo recebido.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Erro ao enviar arquivo"));
    } finally {
      setUploading(false);
    }
  };

  const handleProcess = async () => {
    if (!uploadedFile) return;
    setProcessing(true);
    setStep("processing");
    try {
      const job = await jobsService.process(uploadedFile.id);
      setJobId(job.id);
      setStep("done");
      toast.success("Processamento concluído.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Erro ao processar arquivo"));
      setStep("uploaded");
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setStep("select");
    setSelectedFile(null);
    setUploadedFile(null);
    setJobId(null);
  };

  const stepIndex = ["select", "uploaded", "processing", "done"].indexOf(step);

  return (
    <div>
      <Navbar title="Upload" subtitle="Envie e processe em poucos passos" />
      <div className="mx-auto max-w-2xl p-6">
        <div className="mb-10 flex items-center justify-between gap-2">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                  i <= stepIndex
                    ? "bg-brand-cyan text-white shadow-md shadow-brand-cyan/30"
                    : "bg-zinc-200 text-zinc-500"
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`hidden text-xs font-medium sm:inline ${
                  i <= stepIndex ? "text-zinc-800" : "text-zinc-400"
                }`}
              >
                {label}
              </span>
              {i < 3 && <div className="hidden h-px flex-1 bg-zinc-200 sm:block" />}
            </div>
          ))}
        </div>

        <Card>
          {(step === "select" || step === "uploaded") && (
            <div className="space-y-6">
              <UploadDropzone
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
                onClear={handleReset}
              />

              {step === "select" && selectedFile && (
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-zinc-800 disabled:opacity-60"
                >
                  <Upload className="h-4 w-4" />
                  {uploading ? "Enviando…" : "Enviar arquivo"}
                </button>
              )}

              {step === "uploaded" && uploadedFile && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3">
                    <p className="text-sm font-medium text-emerald-900">Arquivo no servidor</p>
                    <p className="mt-1 text-xs text-emerald-800/90">
                      Tipo detectado:{" "}
                      <strong>{getCategoryLabel(uploadedFile.category)}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleProcess}
                    disabled={processing}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-cyan py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-cyan/25 transition hover:bg-brand-cyan-dark disabled:opacity-60"
                  >
                    <Cpu className="h-4 w-4" />
                    Processar com IA
                  </button>
                </div>
              )}
            </div>
          )}

          {step === "processing" && (
            <div className="py-12 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-cyan/15">
                <Cpu className="h-8 w-8 animate-pulse text-brand-cyan-dark" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-900">Processando…</h3>
              <p className="mt-2 text-sm text-zinc-600">
                Extração e estruturação com Ollama (local).
              </p>
              <p className="mt-3 text-xs text-zinc-500">
                PDFs escaneados podem levar alguns minutos (OCR + modelo).
              </p>
              <div className="mx-auto mt-8 h-1.5 max-w-xs overflow-hidden rounded-full bg-zinc-200">
                <div className="h-full w-2/5 animate-pulse rounded-full bg-brand-cyan" />
              </div>
            </div>
          )}

          {step === "done" && jobId && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
                <CheckCircle className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-900">Pronto</h3>
              <p className="mt-2 text-sm text-zinc-600">
                Dados estruturados disponíveis para revisão e exportação.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push(`/results/${jobId}`)}
                  className="rounded-full bg-brand-cyan px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-brand-cyan-dark"
                >
                  Ver resultado
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-full border border-zinc-300 bg-white px-6 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
                >
                  Novo upload
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
