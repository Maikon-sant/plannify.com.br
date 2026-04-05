"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, X, CheckCircle } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

interface UploadDropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSizeMB?: number;
  selectedFile?: File | null;
  onClear?: () => void;
}

const DEFAULT_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,.gif,.bmp,.mp3,.wav,.m4a,.ogg,.xlsx,.xls,.csv,.txt,.md";

export function UploadDropzone({
  onFileSelect,
  accept = DEFAULT_ACCEPT,
  maxSizeMB = 25,
  selectedFile,
  onClear,
}: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validate = (file: File): string | null => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `Arquivo muito grande. Máximo: ${maxSizeMB}MB`;
    }
    return null;
  };

  const handleFile = (file: File) => {
    const err = validate(file);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onFileSelect(file);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  if (selectedFile) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="font-medium text-zinc-900">{selectedFile.name}</p>
            <p className="text-sm text-zinc-500">{formatBytes(selectedFile.size)}</p>
          </div>
        </div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600"
            aria-label="Remover arquivo"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "group cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-200",
          dragging
            ? "border-brand-cyan bg-brand-cyan/15 scale-[1.01]"
            : "border-zinc-300 bg-zinc-50/50 hover:border-brand-cyan/60 hover:bg-white"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={onInputChange}
        />
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-zinc-200/80 transition group-hover:ring-brand-cyan/40">
          <Upload className="h-7 w-7 text-zinc-400 transition group-hover:text-brand-cyan-dark" />
        </div>
        <p className="font-medium text-zinc-800">
          Solte o arquivo aqui ou clique para escolher
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          PDF, imagens, áudio, planilhas ou texto · até {maxSizeMB}MB
        </p>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  );
}
