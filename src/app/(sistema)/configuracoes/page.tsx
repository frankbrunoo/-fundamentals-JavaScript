import { actionSalvarEmpresa } from "@/lib/actions";
import { lerStore } from "@/lib/store";

export default async function ConfigPage() {
  const store = lerStore();
  const e = store.empresa;

  async function salvar(formData: FormData) {
    "use server";
    await actionSalvarEmpresa({
      nomeFantasia: String(formData.get("nomeFantasia") || ""),
      razaoSocial: String(formData.get("razaoSocial") || ""),
      representante: String(formData.get("representante") || ""),
      email: String(formData.get("email") || ""),
      telefone: String(formData.get("telefone") || ""),
      endereco: String(formData.get("endereco") || ""),
      incluirExaustoresAreasGrandes: formData.get("incluirExaustores") === "on",
      areaLimiteExaustorM2: Number(formData.get("areaLimite") || 500),
    });
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold">Configurações</h1>
        <p className="text-sm text-[#5b6b78]">
          Nome fantasia e representante entram no cabeçalho do PDF. Exaustores em áreas grandes ficam
          desligados no motor até você confirmar.
        </p>
      </div>
      <form action={salvar} className="card p-5 space-y-3">
        <div>
          <label>Nome fantasia (PDF)</label>
          <input name="nomeFantasia" defaultValue={e.nomeFantasia} />
        </div>
        <div>
          <label>Razão social</label>
          <input name="razaoSocial" defaultValue={e.razaoSocial} />
        </div>
        <div>
          <label>Representante</label>
          <input name="representante" defaultValue={e.representante} />
        </div>
        <div>
          <label>E-mail</label>
          <input name="email" defaultValue={e.email} />
        </div>
        <div>
          <label>Telefone</label>
          <input name="telefone" defaultValue={e.telefone} />
        </div>
        <div>
          <label>Endereço</label>
          <input name="endereco" defaultValue={e.endereco} />
        </div>
        <div>
          <label>Área (m²) a partir da qual considerar exaustor</label>
          <input name="areaLimite" type="number" defaultValue={e.areaLimiteExaustorM2} />
        </div>
        <label className="flex items-center gap-2 font-medium">
          <input
            className="w-auto"
            type="checkbox"
            name="incluirExaustores"
            defaultChecked={e.incluirExaustoresAreasGrandes}
          />
          Incluir exaustores na indicação automática em áreas grandes
        </label>
        <button className="btn btn-primary" type="submit">
          Salvar
        </button>
      </form>

      <section className="card p-5">
        <h2 className="font-semibold mb-2">Log de acesso</h2>
        <ul className="text-sm space-y-1 max-h-80 overflow-auto">
          {store.accessLogs.slice(0, 50).map((l) => (
            <li key={l.id}>
              {l.createdAt.slice(0, 19).replace("T", " ")} · {l.email} · {l.acao} · {l.recurso}
            </li>
          ))}
          {store.accessLogs.length === 0 && (
            <li className="text-[#5b6b78]">Nenhum acesso registrado ainda.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
