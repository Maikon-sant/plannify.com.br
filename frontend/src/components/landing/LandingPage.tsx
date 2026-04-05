"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Mic,
  Sparkles,
  Zap,
} from "lucide-react";
import { authService } from "@/services/auth.service";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";

const steps = [
  { title: "Envie", desc: "PDF, foto, áudio ou planilha — um clique." },
  { title: "Processa", desc: "Extração + IA local organiza campos e tabelas." },
  { title: "Exporta", desc: "JSON, CSV, XML ou XLSX prontos para usar." },
];

const cases = [
  { icon: FileText, label: "Notas e boletos", hint: "Campos e totais limpos" },
  { icon: FileText, label: "Contratos", hint: "Cláusulas e partes identificadas" },
  { icon: FileSpreadsheet, label: "Planilhas bagunçadas", hint: "Colunas alinhadas" },
  { icon: ImageIcon, label: "Scan e fotos", hint: "OCR com revisão estruturada" },
  { icon: Mic, label: "Reuniões em áudio", hint: "Transcrição + resumo" },
];

const benefits = [
  { icon: Zap, title: "Menos tempo em cópia manual", text: "Foco no que importa, não em digitar de novo." },
  { icon: FileText, title: "Dados no mesmo formato", text: "Padronize entradas diferentes numa saída única." },
  { icon: Sparkles, title: "IA no seu ambiente", text: "Fluxo pensado para rodar localmente com Ollama." },
];

export function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setMounted(true);
    setLoggedIn(authService.isAuthenticated());
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-800 antialiased">
      <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo width={168} height={50} priority href="/" />
          <nav className="flex items-center gap-2 sm:gap-3">
            {mounted && loggedIn && (
              <Link
                href="/dashboard"
                className="hidden text-sm font-medium text-brand-navy/80 hover:text-brand-navy sm:inline"
              >
                Abrir painel
              </Link>
            )}
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-medium text-brand-navy/80 transition hover:bg-slate-100 hover:text-brand-navy"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-brand-navy px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-navy-light"
            >
              Criar conta
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-slate-200/60 bg-brand-gradient-soft">
          <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-brand-cyan/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 top-40 h-72 w-72 rounded-full bg-brand-navy/10 blur-3xl" />

          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 lg:grid-cols-2 lg:items-center lg:py-28">
            <div
              className={cn(
                "transition-all duration-700",
                mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              )}
            >
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-cyan/35 bg-white/80 px-3 py-1 text-xs font-medium text-brand-navy shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-brand-cyan-dark" />
                Estruturação inteligente de dados
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-brand-navy sm:text-5xl sm:leading-[1.1]">
                Transforme qualquer dado desorganizado em informação estruturada
              </h1>
              <p className="mt-5 max-w-lg text-lg text-slate-600">
                Envie arquivos como vieram: a plataforma extrai, classifica e devolve tabelas e JSON prontos para o seu fluxo — sem fricção.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-cyan px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-cyan/25 transition hover:bg-brand-cyan-dark"
                >
                  Testar agora
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-brand-navy shadow-sm transition hover:border-brand-cyan/40 hover:bg-slate-50"
                >
                  Já tenho conta
                </Link>
              </div>
            </div>

            <div
              className={cn(
                "relative transition-all delay-150 duration-700",
                mounted ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              )}
            >
              <div className="rounded-2xl border border-slate-200/80 bg-white p-1 shadow-2xl shadow-brand-navy/10 ring-1 ring-slate-200/50">
                <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                  <div className="flex gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-red-400/80" />
                    <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="ml-2 text-xs text-slate-400">plannify — resultado</span>
                </div>
                <div className="grid gap-3 p-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Tabela</p>
                    <div className="mt-3 space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex gap-2">
                          <div
                            className="h-2 flex-1 rounded bg-slate-200"
                            style={{ width: `${40 + i * 15}%` }}
                          />
                          <div className="h-2 w-12 rounded bg-brand-cyan/40" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-brand-navy p-4 font-mono text-[10px] leading-relaxed text-emerald-300/95">
                    {`{\n  "document_type": "invoice",\n  "total": "1.240,00",\n  "items": [...]\n}`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200/60 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-semibold tracking-tight text-brand-navy sm:text-3xl">
              Como funciona
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-slate-600">
              Três passos. Nada de configuração infinita.
            </p>
            <div className="mt-14 grid gap-8 sm:grid-cols-3">
              {steps.map((s, i) => (
                <div
                  key={s.title}
                  className="relative rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 text-center transition hover:shadow-md"
                >
                  <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-cyan/15 text-sm font-bold text-brand-navy ring-1 ring-brand-cyan/25">
                    {i + 1}
                  </div>
                  <h3 className="font-semibold text-brand-navy">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200/60 bg-slate-50/50 py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-semibold tracking-tight text-brand-navy sm:text-3xl">
              Onde encaixa no seu dia
            </h2>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cases.map((c) => (
                <div
                  key={c.label}
                  className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-brand-cyan/35 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-cyan/10 text-brand-navy">
                    <c.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-brand-navy">{c.label}</p>
                    <p className="mt-1 text-sm text-slate-500">{c.hint}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200/60 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-semibold tracking-tight text-brand-navy sm:text-3xl">
              Por que usar
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {benefits.map((b) => (
                <div key={b.title} className="flex flex-col rounded-2xl border border-transparent p-2">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cyan/10 text-brand-cyan-dark">
                    <b.icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-brand-navy">{b.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-gradient py-20 text-white">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Comece gratuitamente
            </h2>
            <p className="mt-4 text-white/85">
              Crie uma conta, envie um arquivo e veja o resultado estruturado em minutos.
            </p>
            <ul className="mx-auto mt-8 flex flex-col items-center gap-3 text-sm text-white/90">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-200" /> Upload simples e rastreável
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-200" /> Exportação em vários formatos
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-200" /> Pensado para uso profissional
              </li>
            </ul>
            <Link
              href="/register"
              className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-brand-navy shadow-xl transition hover:bg-slate-100"
            >
              Criar minha conta
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-8">
            <Logo width={140} height={42} href={null} className="opacity-95" />
            <span className="text-sm text-slate-400">
              © {new Date().getFullYear()} Plannify
            </span>
          </div>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="/login" className="hover:text-brand-navy">
              Entrar
            </Link>
            <Link href="/register" className="hover:text-brand-navy">
              Cadastro
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
