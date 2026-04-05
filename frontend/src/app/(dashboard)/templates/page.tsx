"use client";

import { useEffect, useState } from "react";
import api, { getApiErrorMessage } from "@/lib/api";
import { Template } from "@/types";
import { Navbar } from "@/components/layout/Navbar";
import { EmptyState } from "@/components/ui/EmptyState";
import { FileText, CheckCircle } from "lucide-react";

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ items: Template[] }>("/templates")
      .then((r) => {
        if (!cancelled) setTemplates(r.data.items ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Não foi possível carregar os templates."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <Navbar title="Templates" subtitle="Modelos de referência do sistema" />
      <div className="p-6">
        <p className="mb-6 text-sm text-zinc-600">
          Combinações de entrada e regras pensadas para documentos comuns.
        </p>

        {loading ? (
          <div className="py-16 text-center text-zinc-500">Carregando…</div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-5 py-8 text-center text-sm text-rose-900">
            {error}
          </div>
        ) : templates.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
            <EmptyState
              icon={FileText}
              title="Nenhum template listado"
              description="Verifique se o backend está rodando e as migrações foram aplicadas."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => {
              const inputTypes: string[] = template.input_types_json
                ? JSON.parse(template.input_types_json)
                : [];
              return (
                <div
                  key={template.id}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm transition hover:border-brand-cyan/30 hover:shadow-md"
                >
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-cyan/10">
                      <FileText className="h-5 w-5 text-brand-cyan-dark" />
                    </div>
                    {template.is_system && (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
                        <CheckCircle className="h-3 w-3" />
                        Sistema
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-zinc-900">{template.name}</h3>
                  {template.description && (
                    <p className="mt-1 text-sm text-zinc-500">{template.description}</p>
                  )}
                  {inputTypes.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {inputTypes.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
