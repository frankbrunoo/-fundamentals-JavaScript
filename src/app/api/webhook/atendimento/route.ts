import { NextResponse } from "next/server";
import { recomendar } from "@/lib/qualification/engine";
import { criarOrcamento, lerStore, registrarAcesso } from "@/lib/store";

export async function POST(req: Request) {
  const secret = req.headers.get("x-webhook-secret");
  if (!process.env.WEBHOOK_SECRET || secret !== process.env.WEBHOOK_SECRET) {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const body = (await req.json()) as {
    cnpj?: string;
    razaoSocial?: string;
    nomeFantasia?: string;
    responsavel?: string;
    email?: string;
    telefone?: string;
    endereco?: string;
    municipio?: string;
    uf?: string;
    cep?: string;
    areaM2?: number;
    observacoes?: string;
  };

  const store = lerStore();
  const contexto = { areaM2: body.areaM2 };
  const rec = recomendar(contexto, store.produtos, store.empresa);

  const orcamento = criarOrcamento({
    status: "aberto",
    origem: "webhook_atendimento",
    cliente: {
      id: crypto.randomUUID(),
      cnpj: body.cnpj || "",
      razaoSocial: body.razaoSocial || "",
      nomeFantasia: body.nomeFantasia || body.razaoSocial || "Cliente (atendimento)",
      responsavel: body.responsavel || "",
      email: body.email || "",
      telefone: body.telefone || "",
      endereco: body.endereco || "",
      municipio: body.municipio || "",
      uf: body.uf || "",
      cep: body.cep || "",
    },
    contexto,
    recomendacao: rec,
    itens: [],
    modalidade: "venda",
    valorTotal: null,
    observacoes: body.observacoes || "Gerado automaticamente ao finalizar atendimento.",
    createdBy: "webhook",
    enviadoEm: null,
  });

  registrarAcesso({
    userId: "webhook",
    email: "webhook",
    acao: "webhook_atendimento",
    recurso: orcamento.numero,
    ip: null,
  });

  return NextResponse.json({ ok: true, id: orcamento.id, numero: orcamento.numero });
}
