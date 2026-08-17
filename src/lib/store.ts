import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { criptografar, descriptografar, hashSenha } from "./crypto";
import { proximoNumero } from "./format";
import { PRECOS_VENDA_SEED, PRODUTOS_SEED } from "./qualification/seed";
import type {
  AccessLog,
  AppStore,
  Cliente,
  EmpresaConfig,
  LancamentoFinanceiro,
  Orcamento,
  PrecoAluguel,
  PrecoVenda,
  Transportadora,
  Usuario,
} from "./qualification/types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function empresaPadrao(): EmpresaConfig {
  return {
    nomeFantasia: process.env.EMPRESA_NOME_FANTASIA || "Representação TopClima",
    razaoSocial: "Representação TopClima",
    representante: process.env.EMPRESA_REPRESENTANTE || "Frank Bruno",
    email: process.env.EMPRESA_EMAIL || "frankbrunoc@gmail.com",
    telefone: process.env.EMPRESA_TELEFONE || "",
    endereco: "",
    incluirExaustoresAreasGrandes: false,
    areaLimiteExaustorM2: 500,
  };
}

function adminSeed(): Usuario {
  const email = process.env.AUTH_EMAIL || "admin@topclima.local";
  const senha = process.env.AUTH_PASSWORD || "topclima";
  return {
    id: "user-admin",
    email,
    nome: process.env.EMPRESA_REPRESENTANTE || "Administrador",
    role: "admin",
    passwordHash: hashSenha(senha, "seed-salt-topclima"),
    ativo: true,
  };
}

function storeVazio(): AppStore {
  return {
    empresa: empresaPadrao(),
    produtos: PRODUTOS_SEED,
    precosVenda: PRECOS_VENDA_SEED,
    precosAluguel: [],
    orcamentos: [],
    accessLogs: [],
    transportadoras: [],
    cotacoesFrete: [],
    lancamentos: [],
    usuarios: [adminSeed()],
    sequenciaOrcamento: 1,
  };
}

function garantirStore(): AppStore {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(STORE_PATH)) {
    const inicial = storeVazio();
    writeFileSync(STORE_PATH, JSON.stringify(inicial, null, 2));
    return inicial;
  }
  const raw = JSON.parse(readFileSync(STORE_PATH, "utf8")) as AppStore;
  if (!raw.produtos?.length) raw.produtos = PRODUTOS_SEED;
  if (!raw.precosVenda?.length) raw.precosVenda = PRECOS_VENDA_SEED;
  if (!raw.usuarios?.length) raw.usuarios = [adminSeed()];
  if (!raw.empresa) raw.empresa = empresaPadrao();
  return raw;
}

function salvar(store: AppStore) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function clienteParaDisco(cliente: Cliente): Cliente {
  return {
    ...cliente,
    cnpj: criptografar(cliente.cnpj),
    razaoSocial: criptografar(cliente.razaoSocial),
    responsavel: criptografar(cliente.responsavel),
    email: criptografar(cliente.email),
    telefone: criptografar(cliente.telefone),
    endereco: criptografar(cliente.endereco),
  };
}

function clienteDaMemoria(cliente: Cliente): Cliente {
  return {
    ...cliente,
    cnpj: descriptografar(cliente.cnpj),
    razaoSocial: descriptografar(cliente.razaoSocial),
    responsavel: descriptografar(cliente.responsavel),
    email: descriptografar(cliente.email),
    telefone: descriptografar(cliente.telefone),
    endereco: descriptografar(cliente.endereco),
  };
}

export function lerStore(): AppStore {
  const store = garantirStore();
  return {
    ...store,
    orcamentos: store.orcamentos.map((o) => ({
      ...o,
      cliente: clienteDaMemoria(o.cliente),
    })),
  };
}

export function precoVigente(produtoId: string, store = lerStore()): PrecoVenda | undefined {
  return store.precosVenda
    .filter((p) => p.produto_id === produtoId && p.vigente_ate == null)
    .sort((a, b) => b.versao - a.versao)[0];
}

export function precoAluguelVigente(
  produtoId: string,
  periodo: PrecoAluguel["periodo"],
  store = lerStore(),
): PrecoAluguel | undefined {
  return store.precosAluguel
    .filter((p) => p.produto_id === produtoId && p.periodo === periodo && p.vigente_ate == null)
    .sort((a, b) => b.versao - a.versao)[0];
}

export function registrarAcesso(log: Omit<AccessLog, "id" | "createdAt">) {
  const store = garantirStore();
  store.accessLogs.unshift({
    ...log,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  });
  store.accessLogs = store.accessLogs.slice(0, 500);
  salvar(store);
}

export function salvarEmpresa(empresa: EmpresaConfig) {
  const store = garantirStore();
  store.empresa = empresa;
  salvar(store);
}

export function criarOrcamento(
  input: Omit<Orcamento, "id" | "numero" | "createdAt" | "updatedAt">,
): Orcamento {
  const store = garantirStore();
  const orcamento: Orcamento = {
    ...input,
    id: randomUUID(),
    numero: proximoNumero(store.sequenciaOrcamento),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    cliente: input.cliente,
  };
  store.sequenciaOrcamento += 1;
  store.orcamentos.unshift({
    ...orcamento,
    cliente: clienteParaDisco(orcamento.cliente),
  });
  salvar(store);
  return orcamento;
}

export function atualizarOrcamento(id: string, patch: Partial<Orcamento>): Orcamento | null {
  const store = garantirStore();
  const idx = store.orcamentos.findIndex((o) => o.id === id);
  if (idx < 0) return null;
  const atual = {
    ...store.orcamentos[idx],
    cliente: clienteDaMemoria(store.orcamentos[idx].cliente),
  };
  const next: Orcamento = {
    ...atual,
    ...patch,
    id,
    updatedAt: new Date().toISOString(),
    cliente: patch.cliente ?? atual.cliente,
  };
  store.orcamentos[idx] = {
    ...next,
    cliente: clienteParaDisco(next.cliente),
  };
  salvar(store);
  return next;
}

export function novaVersaoPrecoVenda(entrada: Omit<PrecoVenda, "id" | "versao" | "created_at">) {
  const store = garantirStore();
  const anteriores = store.precosVenda.filter((p) => p.produto_id === entrada.produto_id);
  const versao = (anteriores.reduce((m, p) => Math.max(m, p.versao), 0) || 0) + 1;
  for (const p of anteriores) {
    if (!p.vigente_ate) p.vigente_ate = entrada.vigente_de;
  }
  store.precosVenda.push({
    ...entrada,
    id: randomUUID(),
    versao,
    created_at: new Date().toISOString(),
  });
  salvar(store);
}

export function novaVersaoPrecoAluguel(entrada: Omit<PrecoAluguel, "id" | "versao" | "created_at">) {
  const store = garantirStore();
  const anteriores = store.precosAluguel.filter(
    (p) => p.produto_id === entrada.produto_id && p.periodo === entrada.periodo,
  );
  const versao = (anteriores.reduce((m, p) => Math.max(m, p.versao), 0) || 0) + 1;
  for (const p of anteriores) {
    if (!p.vigente_ate) p.vigente_ate = entrada.vigente_de;
  }
  store.precosAluguel.push({
    ...entrada,
    id: randomUUID(),
    versao,
    created_at: new Date().toISOString(),
  });
  salvar(store);
}

export function salvarTransportadora(t: Omit<Transportadora, "id"> & { id?: string }) {
  const store = garantirStore();
  if (t.id) {
    store.transportadoras = store.transportadoras.map((x) =>
      x.id === t.id ? { ...x, ...t, id: t.id } : x,
    );
  } else {
    store.transportadoras.push({ ...t, id: randomUUID() });
  }
  salvar(store);
}

export function salvarLancamento(l: Omit<LancamentoFinanceiro, "id" | "createdAt">) {
  const store = garantirStore();
  store.lancamentos.unshift({
    ...l,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  });
  salvar(store);
}

export function usuarioPorEmail(email: string): Usuario | undefined {
  return garantirStore().usuarios.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.ativo,
  );
}
