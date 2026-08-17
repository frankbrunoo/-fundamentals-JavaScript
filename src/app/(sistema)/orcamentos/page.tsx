import Link from "next/link";
import { brl, statusLabel } from "@/lib/format";
import { lerStore } from "@/lib/store";

export default async function OrcamentosPage() {
  const store = lerStore();
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Orçamentos</h1>
          <p className="text-sm text-[#5b6b78]">Abertos, enviados, aprovados e recusados.</p>
        </div>
        <Link href="/orcamentos/novo" className="btn btn-primary">
          Novo
        </Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[#5b6b78]">
            <tr>
              <th className="p-3">Número</th>
              <th>Cliente</th>
              <th>Origem</th>
              <th>Status</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {store.orcamentos.length === 0 && (
              <tr>
                <td className="p-3 text-[#5b6b78]" colSpan={5}>
                  Nenhum orçamento.
                </td>
              </tr>
            )}
            {store.orcamentos.map((o) => (
              <tr key={o.id} className="border-t border-[#eef3f7]">
                <td className="p-3">
                  <Link className="text-cyan font-medium" href={`/orcamentos/${o.id}`}>
                    {o.numero}
                  </Link>
                </td>
                <td>{o.cliente.nomeFantasia || o.cliente.razaoSocial}</td>
                <td>{o.origem === "webhook_atendimento" ? "Atendimento" : "Manual"}</td>
                <td>{statusLabel(o.status)}</td>
                <td>{brl(o.valorTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
