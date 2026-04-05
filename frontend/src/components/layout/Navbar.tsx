"use client";

import { useAuth } from "@/hooks/useAuth";

interface NavbarProps {
  title: string;
  subtitle?: string;
}

export function Navbar({ title, subtitle }: NavbarProps) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-brand-navy">{title}</h1>
          {subtitle && (
            <p className="text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-600 sm:inline">
            <span className="text-slate-400">Olá,</span>{" "}
            <span className="font-medium text-brand-navy">{user?.name}</span>
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-cyan/15 text-sm font-semibold text-brand-cyan-dark ring-2 ring-brand-cyan/30">
            {user?.name?.[0]?.toUpperCase() ?? "U"}
          </div>
        </div>
      </div>
    </header>
  );
}
