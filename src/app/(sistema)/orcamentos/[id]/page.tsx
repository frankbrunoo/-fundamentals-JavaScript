import Link from "next/link";
import { notFound } from "next/navigation";
import { actionStatusOrcamento } from "@/lib/actions";
import { brl, m2, m3h, statusLabel } from "@/lib/format";
import { lerStore } from "@/lib/store";

export default async function OrcamentoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = lerStore();
  const o = store.orcamentos.find((x) => x.id === id);
  if (!o) notFound();

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-cyan">{o.numero}</p>
          <h1 className="text-2xl font-semibold">
            {o.cliente.nomeFantasia || o.cliente.razaoSocial}
          </h1>
          <p className="text-sm text-[#5b6b78]">
            {statusLabel(o.status)} · {o.modalidade} · {m2(o.contexto.areaM2)}
          </p>
        </div>
        <a className="btn btn-primary" href={`/api/orcamentos/${o.id}/pdf`}>
          Baixar PDF
        </a>
      </div>

      <section className="card p-5 text-sm space-y-1">
        <p>
          <strong>CNPJ:</strong> {o.cliente.cnpj} · <strong>Responsável:</strong> {o.cliente.responsavel}
        </p>
        <p>
          <strong>Endereço:</strong> {o.cliente.endereco}
        </p>
        {o.recomendacao.vazaoNecessariaM3h && (
          <p>
            <strong>Vazão:</strong> {m3h(o.recomendacao.vazaoNecessariaM3h)} ·{" "}
            {o.recomendacao.faixaTrocas?.motivo}
          </p>
        )}
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Itens</h2>
        <ul className="text-sm space-y-2">
          {o.itens.map((i) => (
            <li key={i.produtoId}>
              {i.quantidade}× {i.nome} — {brl(i.precoUnitario)}
            </li>
          ))}
        </ul>
        <p className="mt-3 font-semibold">Total: {brl(o.valorTotal)}</p>
      </section>

      {o.recomendacao.alertas.length > 0 && (
        <section className="card p-5 space-y-2">
          {o.recomendacao.alertas.map((a) => (
            <p key={a.codigo} className="text-sm">
              {a.mensagem}
            </p>
          ))}
        </section>
      )}

      <form className="flex flex-wrap gap-2">
        {(["enviado", "aprovado", "recusado"] as const).map((s) => (
          <button
            key={s}
            className="btn btn-ghost"
            formAction={actionStatusOrcamento.bind(null, o.id, s)}
          >
            Marcar {statusLabel(s).toLowerCase()}
          </button>
        ))}
      </form>
      <Link href="/orcamentos" className="text-sm text-cyan">
        Voltar
      </Link>
    </div>
  );
}
