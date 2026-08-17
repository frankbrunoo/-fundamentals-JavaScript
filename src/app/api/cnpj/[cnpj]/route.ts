import { NextResponse } from "next/server";
import { getSessao } from "@/lib/auth";
import { somenteDigitos } from "@/lib/format";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ cnpj: string }> },
) {
  const sessao = await getSessao();
  if (!sessao) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });

  const { cnpj } = await ctx.params;
  const digits = somenteDigitos(cnpj);
  if (digits.length !== 14) {
    return NextResponse.json({ erro: "CNPJ inválido" }, { status: 400 });
  }

  const res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digits}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) {
    return NextResponse.json({ erro: "CNPJ não encontrado" }, { status: 404 });
  }
  const data = (await res.json()) as {
    razao_social?: string;
    nome_fantasia?: string;
    logradouro?: string;
    numero?: string;
    bairro?: string;
    municipio?: string;
    uf?: string;
    cep?: string;
    ddd_telefone_1?: string;
    email?: string;
  };

  return NextResponse.json({
    razaoSocial: data.razao_social || "",
    nomeFantasia: data.nome_fantasia || "",
    endereco: [data.logradouro, data.numero, data.bairro].filter(Boolean).join(", "),
    municipio: data.municipio || "",
    uf: data.uf || "",
    cep: data.cep || "",
    telefone: data.ddd_telefone_1 || "",
    email: data.email || "",
  });
}
