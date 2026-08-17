import { actionTransportadora } from "@/lib/actions";
import { lerStore } from "@/lib/store";

export default async function TransportadorasPage() {
  const store = lerStore();
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold">Transportadoras e frete</h1>
        <p className="text-sm text-[#5b6b78]">
          Fase 2: cadastro agora; disparo automático via Z-API entra depois. Respostas cairão em fila
          para você escolher a melhor cotação.
        </p>
      </div>
      <form action={actionTransportadora} className="card p-5 space-y-3">
        <div>
          <label>Nome</label>
          <input name="nome" required />
        </div>
        <div>
          <label>WhatsApp</label>
          <input name="whatsapp" placeholder="5511999999999" required />
        </div>
        <button className="btn btn-primary" type="submit">
          Cadastrar
        </button>
      </form>
      <div className="card p-5">
        {store.transportadoras.length === 0 ? (
          <p className="text-sm text-[#5b6b78]">Nenhuma transportadora cadastrada.</p>
        ) : (
          <ul className="text-sm space-y-2">
            {store.transportadoras.map((t) => (
              <li key={t.id}>
                {t.nome} · {t.whatsapp}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
