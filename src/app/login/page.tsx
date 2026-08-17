import { actionLogin } from "@/lib/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  return (
    <div className="min-h-screen grid place-items-center bg-[#0b1f33] px-4">
      <form action={actionLogin} className="card w-full max-w-md p-8 space-y-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-cyan font-semibold">
            Representação TopClima
          </p>
          <h1 className="text-2xl font-semibold mt-1">Entrar no sistema</h1>
          <p className="text-sm text-[#5b6b78] mt-1">
            Autenticação obrigatória. Cada acesso fica no log (LGPD).
          </p>
        </div>
        {erro && (
          <p className="text-sm text-red-600">E-mail ou senha inválidos.</p>
        )}
        <div>
          <label htmlFor="email">E-mail</label>
          <input id="email" name="email" type="email" required defaultValue="admin@topclima.local" />
        </div>
        <div>
          <label htmlFor="senha">Senha</label>
          <input id="senha" name="senha" type="password" required />
        </div>
        <button className="btn btn-primary w-full" type="submit">
          Entrar
        </button>
        <p className="text-xs text-[#5b6b78]">
          Local: <code>admin@topclima.local</code> / senha definida em <code>AUTH_PASSWORD</code>.
        </p>
      </form>
    </div>
  );
}
