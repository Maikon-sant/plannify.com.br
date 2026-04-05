import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    pdf: "PDF",
    image: "Imagem",
    audio: "Áudio",
    spreadsheet: "Planilha",
    text: "Texto",
  };
  return labels[category] ?? category;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: "bg-amber-50 text-amber-900 ring-1 ring-amber-200/80",
    processing: "bg-brand-cyan/10 text-brand-navy ring-1 ring-brand-cyan/25",
    completed: "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200/80",
    failed: "bg-rose-50 text-rose-900 ring-1 ring-rose-200/80",
  };
  return colors[status] ?? "bg-zinc-100 text-zinc-800 ring-1 ring-zinc-200/80";
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: "Pendente",
    processing: "Processando",
    completed: "Concluído",
    failed: "Falhou",
  };
  return labels[status] ?? status;
}
