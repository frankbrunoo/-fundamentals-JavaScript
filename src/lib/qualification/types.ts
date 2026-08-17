export type TipoAmbiente = "comercial" | "publico_parado" | "industrial";
export type FrequenciaUso = "continuo" | "esporadico";
export type Modalidade = "venda" | "aluguel";
export type InstalacaoDisponivel =
  | "uma_parede"
  | "duas_ou_mais_paredes"
  | "teto"
  | "indefinido";

export type LinhaProduto =
  | "home_office"
  | "portatil"
  | "parede"
  | "teto"
  | "pro_parede"
  | "exaustor"
  | "peca";

export type TipoProduto = "climatizador" | "exaustor" | "peca";
export type TipoInstalacao = "portatil" | "parede" | "teto";

export interface AreaOrigem {
  catalogo_fabricante_max_m2: number | null;
  fonte_catalogo: string | null;
  formula: string;
  premissas_faixa_tecnica: {
    pe_direito_m: number;
    trocas_comercial_min: number;
    trocas_comercial_max: number;
  };
  area_tecnica_min_m2: number | null;
  area_tecnica_max_m2: number | null;
  ach_equivalente_catalogo: number | null;
  nota: string;
}

export interface Produto {
  id: string;
  sku: string;
  nome: string;
  linha: LinhaProduto;
  tipo: TipoProduto;
  instalacao: TipoInstalacao;
  vazao_m3h: number | null;
  area_catalogo_max_m2: number | null;
  area_recomendada_min_m2: number | null;
  area_recomendada_max_m2: number | null;
  area_origem: AreaOrigem;
  potencia_w: number | null;
  consumo_kwh: number | null;
  motor_cv: number | null;
  reservatorio_l: number | null;
  peso_kg: number | null;
  dimensoes: {
    externas_axlxp_cm?: string;
    saida_ar?: string;
    embalagem_axlxp_cm?: string;
  };
  discreto: boolean;
  indica_automatico: boolean;
  variante_de: string | null;
  cor: string | null;
  url_catalogo: string | null;
  especificacoes: Record<string, string | number | boolean | null>;
  ativo: boolean;
}

export interface PrecoVenda {
  id: string;
  produto_id: string;
  versao: number;
  vigente_de: string;
  vigente_ate: string | null;
  preco_vista: number | null;
  preco_parcelado: number | null;
  parcelas: number | null;
  origem: "catalogo_site" | "pdf_mensal" | "manual";
  arquivo_pdf: string | null;
  observacao: string | null;
  created_at: string;
}

export interface PrecoAluguel {
  id: string;
  produto_id: string;
  versao: number;
  vigente_de: string;
  vigente_ate: string | null;
  periodo: "diario" | "semanal" | "mensal" | "evento";
  preco: number | null;
  origem: "pdf_mensal" | "manual";
  arquivo_pdf: string | null;
  created_at: string;
}

export interface ContextoOrcamento {
  areaM2?: number;
  tipoAmbiente?: TipoAmbiente;
  publicoSentadoParado?: boolean;
  temForroOuMeiaAgua?: boolean;
  peDireitoM?: number;
  instalacaoDisponivel?: InstalacaoDisponivel;
  temAberturaOposta?: boolean | null;
  prefereDiscreto?: boolean;
  frequenciaUso?: FrequenciaUso;
  modalidade?: Modalidade | null;
}

export type CampoContexto = keyof ContextoOrcamento;

export interface PerguntaCondicional {
  id: CampoContexto;
  titulo: string;
  ajuda?: string;
  visivel: (ctx: ContextoOrcamento) => boolean;
  tipo: "numero" | "booleano" | "escolha";
  opcoes?: { valor: string | number | boolean; rotulo: string }[];
  obrigatorio: boolean;
  placeholder?: string;
  sufixo?: string;
}

export interface FaixaTrocas {
  min: number;
  max: number;
  usada: number;
  motivo: string;
}

export interface UnidadeRecomendada {
  produtoId: string;
  nome: string;
  quantidade: number;
  vazaoUnitaria: number;
  vazaoTotal: number;
  papel: "principal" | "complementar" | "exaustor";
  motivo: string;
}

export interface AlertaTecnico {
  codigo: string;
  severidade: "info" | "atencao" | "critico";
  mensagem: string;
}

export interface Recomendacao {
  completa: boolean;
  perguntasPendentes: CampoContexto[];
  vazaoNecessariaM3h: number | null;
  volumeM3: number | null;
  faixaTrocas: FaixaTrocas | null;
  unidades: UnidadeRecomendada[];
  alternativaCatalogo: UnidadeRecomendada[];
  alertas: AlertaTecnico[];
  resumo: string;
}

export interface EmpresaConfig {
  nomeFantasia: string;
  razaoSocial: string;
  representante: string;
  email: string;
  telefone: string;
  endereco: string;
  incluirExaustoresAreasGrandes: boolean;
  areaLimiteExaustorM2: number;
}

export interface Cliente {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  responsavel: string;
  email: string;
  telefone: string;
  endereco: string;
  municipio: string;
  uf: string;
  cep: string;
}

export type StatusOrcamento =
  | "aberto"
  | "enviado"
  | "aprovado"
  | "recusado"
  | "expirado";

export interface OrcamentoItem {
  produtoId: string;
  nome: string;
  quantidade: number;
  precoUnitario: number | null;
  papel: UnidadeRecomendada["papel"];
  modalidade: Modalidade;
}

export interface Orcamento {
  id: string;
  numero: string;
  status: StatusOrcamento;
  origem: "manual" | "webhook_atendimento";
  cliente: Cliente;
  contexto: ContextoOrcamento;
  recomendacao: Recomendacao;
  itens: OrcamentoItem[];
  modalidade: Modalidade;
  valorTotal: number | null;
  observacoes: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  enviadoEm: string | null;
}

export interface AccessLog {
  id: string;
  userId: string;
  email: string;
  acao: string;
  recurso: string;
  ip: string | null;
  createdAt: string;
}

export interface Transportadora {
  id: string;
  nome: string;
  whatsapp: string;
  ativo: boolean;
}

export interface CotacaoFrete {
  id: string;
  orcamentoId: string;
  transportadoraId: string;
  status: "pendente" | "respondida" | "escolhida" | "recusada";
  mensagemEnviada: string | null;
  resposta: string | null;
  valor: number | null;
  createdAt: string;
}

export type CategoriaSaida = "frete" | "mao_de_obra" | "impostos" | "outros";

export interface LancamentoFinanceiro {
  id: string;
  tipo: "entrada" | "saida";
  categoria: "orcamento" | CategoriaSaida;
  descricao: string;
  valor: number;
  previstoEm: string;
  confirmadoEm: string | null;
  orcamentoId: string | null;
  createdAt: string;
}

export interface Usuario {
  id: string;
  email: string;
  nome: string;
  role: "admin" | "vendedor" | "financeiro";
  passwordHash: string;
  ativo: boolean;
}

export interface AppStore {
  empresa: EmpresaConfig;
  produtos: Produto[];
  precosVenda: PrecoVenda[];
  precosAluguel: PrecoAluguel[];
  orcamentos: Orcamento[];
  accessLogs: AccessLog[];
  transportadoras: Transportadora[];
  cotacoesFrete: CotacaoFrete[];
  lancamentos: LancamentoFinanceiro[];
  usuarios: Usuario[];
  sequenciaOrcamento: number;
}
