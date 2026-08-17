import Link from "next/link";
import { brl, statusLabel } from "@/lib/format";
import { lerStore } from "@/lib/store";

export default async function PainelPage() {
  const store = lerStore();
  const abertos = store.orcamentos.filter((o) => o.status === "aberto" || o.status === "enviado");
  const aprovados = store.orcamentos.filter((o) => o.status === "aprovado");
  const previstos = store.lancamentos
    .filter((l) => l.tipo === "entrada" && !l.confirmadoEm)
    .reduce((s, l) => s + l.valor, 0);
  const confirmados = store.lancamentos
    .filter((l) => l.tipo === "entrada" && l.confirmadoEm)
    .reduce((s, l) => s + l.valor, 0);

  const cards = [
    { label: "Orçamentos em aberto", value: String(abertos.length) },
    { label: "Aprovados", value: String(aprovados.length) },
    { label: "Entradas previstas", value: brl(previstos) },
    { label: "Entradas confirmadas", value: brl(confirmados) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Painel</h1>
          <p className="text-sm text-[#5b6b78]">
            {store.empresa.nomeFantasia} · {store.empresa.representante}
          </p>
        </div>
        <Link href="/orcamentos/novo" className="btn btn-primary">
          Novo orçamento
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <p className="text-xs uppercase tracking-wide text-[#5b6b78]">{c.label}</p>
            <p className="mt-2 text-2xl font-semibold">{c.value}</p>
          </div>
        ))}
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Últimos orçamentos</h2>
        {store.orcamentos.length === 0 ? (
          <p className="text-sm text-[#5b6b78]">Nenhum orçamento ainda. Comece pelo motor técnico.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[#5b6b78]">
                <tr>
                  <th className="py-2">Número</th>
                  <th>Cliente</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {store.orcamentos.slice(0, 8).map((o) => (
                  <tr key={o.id} className="border-t border-[#eef3f7]">
                    <td className="py-2">
                      <Link className="text-cyan font-medium" href={`/orcamentos/${o.id}`}>
                        {o.numero}
                      </Link>
                    </td>
                    <td>{o.cliente.nomeFantasia || o.cliente.razaoSocial}</td>
                    <td>{statusLabel(o.status)}</td>
                    <td>{brl(o.valorTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
