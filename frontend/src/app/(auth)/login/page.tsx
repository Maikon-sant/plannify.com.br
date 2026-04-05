"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/api";
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";

const schema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Senha obrigatória"),
});

type FormData = z.infer<typeof schema>;

function FieldShell({
  children,
  error,
}: {
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div>
      <div className="group flex overflow-hidden rounded-sm border border-slate-300 bg-white transition-colors focus-within:border-brand-navy">
        <div
          className="w-[3px] shrink-0 bg-brand-cyan opacity-0 transition-opacity group-focus-within:opacity-100"
          aria-hidden
        />
        {children}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("plannify_remember_email") : null;
    if (saved) {
      setValue("email", saved);
      setRemember(true);
    }
  }, [setValue]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const token = await authService.login(data);
      authService.saveSession(token);
      if (remember && typeof window !== "undefined") {
        localStorage.setItem("plannify_remember_email", data.email);
      } else {
        localStorage.removeItem("plannify_remember_email");
      }
      toast.success(`Bem-vindo, ${token.user.name}!`);
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Erro ao fazer login"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      {/* Painel marca — sólido, sem gradiente */}
      <aside className="relative flex min-h-[280px] shrink-0 flex-col bg-brand-navy text-white lg:min-h-screen lg:w-[42%] lg:max-w-xl">
        <div className="flex flex-1 flex-col items-start justify-center px-6 py-10 text-left lg:px-10 lg:py-12">
          <Link
            href="/"
            className="outline-none transition-opacity hover:opacity-95 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
            aria-label="Plannify — início"
          >
            <span className="text-3xl font-semibold leading-tight tracking-tight text-white lg:text-4xl">
              Plannify
            </span>
          </Link>

          <div className="mt-8 w-full max-w-md">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-white lg:text-3xl">
              Olá, bem-vindo!
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/85">
              Acesse o painel para enviar documentos, acompanhar processamentos e exportar dados
              estruturados para o seu fluxo corporativo.
            </p>
          </div>
        </div>

        <div className="shrink-0 px-6 pb-8 text-left lg:px-10">
          <Link
            href="/"
            className="text-xs font-medium text-white/75 underline-offset-2 transition-colors hover:text-white hover:underline"
          >
            ← Voltar ao site
          </Link>
        </div>
      </aside>

      {/* Formulário */}
      <div className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-[400px]">
          <h2 className="text-lg font-semibold text-brand-navy">Entrar</h2>
          <p className="mt-1 text-xs text-slate-600">Use seu e-mail corporativo e senha.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-brand-navy">
                E-mail
              </label>
              <FieldShell error={errors.email?.message}>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="nome@empresa.com"
                  className="w-full flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                  {...register("email")}
                />
              </FieldShell>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-brand-navy">
                Senha
              </label>
              <FieldShell error={errors.password?.message}>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                  {...register("password")}
                />
              </FieldShell>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-brand-navy">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-3.5 w-3.5 rounded-sm border-slate-400 text-brand-navy focus:ring-brand-navy"
                />
                Manter conectado
              </label>
              <button
                type="button"
                className="text-xs font-medium text-brand-navy hover:underline"
                onClick={() => toast.info("Recuperação de senha em breve. Contate o administrador.")}
              >
                Esqueceu a senha?
              </button>
            </div>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-sm border border-brand-navy bg-brand-navy py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-navy-light disabled:opacity-50"
              >
                {loading ? "Entrando…" : "Entrar"}
              </button>
              <Link
                href="/register"
                className="flex flex-1 items-center justify-center rounded-sm border border-brand-navy bg-white py-2.5 text-center text-sm font-medium text-brand-navy transition-colors hover:bg-slate-50"
              >
                Cadastrar
              </Link>
            </div>
          </form>

          <div className="mt-10 border-t border-slate-200 pt-6">
            <p className="text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Acompanhe
            </p>
            <div className="mt-3 flex justify-center gap-4">
              <a
                href="#"
                className="text-brand-navy/70 transition-colors hover:text-brand-navy"
                aria-label="Facebook"
                onClick={(e) => e.preventDefault()}
              >
                <Facebook className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a
                href="#"
                className="text-brand-navy/70 transition-colors hover:text-brand-navy"
                aria-label="Twitter"
                onClick={(e) => e.preventDefault()}
              >
                <Twitter className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a
                href="#"
                className="text-brand-navy/70 transition-colors hover:text-brand-navy"
                aria-label="Instagram"
                onClick={(e) => e.preventDefault()}
              >
                <Instagram className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a
                href="#"
                className="text-brand-navy/70 transition-colors hover:text-brand-navy"
                aria-label="LinkedIn"
                onClick={(e) => e.preventDefault()}
              >
                <Linkedin className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
