# Sistema de Gestão — Representação TopClima

App Next.js (web responsiva) + API Node nas rotas do próprio Next. Banco previsto: PostgreSQL via Supabase. Enquanto o projeto Supabase não estiver ligado, o sistema grava em `data/store.json` (modo local).

## Onde está

Repositório: `frankbrunoo/-fundamentals-JavaScript`  
Pasta: raiz do repo (junto com os arquivos antigos de estudo de JavaScript).

## Como rodar

```bash
cp .env.example .env.local
npm install
npm test
npm run dev
```

Acesse `http://localhost:3000`. Login local: `AUTH_EMAIL` / `AUTH_PASSWORD` do `.env.local`.

## Módulos

1. **Produtos** — catálogo seed, faixas técnicas vs. fabricante, versionamento de preço (PDF mensal).
2. **Orçamentos** — formulário dinâmico + motor de vazão + PDF.
3. **Webhook de atendimento** — `POST /api/webhook/atendimento` (header `x-webhook-secret`) cria orçamento em aberto.
4. **Frete / Z-API** — cadastro de transportadoras pronto; disparo WhatsApp na fase 2.
5. **Financeiro** — pipeline e previsto × confirmado.

## Motor técnico

`Vazão (m³/h) = Área (m²) × Pé-direito (m) × Trocas/h`

| Ambiente | Trocas/h |
|---|---|
| Comercial comum | 15–20 |
| Público sentado/parado | 20–25 |
| Industrial | 25–30+ |

Perguntas condicionais (aparecem/somem): forro, 1 parede → abertura oposta, uso esporádico → venda x aluguel, público → prioriza parede/teto.

**Exaustores:** fora da indicação automática por enquanto (liga em Configurações).

## Pendências

- [ ] Tabela de preços de aluguel
- [ ] Confirmar nome fantasia/representante no PDF (hoje: Representação TopClima / Frank Bruno — editável em Configurações)
- [ ] Validar faixas em `data/produtos_seed.json` (`area_origem`)
- [ ] Confirmar exaustores em áreas > 500 m²

## Supabase

1. Crie o projeto e rode `supabase/migrations/20260817120000_init.sql`.
2. Preencha `NEXT_PUBLIC_SUPABASE_URL` e as chaves no `.env.local`.
3. Backup automático e Auth nativos do Supabase.

CNPJ, endereço e financeiro são criptografados em AES-256-GCM (`ENCRYPTION_KEY`) no modo local. No Supabase, as colunas correspondentes são `bytea` + RLS.

## Hospedagem

Vercel (frontend/API) + Supabase (banco). Em produção não use o arquivo `data/store.json` — o filesystem da Vercel não persiste.
