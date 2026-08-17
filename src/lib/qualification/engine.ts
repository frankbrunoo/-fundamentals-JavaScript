import type {
  AlertaTecnico,
  CampoContexto,
  ContextoOrcamento,
  EmpresaConfig,
  FaixaTrocas,
  PerguntaCondicional,
  Produto,
  Recomendacao,
  UnidadeRecomendada,
} from "./types";

const FORMULA = "Vazão (m³/h) = Área (m²) × Pé-direito (m) × Trocas de ar/hora";

export const PE_DIREITO_PADRAO_M = 3;

export function faixaTrocas(ctx: ContextoOrcamento): FaixaTrocas {
  if (ctx.tipoAmbiente === "industrial") {
    return {
      min: 25,
      max: 30,
      usada: 27.5,
      motivo: "Ambiente industrial com calor/máquinas (25–30+ trocas/h)",
    };
  }

  const publico =
    ctx.tipoAmbiente === "publico_parado" || ctx.publicoSentadoParado === true;

  if (publico) {
    return {
      min: 20,
      max: 25,
      usada: 22.5,
      motivo: "Público sentado/parado — igreja, salão ou evento (20–25 trocas/h)",
    };
  }

  return {
    min: 15,
    max: 20,
    usada: 17.5,
    motivo: "Ambiente comercial comum (15–20 trocas/h)",
  };
}

export function peDireitoEfetivo(ctx: ContextoOrcamento): number | null {
  if (typeof ctx.peDireitoM === "number" && ctx.peDireitoM > 0) {
    return ctx.peDireitoM;
  }
  if (ctx.temForroOuMeiaAgua === true) return null;
  if (ctx.temForroOuMeiaAgua === false) return PE_DIREITO_PADRAO_M;
  return null;
}

export function volumeM3(ctx: ContextoOrcamento): number | null {
  const h = peDireitoEfetivo(ctx);
  if (!ctx.areaM2 || !h) return null;
  return ctx.areaM2 * h;
}

export function vazaoNecessaria(ctx: ContextoOrcamento): number | null {
  const vol = volumeM3(ctx);
  if (vol == null) return null;
  return vol * faixaTrocas(ctx).usada;
}

export const PERGUNTAS: PerguntaCondicional[] = [
  {
    id: "areaM2",
    titulo: "Qual a área do ambiente?",
    ajuda: "Use a área útil a ser climatizada, em metros quadrados.",
    visivel: () => true,
    tipo: "numero",
    obrigatorio: true,
    placeholder: "Ex.: 180",
    sufixo: "m²",
  },
  {
    id: "tipoAmbiente",
    titulo: "Que tipo de ambiente é esse?",
    visivel: (ctx) => Boolean(ctx.areaM2 && ctx.areaM2 > 0),
    tipo: "escolha",
    obrigatorio: true,
    opcoes: [
      { valor: "comercial", rotulo: "Comercial / escritório / loja" },
      {
        valor: "publico_parado",
        rotulo: "Público sentado ou parado (igreja, salão, evento)",
      },
      { valor: "industrial", rotulo: "Industrial (calor, máquinas)" },
    ],
  },
  {
    id: "publicoSentadoParado",
    titulo: "O público fica sentado ou parado no ambiente?",
    ajuda: "Se sim, o sistema usa a faixa mais alta de trocas de ar (20–25/h).",
    visivel: (ctx) => ctx.tipoAmbiente === "comercial",
    tipo: "booleano",
    obrigatorio: true,
  },
  {
    id: "temForroOuMeiaAgua",
    titulo: "O ambiente tem forro ou meia-água?",
    ajuda: "Forro reduz o volume efetivo — o pé-direito real é até o forro.",
    visivel: (ctx) => Boolean(ctx.tipoAmbiente),
    tipo: "booleano",
    obrigatorio: true,
  },
  {
    id: "peDireitoM",
    titulo: "Qual o pé-direito real?",
    ajuda: "Altura do piso até o forro (se houver) ou até a cumeeira útil.",
    visivel: (ctx) => ctx.temForroOuMeiaAgua !== undefined,
    tipo: "numero",
    obrigatorio: true,
    placeholder: "Ex.: 3,2",
    sufixo: "m",
  },
  {
    id: "instalacaoDisponivel",
    titulo: "Onde dá para instalar os equipamentos?",
    visivel: (ctx) => typeof ctx.peDireitoM === "number" && ctx.peDireitoM > 0,
    tipo: "escolha",
    obrigatorio: true,
    opcoes: [
      { valor: "uma_parede", rotulo: "Só 1 parede / lateral disponível" },
      { valor: "duas_ou_mais_paredes", rotulo: "2 ou mais paredes" },
      { valor: "teto", rotulo: "Teto / cobertura" },
      { valor: "indefinido", rotulo: "Ainda não sei / sem restrição" },
    ],
  },
  {
    id: "temAberturaOposta",
    titulo:
      "Há abertura (janela, porta ou veneziana) na parede oposta ou no fundo para saída de ar?",
    ajuda:
      "Sem saída no lado oposto o ar recircula e a eficiência cai bastante.",
    visivel: (ctx) => ctx.instalacaoDisponivel === "uma_parede",
    tipo: "booleano",
    obrigatorio: true,
  },
  {
    id: "prefereDiscreto",
    titulo: "O cliente pede algo discreto / imperceptível?",
    ajuda: "Em público (igreja, evento, comércio) priorizamos parede ou teto.",
    visivel: (ctx) =>
      Boolean(ctx.instalacaoDisponivel) &&
      ctx.tipoAmbiente !== "publico_parado" &&
      ctx.tipoAmbiente !== "industrial",
    tipo: "booleano",
    obrigatorio: true,
  },
  {
    id: "frequenciaUso",
    titulo: "Qual a frequência de uso?",
    visivel: (ctx) =>
      Boolean(ctx.instalacaoDisponivel) &&
      (ctx.instalacaoDisponivel !== "uma_parede" ||
        ctx.temAberturaOposta !== undefined),
    tipo: "escolha",
    obrigatorio: true,
    opcoes: [
      { valor: "continuo", rotulo: "Contínuo (dia a dia)" },
      {
        valor: "esporadico",
        rotulo: "Esporádico (evento, culto semanal, sazonal)",
      },
    ],
  },
  {
    id: "modalidade",
    titulo: "Prefere venda ou aluguel?",
    ajuda: "Uso esporádico: vale confirmar antes de fechar o valor.",
    visivel: (ctx) => ctx.frequenciaUso === "esporadico",
    tipo: "escolha",
    obrigatorio: true,
    opcoes: [
      { valor: "venda", rotulo: "Venda" },
      { valor: "aluguel", rotulo: "Aluguel" },
    ],
  },
];

export function perguntasVisiveis(
  ctx: ContextoOrcamento,
): PerguntaCondicional[] {
  return PERGUNTAS.filter((p) => p.visivel(ctx));
}

export function perguntasPendentes(ctx: ContextoOrcamento): CampoContexto[] {
  return perguntasVisiveis(ctx)
    .filter((p) => p.obrigatorio && !campoPreenchido(ctx, p.id))
    .map((p) => p.id);
}

function campoPreenchido(ctx: ContextoOrcamento, id: CampoContexto): boolean {
  const v = ctx[id];
  if (v === undefined || v === null) return false;
  if (typeof v === "number") return v > 0;
  if (typeof v === "string") return v.length > 0;
  return true;
}

export function precisaSerDiscreto(ctx: ContextoOrcamento): boolean {
  if (ctx.prefereDiscreto === true) return true;
  if (ctx.tipoAmbiente === "publico_parado") return true;
  return false;
}

function climatizadoresIndicaveis(produtos: Produto[]): Produto[] {
  return produtos.filter(
    (p) =>
      p.ativo &&
      p.indica_automatico &&
      p.tipo === "climatizador" &&
      p.vazao_m3h &&
      p.vazao_m3h > 0,
  );
}

function scoreInstalacao(produto: Produto, ctx: ContextoOrcamento): number {
  const discreto = precisaSerDiscreto(ctx);
  let score = 0;

  if (discreto) {
    if (produto.discreto) score += 40;
    if (produto.instalacao === "portatil") score -= 50;
  }

  if (ctx.instalacaoDisponivel === "teto") {
    if (produto.instalacao === "teto") score += 30;
    if (produto.instalacao === "portatil") score -= 20;
  }

  if (ctx.instalacaoDisponivel === "uma_parede") {
    if (produto.instalacao === "parede") score += 25;
    if (produto.instalacao === "teto") score += 10;
  }

  if (ctx.instalacaoDisponivel === "duas_ou_mais_paredes") {
    if (produto.instalacao === "parede") score += 20;
    if (produto.instalacao === "teto") score += 10;
  }

  return score;
}

function cobertura(produto: Produto, vazao: number): number {
  return (produto.vazao_m3h ?? 0) / vazao;
}

function unidade(
  produto: Produto,
  quantidade: number,
  papel: UnidadeRecomendada["papel"],
  motivo: string,
): UnidadeRecomendada {
  const vazaoUnitaria = produto.vazao_m3h ?? 0;
  return {
    produtoId: produto.id,
    nome: produto.nome,
    quantidade,
    vazaoUnitaria,
    vazaoTotal: vazaoUnitaria * quantidade,
    papel,
    motivo,
  };
}

function melhorUnidadeUnica(
  produtos: Produto[],
  vazao: number,
  ctx: ContextoOrcamento,
): Produto | null {
  const aptos = produtos
    .filter((p) => (p.vazao_m3h ?? 0) >= vazao * 0.9)
    .sort((a, b) => {
      const byFit =
        Math.abs(cobertura(a, vazao) - 1.1) -
        Math.abs(cobertura(b, vazao) - 1.1);
      if (Math.abs(byFit) > 0.02) return byFit;
      return scoreInstalacao(b, ctx) - scoreInstalacao(a, ctx);
    });

  if (aptos.length === 0) return null;

  const discretos = precisaSerDiscreto(ctx)
    ? aptos.filter((p) => p.discreto)
    : aptos;
  return (discretos[0] ?? aptos[0]) ?? null;
}

function combinacaoUnidades(
  produtos: Produto[],
  vazao: number,
  ctx: ContextoOrcamento,
): UnidadeRecomendada[] {
  const ordenados = [...produtos].sort(
    (a, b) => (b.vazao_m3h ?? 0) - (a.vazao_m3h ?? 0),
  );
  const maior = ordenados[0];
  if (!maior?.vazao_m3h) return [];

  const preferidos = precisaSerDiscreto(ctx)
    ? ordenados.filter((p) => p.discreto)
    : ordenados;
  const pool = preferidos.length ? preferidos : ordenados;

  let melhor: { produto: Produto; n: number; excesso: number } | null = null;

  for (const produto of pool) {
    const unit = produto.vazao_m3h ?? 0;
    if (unit <= 0) continue;
    for (let n = 2; n <= 6; n += 1) {
      const total = n * unit;
      if (total < vazao) continue;
      const excesso = total - vazao;
      if (!melhor || excesso < melhor.excesso - 1 || (Math.abs(excesso - melhor.excesso) < 1 && n < melhor.n)) {
        melhor = { produto, n, excesso };
      }
      break;
    }
  }

  if (!melhor) {
    const n = Math.ceil(vazao / maior.vazao_m3h);
    return [
      unidade(
        maior,
        n,
        "principal",
        `${n} unidades espaçadas — vazão necessária acima do maior modelo único`,
      ),
    ];
  }

  return [
    unidade(
      melhor.produto,
      melhor.n,
      "principal",
      `${melhor.n} unidades menores espaçadas para homogeneizar a climatização (vazão acima do maior modelo único)`,
    ),
  ];
}

function porCatalogo(
  produtos: Produto[],
  ctx: ContextoOrcamento,
): UnidadeRecomendada[] {
  if (!ctx.areaM2) return [];
  const area = ctx.areaM2;
  const candidatos = climatizadoresIndicaveis(produtos)
    .filter((p) => p.area_catalogo_max_m2 && p.area_catalogo_max_m2 >= area)
    .sort((a, b) => (a.area_catalogo_max_m2 ?? 0) - (b.area_catalogo_max_m2 ?? 0));

  if (candidatos.length === 0) return [];

  const lista = precisaSerDiscreto(ctx)
    ? candidatos.filter((p) => p.discreto)
    : candidatos;
  const escolhido = lista[0] ?? candidatos[0];
  if (!escolhido) return [];

  return [
    unidade(
      escolhido,
      1,
      "principal",
      `Alinhado ao catálogo do fabricante (até ${escolhido.area_catalogo_max_m2} m²)`,
    ),
  ];
}

function exaustoresComplementares(
  produtos: Produto[],
  ctx: ContextoOrcamento,
  empresa: EmpresaConfig,
): UnidadeRecomendada[] {
  if (!empresa.incluirExaustoresAreasGrandes) return [];
  if (!ctx.areaM2 || ctx.areaM2 <= empresa.areaLimiteExaustorM2) return [];

  const exaustor = produtos.find(
    (p) => p.ativo && p.tipo === "exaustor" && p.indica_automatico,
  );
  if (!exaustor) return [];

  return [
    unidade(
      exaustor,
      1,
      "exaustor",
      `Área acima de ${empresa.areaLimiteExaustorM2} m² — exaustão complementar`,
    ),
  ];
}

export function recomendar(
  ctx: ContextoOrcamento,
  produtos: Produto[],
  empresa: EmpresaConfig,
): Recomendacao {
  const pendentes = perguntasPendentes(ctx);
  const alertas: AlertaTecnico[] = [];
  const vazao = vazaoNecessaria(ctx);
  const vol = volumeM3(ctx);
  const trocas = ctx.tipoAmbiente ? faixaTrocas(ctx) : null;

  if (ctx.instalacaoDisponivel === "uma_parede") {
    if (ctx.temAberturaOposta === false) {
      alertas.push({
        codigo: "saida_ar_ausente",
        severidade: "critico",
        mensagem:
          "Sem abertura na parede oposta ou no fundo, a eficiência será comprometida (o ar recircula). Recomenda-se veneziana, porta ou exaustão no lado oposto.",
      });
    } else if (ctx.temAberturaOposta === true) {
      alertas.push({
        codigo: "saida_ar_ok",
        severidade: "info",
        mensagem:
          "Há saída de ar no lado oposto — fluxo cruzado favorece a climatização evaporativa.",
      });
    }
  }

  if (ctx.temForroOuMeiaAgua === true && !ctx.peDireitoM) {
    alertas.push({
      codigo: "forro_sem_pe_direito",
      severidade: "atencao",
      mensagem:
        "Ambiente com forro/meia-água: informe o pé-direito real (até o forro) para não superdimensionar o volume.",
    });
  }

  if (ctx.frequenciaUso === "esporadico" && !ctx.modalidade) {
    alertas.push({
      codigo: "modalidade_pendente",
      severidade: "atencao",
      mensagem:
        "Uso esporádico: confirmar preferência entre venda e aluguel antes de fechar o valor.",
    });
  }

  if (
    ctx.areaM2 &&
    ctx.areaM2 > empresa.areaLimiteExaustorM2 &&
    !empresa.incluirExaustoresAreasGrandes
  ) {
    alertas.push({
      codigo: "exaustor_fora_do_motor",
      severidade: "info",
      mensagem: `Área acima de ${empresa.areaLimiteExaustorM2} m²: exaustores ficam de fora da indicação automática por enquanto. Avalie exaustão complementar manualmente.`,
    });
  }

  const alternativaCatalogo = porCatalogo(produtos, ctx);

  if (vazao == null || vol == null || !trocas) {
    return {
      completa: false,
      perguntasPendentes: pendentes,
      vazaoNecessariaM3h: vazao,
      volumeM3: vol,
      faixaTrocas: trocas,
      unidades: [],
      alternativaCatalogo,
      alertas,
      resumo: "Preencha área, tipo de ambiente e pé-direito para calcular a vazão.",
    };
  }

  const pool = climatizadoresIndicaveis(produtos);
  const maior = pool.reduce(
    (acc, p) => Math.max(acc, p.vazao_m3h ?? 0),
    0,
  );

  let unidades: UnidadeRecomendada[] = [];
  if (vazao > maior && maior > 0) {
    unidades = combinacaoUnidades(pool, vazao, ctx);
    alertas.push({
      codigo: "multiplas_unidades",
      severidade: "atencao",
      mensagem:
        "A vazão necessária é maior que o maior modelo único. Sugestão: combinação de unidades menores, espaçadas.",
    });
  } else {
    const unico = melhorUnidadeUnica(pool, vazao, ctx);
    if (unico) {
      const motivoDiscreto = precisaSerDiscreto(ctx) && unico.discreto
        ? "Prioridade parede/teto (ambiente de público ou pedido discreto)."
        : "Melhor encaixe de vazão para o volume informado.";
      unidades = [unidade(unico, 1, "principal", motivoDiscreto)];
    }
  }

  unidades = [...unidades, ...exaustoresComplementares(produtos, ctx, empresa)];

  const nomes = unidades
    .map((u) => `${u.quantidade}× ${u.nome}`)
    .join(" + ");

  const resumo = unidades.length
    ? `${FORMULA}. Volume ${vol.toFixed(0)} m³ × ${trocas.usada} trocas/h = ${Math.round(vazao)} m³/h. Indicação: ${nomes}.`
    : "Não foi possível indicar um climatizador com o catálogo atual.";

  return {
    completa: pendentes.length === 0 && unidades.length > 0,
    perguntasPendentes: pendentes,
    vazaoNecessariaM3h: vazao,
    volumeM3: vol,
    faixaTrocas: trocas,
    unidades,
    alternativaCatalogo,
    alertas,
    resumo,
  };
}

export { FORMULA };
