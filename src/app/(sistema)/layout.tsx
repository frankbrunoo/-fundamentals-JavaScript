import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { getSessao } from "@/lib/auth";

export default async function SistemaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  return <AppShell nome={sessao.nome}>{children}</AppShell>;
}
