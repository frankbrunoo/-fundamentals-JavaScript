import { notFound } from "next/navigation";
import { brl, linhaLabel, m2, m3h } from "@/lib/format";
import { actionNovaVersaoPreco } from "@/lib/actions";
import { lerStore, precoVigente } from "@/lib/store";

export default async function ProdutoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = lerStore();
  const produto = store.produtos.find((p) => p.id === id);
  if (!produto) notFound();
  const historico = store.precosVenda
    .filter((p) => p.produto_id === id)
    .sort((a, b) => b.versao - a.versao);
  const vigente = precoVigente(id, store);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs uppercase tracking-wide text-cyan">{linhaLabel(produto.linha)}</p>
        <h1 className="text-2xl font-semibold">{produto.nome}</h1>
        <p className="text-sm text-[#5b6b78]">{produto.sku}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card p-4">
          <p className="text-xs text-[#5b6b78]">Vazão</p>
          <p className="text-lg font-semibold">{m3h(produto.vazao_m3h)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-[#5b6b78]">Catálogo fabricante</p>
          <p className="text-lg font-semibold">até {m2(produto.area_catalogo_max_m2)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-[#5b6b78]">Faixa técnica 15–20/h</p>
          <p className="text-lg font-semibold">
            {produto.area_recomendada_min_m2}–{produto.area_recomendada_max_m2} m²
          </p>
        </div>
      </div>

      <div className="card p-5 space-y-2 text-sm">
        <h2 className="font-semibold">Origem das faixas (validar)</h2>
        <p>{produto.area_origem.nota}</p>
        <p className="text-[#5b6b78]">
          Fórmula: {produto.area_origem.formula}. Premissa: pé-direito{" "}
          {produto.area_origem.premissas_faixa_tecnica.pe_direito_m} m.
        </p>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-3">Nova versão de preço (PDF mensal)</h2>
        <p className="text-sm text-[#5b6b78] mb-4">
          Ao enviar um PDF novo, a versão anterior é encerrada e o histórico permanece.
        </p>
        <form action={actionNovaVersaoPreco} className="grid sm:grid-cols-2 gap-3">
          <input type="hidden" name="produtoId" value={produto.id} />
          <div>
            <label>Tipo</label>
            <select name="tipo" defaultValue="venda">
              <option value="venda">Venda</option>
              <option value="aluguel">Aluguel (mensal)</option>
            </select>
          </div>
          <div>
            <label>Vigente de</label>
            <input name="vigenteDe" type="date" required />
          </div>
          <div>
            <label>Preço à vista / aluguel</label>
            <input name="precoVista" type="number" step="0.01" defaultValue={vigente?.preco_vista ?? ""} />
          </div>
          <div>
            <label>Preço parcelado</label>
            <input name="precoParcelado" type="number" step="0.01" defaultValue={vigente?.preco_parcelado ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <label>Referência do PDF</label>
            <input name="arquivoPdf" placeholder="nome-do-arquivo.pdf" />
          </div>
          <button className="btn btn-primary sm:col-span-2" type="submit">
            Versionar preço
          </button>
        </form>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-3">Histórico de venda</h2>
        {historico.length === 0 ? (
          <p className="text-sm text-[#5b6b78]">Sem preço cadastrado — sob consulta.</p>
        ) : (
          <ul className="text-sm space-y-2">
            {historico.map((h) => (
              <li key={h.id}>
                v{h.versao} · {h.vigente_de} → {h.vigente_ate || "atual"} · {brl(h.preco_vista)} · {h.origem}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
