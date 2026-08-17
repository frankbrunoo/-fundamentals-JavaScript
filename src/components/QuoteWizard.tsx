"use client";

import { useMemo, useState } from "react";
import { actionSalvarOrcamento } from "@/lib/actions";
import { formatarCnpj, brl, m3h } from "@/lib/format";
import { perguntasVisiveis, recomendar } from "@/lib/qualification/engine";
import type {
  Cliente,
  ContextoOrcamento,
  EmpresaConfig,
  Produto,
} from "@/lib/qualification/types";

const clienteVazio: Cliente = {
  id: "",
  cnpj: "",
  razaoSocial: "",
  nomeFantasia: "",
  responsavel: "",
  email: "",
  telefone: "",
  endereco: "",
  municipio: "",
  uf: "",
  cep: "",
};

export function QuoteWizard({
  produtos,
  empresa,
}: {
  produtos: Produto[];
  empresa: EmpresaConfig;
}) {
  const [cliente, setCliente] = useState<Cliente>(clienteVazio);
  const [ctx, setCtx] = useState<ContextoOrcamento>({});
  const [observacoes, setObservacoes] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const perguntas = useMemo(() => perguntasVisiveis(ctx), [ctx]);
  const rec = useMemo(() => recomendar(ctx, produtos, empresa), [ctx, produtos, empresa]);

  async function buscarCnpj() {
    const digits = cliente.cnpj.replace(/\D/g, "");
    if (digits.length !== 14) return;
    setBuscando(true);
    try {
      const res = await fetch(`/api/cnpj/${digits}`);
      if (!res.ok) return;
      const data = await res.json();
      setCliente((c) => ({ ...c, ...data, cnpj: formatarCnpj(digits) }));
    } finally {
      setBuscando(false);
    }
  }

  async function salvar() {
    setErro(null);
    if (!cliente.cnpj || !cliente.responsavel) {
      setErro("Informe CNPJ e responsável.");
      return;
    }
    await actionSalvarOrcamento({
      cliente: { ...cliente, id: crypto.randomUUID() },
      contexto: ctx,
      observacoes,
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        <section className="card p-5 space-y-4">
          <h2 className="font-semibold">Cliente</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label>CNPJ</label>
              <input
                value={cliente.cnpj}
                onChange={(e) => setCliente({ ...cliente, cnpj: formatarCnpj(e.target.value) })}
                onBlur={buscarCnpj}
                placeholder="00.000.000/0000-00"
              />
              {buscando && <p className="text-xs text-cyan mt-1">Consultando CNPJ…</p>}
            </div>
            <div>
              <label>Responsável</label>
              <input
                value={cliente.responsavel}
                onChange={(e) => setCliente({ ...cliente, responsavel: e.target.value })}
              />
            </div>
            <div>
              <label>Razão social</label>
              <input
                value={cliente.razaoSocial}
                onChange={(e) => setCliente({ ...cliente, razaoSocial: e.target.value })}
              />
            </div>
            <div>
              <label>Nome fantasia</label>
              <input
                value={cliente.nomeFantasia}
                onChange={(e) => setCliente({ ...cliente, nomeFantasia: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label>Endereço</label>
              <input
                value={cliente.endereco}
                onChange={(e) => setCliente({ ...cliente, endereco: e.target.value })}
              />
            </div>
            <div>
              <label>E-mail</label>
              <input
                value={cliente.email}
                onChange={(e) => setCliente({ ...cliente, email: e.target.value })}
              />
            </div>
            <div>
              <label>Telefone</label>
              <input
                value={cliente.telefone}
                onChange={(e) => setCliente({ ...cliente, telefone: e.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="card p-5 space-y-4">
          <h2 className="font-semibold">Qualificação técnica</h2>
          <p className="text-sm text-[#5b6b78]">
            As perguntas aparecem conforme as respostas — não é uma lista fixa.
          </p>
          {perguntas.map((p) => (
            <div key={p.id}>
              <label>{p.titulo}</label>
              {p.ajuda && <p className="text-xs text-[#5b6b78] mb-1">{p.ajuda}</p>}
              {p.tipo === "numero" && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    placeholder={p.placeholder}
                    value={ctx[p.id] == null ? "" : String(ctx[p.id])}
                    onChange={(e) =>
                      setCtx({
                        ...ctx,
                        [p.id]: e.target.value === "" ? undefined : Number(e.target.value),
                      })
                    }
                  />
                  {p.sufixo && <span className="text-sm text-[#5b6b78]">{p.sufixo}</span>}
                </div>
              )}
              {p.tipo === "booleano" && (
                <div className="flex gap-2">
                  {[true, false].map((v) => (
                    <button
                      type="button"
                      key={String(v)}
                      className={`btn ${ctx[p.id] === v ? "btn-primary" : "btn-ghost"}`}
                      onClick={() => setCtx({ ...ctx, [p.id]: v })}
                    >
                      {v ? "Sim" : "Não"}
                    </button>
                  ))}
                </div>
              )}
              {p.tipo === "escolha" && (
                <div className="grid gap-2">
                  {p.opcoes?.map((op) => (
                    <button
                      type="button"
                      key={String(op.valor)}
                      className={`btn text-left ${ctx[p.id] === op.valor ? "btn-primary" : "btn-ghost"}`}
                      onClick={() => setCtx({ ...ctx, [p.id]: op.valor as never })}
                    >
                      {op.rotulo}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div>
            <label>Observações</label>
            <textarea rows={3} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <button type="button" className="btn btn-primary" onClick={salvar}>
            Gerar orçamento
          </button>
        </section>
      </div>

      <aside className="card p-5 h-fit sticky top-6 space-y-3">
        <h2 className="font-semibold">Indicação ao vivo</h2>
        {rec.vazaoNecessariaM3h ? (
          <>
            <p className="text-sm">
              Vazão necessária: <strong>{m3h(rec.vazaoNecessariaM3h)}</strong>
            </p>
            <p className="text-xs text-[#5b6b78]">{rec.faixaTrocas?.motivo}</p>
            <ul className="text-sm space-y-2">
              {rec.unidades.map((u) => (
                <li key={u.produtoId}>
                  <strong>
                    {u.quantidade}× {u.nome}
                  </strong>
                  <div className="text-xs text-[#5b6b78]">{u.motivo}</div>
                </li>
              ))}
            </ul>
            {rec.alternativaCatalogo.length > 0 &&
              rec.alternativaCatalogo[0].produtoId !== rec.unidades[0]?.produtoId && (
                <p className="text-xs text-[#5b6b78]">
                  Pelo catálogo do fabricante: {rec.alternativaCatalogo[0].quantidade}×{" "}
                  {rec.alternativaCatalogo[0].nome}
                </p>
              )}
          </>
        ) : (
          <p className="text-sm text-[#5b6b78]">{rec.resumo}</p>
        )}
        {rec.alertas.map((a) => (
          <div
            key={a.codigo}
            className={`text-sm rounded-xl p-3 ${
              a.severidade === "critico"
                ? "bg-red-50 text-red-800"
                : a.severidade === "atencao"
                  ? "bg-amber-50 text-amber-900"
                  : "bg-cyan/10 text-navy"
            }`}
          >
            {a.mensagem}
          </div>
        ))}
        {rec.unidades.length > 0 && rec.unidades[0] && (
          <p className="text-xs text-[#5b6b78]">
            Preços de aluguel: pendentes. Venda usa tabela vigente ou “sob consulta”. Valor de
            referência: {brl(null)} até fechar os itens.
          </p>
        )}
      </aside>
    </div>
  );
}
