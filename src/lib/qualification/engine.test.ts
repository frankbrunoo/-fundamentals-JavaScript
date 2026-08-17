import { describe, expect, it } from "vitest";
import { areaOrigem } from "./area";
import {
  perguntasPendentes,
  perguntasVisiveis,
  recomendar,
  vazaoNecessaria,
} from "./engine";
import type { ContextoOrcamento, EmpresaConfig, Produto } from "./types";

const empresa: EmpresaConfig = {
  nomeFantasia: "Representação TopClima",
  razaoSocial: "Representação TopClima",
  representante: "Frank Bruno",
  email: "frankbrunoc@gmail.com",
  telefone: "",
  endereco: "",
  incluirExaustoresAreasGrandes: false,
  areaLimiteExaustorM2: 500,
};

function produto(partial: Partial<Produto> & Pick<Produto, "id" | "nome" | "vazao_m3h">): Produto {
  return {
    sku: partial.id,
    linha: "parede",
    tipo: "climatizador",
    instalacao: "parede",
    area_catalogo_max_m2: 150,
    area_recomendada_min_m2: 100,
    area_recomendada_max_m2: 200,
    area_origem: areaOrigem(partial.vazao_m3h, 150, null),
    potencia_w: 1000,
    consumo_kwh: 1,
    motor_cv: 1,
    reservatorio_l: null,
    peso_kg: 50,
    dimensoes: {},
    discreto: true,
    indica_automatico: true,
    variante_de: null,
    cor: null,
    url_catalogo: null,
    especificacoes: {},
    ativo: true,
    ...partial,
  };
}

const catalogo: Produto[] = [
  produto({
    id: "top-60",
    nome: "TOP 60 Portátil",
    vazao_m3h: 7000,
    instalacao: "portatil",
    linha: "portatil",
    discreto: false,
    area_catalogo_max_m2: 60,
  }),
  produto({
    id: "top-160",
    nome: "TOP 160 SE",
    vazao_m3h: 22000,
    instalacao: "parede",
    linha: "parede",
    discreto: true,
    area_catalogo_max_m2: 160,
  }),
  produto({
    id: "top-450",
    nome: "TOP 450 PRO",
    vazao_m3h: 45000,
    instalacao: "parede",
    linha: "pro_parede",
    discreto: true,
    area_catalogo_max_m2: 400,
  }),
  produto({
    id: "top-610",
    nome: "TOP 610 PRO",
    vazao_m3h: 61000,
    instalacao: "parede",
    linha: "pro_parede",
    discreto: true,
    area_catalogo_max_m2: 500,
  }),
  produto({
    id: "ex-210",
    nome: "Exaustor TOP 210",
    vazao_m3h: null,
    tipo: "exaustor",
    linha: "exaustor",
    indica_automatico: false,
    discreto: false,
  }),
];

describe("perguntas condicionais", () => {
  it("começa só com a área", () => {
    const visiveis = perguntasVisiveis({});
    expect(visiveis.map((p) => p.id)).toEqual(["areaM2"]);
  });

  it("só pergunta abertura oposta quando há 1 parede", () => {
    const base: ContextoOrcamento = {
      areaM2: 200,
      tipoAmbiente: "comercial",
      publicoSentadoParado: false,
      temForroOuMeiaAgua: false,
      peDireitoM: 3,
      instalacaoDisponivel: "duas_ou_mais_paredes",
    };
    expect(perguntasVisiveis(base).some((p) => p.id === "temAberturaOposta")).toBe(
      false,
    );

    const umaParede = { ...base, instalacaoDisponivel: "uma_parede" as const };
    expect(perguntasVisiveis(umaParede).some((p) => p.id === "temAberturaOposta")).toBe(
      true,
    );
  });

  it("pergunta venda x aluguel só em uso esporádico", () => {
    const continuo: ContextoOrcamento = {
      areaM2: 80,
      tipoAmbiente: "comercial",
      temForroOuMeiaAgua: false,
      peDireitoM: 3,
      instalacaoDisponivel: "teto",
      frequenciaUso: "continuo",
    };
    expect(perguntasVisiveis(continuo).some((p) => p.id === "modalidade")).toBe(
      false,
    );

    const esporadico = { ...continuo, frequenciaUso: "esporadico" as const };
    expect(perguntasVisiveis(esporadico).some((p) => p.id === "modalidade")).toBe(
      true,
    );
  });

  it("não pergunta 'discreto' em igreja — a regra já prioriza parede/teto", () => {
    const ctx: ContextoOrcamento = {
      areaM2: 300,
      tipoAmbiente: "publico_parado",
      temForroOuMeiaAgua: false,
      peDireitoM: 5,
      instalacaoDisponivel: "teto",
    };
    expect(perguntasVisiveis(ctx).some((p) => p.id === "prefereDiscreto")).toBe(
      false,
    );
  });
});

describe("cálculo de vazão", () => {
  it("usa 15–20 trocas no comercial comum", () => {
    const vazao = vazaoNecessaria({
      areaM2: 100,
      peDireitoM: 3,
      tipoAmbiente: "comercial",
    });
    expect(vazao).toBe(100 * 3 * 17.5);
  });

  it("sobe para 20–25 com público parado", () => {
    const vazao = vazaoNecessaria({
      areaM2: 100,
      peDireitoM: 3,
      tipoAmbiente: "publico_parado",
    });
    expect(vazao).toBe(100 * 3 * 22.5);
  });
});

describe("recomendar", () => {
  it("sugere combinação quando a vazão passa do maior modelo", () => {
    const rec = recomendar(
      {
        areaM2: 900,
        tipoAmbiente: "industrial",
        temForroOuMeiaAgua: false,
        peDireitoM: 6,
        instalacaoDisponivel: "duas_ou_mais_paredes",
        frequenciaUso: "continuo",
      },
      catalogo,
      empresa,
    );
    expect(rec.vazaoNecessariaM3h).toBeGreaterThan(61000);
    expect(rec.unidades[0]?.quantidade).toBeGreaterThan(1);
    expect(rec.alertas.some((a) => a.codigo === "multiplas_unidades")).toBe(true);
  });

  it("alerta eficiência comprometida sem abertura oposta", () => {
    const rec = recomendar(
      {
        areaM2: 120,
        tipoAmbiente: "comercial",
        temForroOuMeiaAgua: false,
        peDireitoM: 3,
        instalacaoDisponivel: "uma_parede",
        temAberturaOposta: false,
        frequenciaUso: "continuo",
      },
      catalogo,
      empresa,
    );
    expect(rec.alertas.some((a) => a.codigo === "saida_ar_ausente")).toBe(true);
  });

  it("prioriza parede/teto em ambiente de público", () => {
    const rec = recomendar(
      {
        areaM2: 140,
        tipoAmbiente: "publico_parado",
        temForroOuMeiaAgua: false,
        peDireitoM: 4,
        instalacaoDisponivel: "indefinido",
        frequenciaUso: "esporadico",
        modalidade: "aluguel",
      },
      catalogo,
      empresa,
    );
    expect(rec.unidades[0]?.produtoId).not.toBe("top-60");
    expect(["top-160", "top-450", "top-610"]).toContain(rec.unidades[0]?.produtoId);
  });

  it("não inclui exaustor por padrão em área > 500 m²", () => {
    const rec = recomendar(
      {
        areaM2: 600,
        tipoAmbiente: "comercial",
        temForroOuMeiaAgua: false,
        peDireitoM: 3,
        instalacaoDisponivel: "duas_ou_mais_paredes",
        frequenciaUso: "continuo",
      },
      catalogo,
      empresa,
    );
    expect(rec.unidades.every((u) => u.papel !== "exaustor")).toBe(true);
    expect(rec.alertas.some((a) => a.codigo === "exaustor_fora_do_motor")).toBe(
      true,
    );
  });

  it("marca perguntas pendentes enquanto o formulário está incompleto", () => {
    const rec = recomendar({ areaM2: 80 }, catalogo, empresa);
    expect(perguntasPendentes({ areaM2: 80 }).length).toBeGreaterThan(0);
    expect(rec.completa).toBe(false);
  });
});
