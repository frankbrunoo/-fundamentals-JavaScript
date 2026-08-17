import type { AreaOrigem } from "./types";

const PE = 3;
const ACH_MIN = 20;
const ACH_MAX = 15;

export function faixaTecnica(vazao: number | null): {
  min: number | null;
  max: number | null;
} {
  if (!vazao) return { min: null, max: null };
  return {
    min: Math.round(vazao / (PE * ACH_MIN)),
    max: Math.round(vazao / (PE * ACH_MAX)),
  };
}

export function achCatalogo(
  vazao: number | null,
  areaCatalogo: number | null,
): number | null {
  if (!vazao || !areaCatalogo) return null;
  return Number((vazao / (PE * areaCatalogo)).toFixed(1));
}

export function areaOrigem(
  vazao: number | null,
  catalogoMax: number | null,
  fonte: string | null,
): AreaOrigem {
  const tecnica = faixaTecnica(vazao);
  const ach = achCatalogo(vazao, catalogoMax);
  return {
    catalogo_fabricante_max_m2: catalogoMax,
    fonte_catalogo: fonte,
    formula: "vazao_m3h / (pe_direito_m × trocas_por_hora)",
    premissas_faixa_tecnica: {
      pe_direito_m: PE,
      trocas_comercial_min: 15,
      trocas_comercial_max: 20,
    },
    area_tecnica_min_m2: tecnica.min,
    area_tecnica_max_m2: tecnica.max,
    ach_equivalente_catalogo: ach,
    nota: ach
      ? `O “até ${catalogoMax} m²” do catálogo equivale a ~${ach} trocas/h a ${PE} m de pé-direito (conforto evaporativo). A faixa técnica usa 15–20/h (renovação comercial) e portanto cobre área maior.`
      : "Sem vazão ou área de catálogo para cruzar as faixas.",
  };
}
