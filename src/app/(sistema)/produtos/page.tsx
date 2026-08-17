import Link from "next/link";
import { brl, linhaLabel, m2, m3h } from "@/lib/format";
import { lerStore, precoVigente } from "@/lib/store";

export default async function ProdutosPage() {
  const store = lerStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Produtos</h1>
        <p className="text-sm text-[#5b6b78]">
          Seed do catálogo Topclima. Faixas técnicas (15–20 trocas/h @ 3 m) vs. catálogo do fabricante.
          Tabela de aluguel ainda não enviada.
        </p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[980px]">
          <thead className="text-left text-[#5b6b78] bg-[#f8fbfc]">
            <tr>
              <th className="p-3">Produto</th>
              <th>Linha</th>
              <th>Vazão</th>
              <th>Catálogo</th>
              <th>Faixa técnica</th>
              <th>ACH catálogo</th>
              <th>Venda</th>
              <th>Aluguel</th>
            </tr>
          </thead>
          <tbody>
            {store.produtos.map((p) => {
              const venda = precoVigente(p.id, store);
              const aluguel = store.precosAluguel.find(
                (a) => a.produto_id === p.id && !a.vigente_ate,
              );
              return (
                <tr key={p.id} className="border-t border-[#eef3f7] align-top">
                  <td className="p-3">
                    <Link href={`/produtos/${p.id}`} className="font-medium text-navy hover:text-cyan">
                      {p.nome}
                    </Link>
                    <div className="text-xs text-[#5b6b78]">{p.sku}</div>
                  </td>
                  <td className="p-3">{linhaLabel(p.linha)}</td>
                  <td className="p-3">{m3h(p.vazao_m3h)}</td>
                  <td className="p-3">até {m2(p.area_catalogo_max_m2)}</td>
                  <td className="p-3">
                    {p.area_recomendada_min_m2 && p.area_recomendada_max_m2
                      ? `${p.area_recomendada_min_m2}–${p.area_recomendada_max_m2} m²`
                      : "—"}
                  </td>
                  <td className="p-3">{p.area_origem.ach_equivalente_catalogo ?? "—"}</td>
                  <td className="p-3">{brl(venda?.preco_vista ?? null)}</td>
                  <td className="p-3">{aluguel ? brl(aluguel.preco) : "Pendente"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
