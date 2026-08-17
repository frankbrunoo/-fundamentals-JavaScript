import { brl, statusLabel } from "@/lib/format";
import { lerStore } from "@/lib/store";

export default async function FinanceiroPage() {
  const store = lerStore();
  const porStatus = ["aberto", "enviado", "aprovado", "recusado"] as const;
  const entradasPrevistas = store.lancamentos.filter((l) => l.tipo === "entrada" && !l.confirmadoEm);
  const entradasConfirmadas = store.lancamentos.filter((l) => l.tipo === "entrada" && l.confirmadoEm);
  const saidas = store.lancamentos.filter((l) => l.tipo === "saida");

  const mesAtual = new Date().toISOString().slice(0, 7);
  const noMes = (data: string) => data.startsWith(mesAtual);
  const anual = (data: string) => data.startsWith(String(new Date().getFullYear()));

  function soma(lista: typeof store.lancamentos) {
    return lista.reduce((s, l) => s + l.valor, 0);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Financeiro</h1>
        <p className="text-sm text-[#5b6b78]">
          Pipeline de orçamentos e caixa previsto × confirmado. Saídas: frete, mão de obra, impostos.
        </p>
      </div>

      <section className="grid sm:grid-cols-4 gap-4">
        {porStatus.map((s) => (
          <div key={s} className="card p-4">
            <p className="text-xs text-[#5b6b78]">{statusLabel(s)}</p>
            <p className="text-2xl font-semibold">
              {store.orcamentos.filter((o) => o.status === s).length}
            </p>
          </div>
        ))}
      </section>

      <section className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="font-semibold mb-2">Mensal ({mesAtual})</h2>
          <p className="text-sm">Previsto: {brl(soma(entradasPrevistas.filter((l) => noMes(l.previstoEm))))}</p>
          <p className="text-sm">Confirmado: {brl(soma(entradasConfirmadas.filter((l) => noMes(l.confirmadoEm || ""))))}</p>
          <p className="text-sm">Saídas: {brl(soma(saidas.filter((l) => noMes(l.previstoEm))))}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold mb-2">Anual</h2>
          <p className="text-sm">Previsto: {brl(soma(entradasPrevistas.filter((l) => anual(l.previstoEm))))}</p>
          <p className="text-sm">Confirmado: {brl(soma(entradasConfirmadas.filter((l) => anual(l.confirmadoEm || ""))))}</p>
          <p className="text-sm">Saídas: {brl(soma(saidas.filter((l) => anual(l.previstoEm))))}</p>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Lançamentos</h2>
        {store.lancamentos.length === 0 ? (
          <p className="text-sm text-[#5b6b78]">
            Ao aprovar um orçamento, a entrada prevista é criada automaticamente.
          </p>
        ) : (
          <ul className="text-sm space-y-2">
            {store.lancamentos.map((l) => (
              <li key={l.id}>
                {l.tipo === "entrada" ? "Entrada" : "Saída"} · {l.categoria} · {brl(l.valor)} · {l.descricao}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
