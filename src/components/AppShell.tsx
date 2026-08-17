"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Truck,
  Wallet,
} from "lucide-react";
import { actionLogout } from "@/lib/actions";

const links = [
  { href: "/", label: "Painel", icon: LayoutDashboard },
  { href: "/produtos", label: "Produtos", icon: Boxes },
  { href: "/orcamentos", label: "Orçamentos", icon: FileText },
  { href: "/financeiro", label: "Financeiro", icon: Wallet },
  { href: "/transportadoras", label: "Frete", icon: Truck },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function AppShell({
  nome,
  children,
}: {
  nome: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-navy text-white">
        <div className="px-5 py-6">
          <p className="text-[11px] uppercase tracking-[0.18em] text-cyan">Representação</p>
          <h1 className="text-xl font-semibold">TopClima</h1>
        </div>
        <nav className="px-3 pb-6 space-y-1">
          {links.map((l) => {
            const ativo = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                  ativo ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5"
                }`}
              >
                <Icon size={16} />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <form action={actionLogout} className="px-3 pb-6">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/60 hover:bg-white/5">
            <LogOut size={16} />
            Sair
          </button>
        </form>
      </aside>
      <div>
        <header className="flex items-center justify-between border-b border-[#d7e2ea] bg-white px-6 py-4">
          <p className="text-sm text-[#5b6b78]">Sistema de gestão</p>
          <p className="text-sm font-medium">{nome}</p>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
