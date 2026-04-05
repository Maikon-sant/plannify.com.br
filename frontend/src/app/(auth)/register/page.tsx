"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2, "Nome muito curto"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Senhas não coincidem",
  path: ["confirm_password"],
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const token = await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      authService.saveSession(token);
      toast.success("Conta criada com sucesso!");
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Erro ao criar conta"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-0.5 text-lg font-semibold text-brand-navy">Cadastro</h1>
      <p className="mb-5 text-xs text-slate-600">Criação de usuário no sistema</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Nome</label>
          <input
            {...register("name")}
            placeholder="Nome completo"
            className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">E-mail</label>
          <input
            {...register("email")}
            type="email"
            placeholder="seu@email.com"
            className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Senha</label>
          <input
            {...register("password")}
            type="password"
            placeholder="Mínimo 6 caracteres"
            className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
          />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Confirmar senha</label>
          <input
            {...register("confirm_password")}
            type="password"
            placeholder="Repita a senha"
            className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
          />
          {errors.confirm_password && (
            <p className="mt-1 text-xs text-red-600">{errors.confirm_password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-sm border border-brand-navy bg-brand-navy py-2 text-sm font-medium text-white transition-colors hover:bg-brand-navy-light disabled:opacity-50"
        >
          {loading ? "Salvando…" : "Criar conta"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-600">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-brand-navy hover:underline">
          Entrar
        </Link>
      </p>
      </div>
    </div>
  );
}
