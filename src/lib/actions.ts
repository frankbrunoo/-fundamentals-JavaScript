"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirSessao, login as doLogin, logout as doLogout } from "./auth";
import { recomendar } from "./qualification/engine";
import type {
  ContextoOrcamento,
  EmpresaConfig,
  Modalidade,
  Orcamento,
  StatusOrcamento,
} from "./qualification/types";
import {
  atualizarOrcamento,
  criarOrcamento,
  lerStore,
  novaVersaoPrecoAluguel,
  novaVersaoPrecoVenda,
  precoAluguelVigente,
  precoVigente,
  registrarAcesso,
  salvarEmpresa,
  salvarLancamento,
  salvarTransportadora,
} from "./store";

export async function actionLogin(formData: FormData) {
  const email = String(formData.get("email") || "");
  const senha = String(formData.get("senha") || "");
  const result = await doLogin(email, senha);
  if (!result.ok) redirect("/login?erro=1");
  redirect("/");
}

export async function actionLogout() {
  await doLogout();
  redirect("/login");
}

export async function actionSalvarOrcamento(input: {
  cliente: Orcamento["cliente"];
  contexto: ContextoOrcamento;
  observacoes: string;
  origem?: Orcamento["origem"];
}) {
  const sessao = await exigirSessao();
  const store = lerStore();
  const rec = recomendar(input.contexto, store.produtos, store.empresa);
  const modalidade: Modalidade =
    input.contexto.modalidade ||
    (input.contexto.frequenciaUso === "esporadico" ? "aluguel" : "venda");

  const itens = rec.unidades.map((u) => {
    const preco =
      modalidade === "aluguel"
        ? precoAluguelVigente(u.produtoId, "mensal", store)?.preco ?? null
        : precoVigente(u.produtoId, store)?.preco_vista ?? null;
    return {
      produtoId: u.produtoId,
      nome: u.nome,
      quantidade: u.quantidade,
      precoUnitario: preco,
      papel: u.papel,
      modalidade,
    };
  });

  const valorTotal = itens.every((i) => i.precoUnitario != null)
    ? itens.reduce((s, i) => s + (i.precoUnitario || 0) * i.quantidade, 0)
    : null;

  const orcamento = criarOrcamento({
    status: "aberto",
    origem: input.origem || "manual",
    cliente: input.cliente,
    contexto: input.contexto,
    recomendacao: rec,
    itens,
    modalidade,
    valorTotal,
    observacoes: input.observacoes,
    createdBy: sessao.email,
    enviadoEm: null,
  });

  registrarAcesso({
    userId: sessao.id,
    email: sessao.email,
    acao: "criar_orcamento",
    recurso: orcamento.numero,
    ip: null,
  });

  revalidatePath("/orcamentos");
  redirect(`/orcamentos/${orcamento.id}`);
}

export async function actionStatusOrcamento(id: string, status: StatusOrcamento) {
  const sessao = await exigirSessao();
  const atual = atualizarOrcamento(id, {
    status,
    enviadoEm: status === "enviado" ? new Date().toISOString() : undefined,
  });
  if (atual && status === "aprovado" && atual.valorTotal) {
    salvarLancamento({
      tipo: "entrada",
      categoria: "orcamento",
      descricao: `Orçamento ${atual.numero} aprovado`,
      valor: atual.valorTotal,
      previstoEm: new Date().toISOString().slice(0, 10),
      confirmadoEm: null,
      orcamentoId: atual.id,
    });
  }
  registrarAcesso({
    userId: sessao.id,
    email: sessao.email,
    acao: `status_${status}`,
    recurso: id,
    ip: null,
  });
  revalidatePath(`/orcamentos/${id}`);
  revalidatePath("/orcamentos");
  revalidatePath("/financeiro");
}

export async function actionSalvarEmpresa(empresa: EmpresaConfig) {
  const sessao = await exigirSessao();
  salvarEmpresa(empresa);
  registrarAcesso({
    userId: sessao.id,
    email: sessao.email,
    acao: "atualizar_empresa",
    recurso: "configuracoes",
    ip: null,
  });
  revalidatePath("/configuracoes");
}

export async function actionNovaVersaoPreco(formData: FormData) {
  const sessao = await exigirSessao();
  const produtoId = String(formData.get("produtoId") || "");
  const tipo = String(formData.get("tipo") || "venda");
  const vigenteDe = String(formData.get("vigenteDe") || new Date().toISOString().slice(0, 10));
  const precoVista = Number(formData.get("precoVista") || 0) || null;
  const origemPdf = String(formData.get("arquivoPdf") || "") || null;

  if (tipo === "aluguel") {
    novaVersaoPrecoAluguel({
      produto_id: produtoId,
      vigente_de: vigenteDe,
      vigente_ate: null,
      periodo: "mensal",
      preco: precoVista,
      origem: "pdf_mensal",
      arquivo_pdf: origemPdf,
    });
  } else {
    novaVersaoPrecoVenda({
      produto_id: produtoId,
      vigente_de: vigenteDe,
      vigente_ate: null,
      preco_vista: precoVista,
      preco_parcelado: Number(formData.get("precoParcelado") || 0) || null,
      parcelas: Number(formData.get("parcelas") || 10) || 10,
      origem: "pdf_mensal",
      arquivo_pdf: origemPdf,
      observacao: "Nova versão a partir de PDF mensal",
    });
  }

  registrarAcesso({
    userId: sessao.id,
    email: sessao.email,
    acao: "versionar_preco",
    recurso: produtoId,
    ip: null,
  });
  revalidatePath("/produtos");
}

export async function actionTransportadora(formData: FormData) {
  await exigirSessao();
  salvarTransportadora({
    nome: String(formData.get("nome") || ""),
    whatsapp: String(formData.get("whatsapp") || ""),
    ativo: true,
  });
  revalidatePath("/transportadoras");
}
