import { writeFileSync, mkdirSync } from "node:fs";
import { PRECOS_VENDA_SEED, PRODUTOS_SEED } from "../src/lib/qualification/seed";

mkdirSync("data", { recursive: true });
writeFileSync(
  "data/produtos_seed.json",
  JSON.stringify(
    {
      gerado_em: new Date().toISOString(),
      fonte: "Catálogo público Topclima (topclima.com.br) + fórmula técnica Área × pé-direito × trocas/h",
      produtos: PRODUTOS_SEED,
      precos_venda: PRECOS_VENDA_SEED,
      precos_aluguel: [],
      pendencias: [
        "Tabela de preços de ALUGUEL (ainda não enviada)",
        "Validar faixas de m² (campo area_origem em cada produto)",
        "Confirmar se exaustores entram no motor automático para áreas > 500 m² (hoje: não)",
      ],
    },
    null,
    2,
  ),
);
console.log(`Exportados ${PRODUTOS_SEED.length} produtos em data/produtos_seed.json`);
