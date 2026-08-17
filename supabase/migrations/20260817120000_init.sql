-- Sistema de Gestão — Representação TopClima
-- Aplicar no SQL Editor do Supabase (ou via CLI).
-- RLS ligado em todas as tabelas do schema public.
-- Autorização usa profiles.role (não user_metadata).

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  role text not null default 'vendedor' check (role in ('admin', 'vendedor', 'financeiro')),
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.access_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id),
  email text,
  acao text not null,
  recurso text,
  ip inet,
  created_at timestamptz not null default now()
);
create index if not exists access_logs_created_at_idx on public.access_logs (created_at desc);

create table if not exists public.empresa (
  id uuid primary key default gen_random_uuid(),
  nome_fantasia text not null default 'Representação TopClima',
  razao_social text,
  representante text,
  email text,
  telefone text,
  endereco_encriptado bytea,
  incluir_exaustores_areas_grandes boolean not null default false,
  area_limite_exaustor_m2 numeric not null default 500,
  updated_at timestamptz not null default now()
);

create table if not exists public.produtos (
  id text primary key,
  sku text unique,
  nome text not null,
  linha text not null,
  tipo text not null check (tipo in ('climatizador', 'exaustor', 'peca')),
  instalacao text not null,
  vazao_m3h numeric,
  area_catalogo_max_m2 numeric,
  area_recomendada_min_m2 numeric,
  area_recomendada_max_m2 numeric,
  area_origem jsonb not null default '{}',
  potencia_w numeric,
  consumo_kwh numeric,
  motor_cv numeric,
  reservatorio_l numeric,
  peso_kg numeric,
  dimensoes jsonb,
  discreto boolean not null default false,
  indica_automatico boolean not null default true,
  variante_de text references public.produtos (id),
  cor text,
  url_catalogo text,
  especificacoes jsonb,
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.precos_venda (
  id uuid primary key default gen_random_uuid(),
  produto_id text not null references public.produtos (id),
  versao int not null,
  vigente_de date not null,
  vigente_ate date,
  preco_vista numeric,
  preco_parcelado numeric,
  parcelas int,
  origem text not null,
  arquivo_pdf_url text,
  observacao text,
  created_at timestamptz not null default now()
);
create index if not exists precos_venda_produto_idx on public.precos_venda (produto_id, vigente_ate);

create table if not exists public.precos_aluguel (
  id uuid primary key default gen_random_uuid(),
  produto_id text not null references public.produtos (id),
  versao int not null,
  vigente_de date not null,
  vigente_ate date,
  periodo text not null check (periodo in ('diario', 'semanal', 'mensal', 'evento')),
  preco numeric,
  origem text not null,
  arquivo_pdf_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  cnpj_encriptado bytea,
  cnpj_hash text,
  razao_social_encriptado bytea,
  nome_fantasia text,
  responsavel_encriptado bytea,
  email_encriptado bytea,
  telefone_encriptado bytea,
  endereco_encriptado bytea,
  created_at timestamptz not null default now()
);
create index if not exists clientes_cnpj_hash_idx on public.clientes (cnpj_hash);

create table if not exists public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  cliente_id uuid references public.clientes (id),
  status text not null default 'aberto' check (status in ('aberto', 'enviado', 'aprovado', 'recusado', 'expirado')),
  origem text not null default 'manual',
  modalidade text not null default 'venda',
  contexto jsonb not null default '{}',
  recomendacao jsonb,
  valor_total numeric,
  observacoes text,
  created_by uuid references public.profiles (id),
  enviado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orcamentos_status_idx on public.orcamentos (status, created_at desc);

create table if not exists public.orcamento_itens (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references public.orcamentos (id) on delete cascade,
  produto_id text references public.produtos (id),
  nome text not null,
  quantidade int not null default 1,
  preco_unitario numeric,
  papel text not null default 'principal',
  modalidade text not null default 'venda'
);

create table if not exists public.transportadoras (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  whatsapp text not null,
  ativo boolean not null default true
);

create table if not exists public.cotacoes_frete (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references public.orcamentos (id) on delete cascade,
  transportadora_id uuid not null references public.transportadoras (id),
  status text not null default 'pendente',
  mensagem_enviada text,
  resposta text,
  valor numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.lancamentos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('entrada', 'saida')),
  categoria text not null,
  descricao text,
  valor numeric not null,
  previsto_em date,
  confirmado_em date,
  orcamento_id uuid references public.orcamentos (id),
  created_at timestamptz not null default now()
);

create table if not exists public.webhooks_atendimento (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null,
  orcamento_id uuid references public.orcamentos (id),
  processado boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.access_logs enable row level security;
alter table public.empresa enable row level security;
alter table public.produtos enable row level security;
alter table public.precos_venda enable row level security;
alter table public.precos_aluguel enable row level security;
alter table public.clientes enable row level security;
alter table public.orcamentos enable row level security;
alter table public.orcamento_itens enable row level security;
alter table public.transportadoras enable row level security;
alter table public.cotacoes_frete enable row level security;
alter table public.lancamentos enable row level security;
alter table public.webhooks_atendimento enable row level security;

create policy "authenticated_select_produtos" on public.produtos for select to authenticated using (true);
create policy "authenticated_select_precos_v" on public.precos_venda for select to authenticated using (true);
create policy "authenticated_select_precos_a" on public.precos_aluguel for select to authenticated using (true);
create policy "authenticated_all_orcamentos" on public.orcamentos for all to authenticated using (true) with check (true);
create policy "authenticated_all_itens" on public.orcamento_itens for all to authenticated using (true) with check (true);
create policy "authenticated_all_clientes" on public.clientes for all to authenticated using (true) with check (true);
create policy "authenticated_select_empresa" on public.empresa for select to authenticated using (true);
create policy "authenticated_select_logs" on public.access_logs for select to authenticated using (true);
create policy "authenticated_all_finance" on public.lancamentos for all to authenticated using (true) with check (true);
create policy "authenticated_all_frete" on public.transportadoras for all to authenticated using (true) with check (true);
create policy "authenticated_all_cotacoes" on public.cotacoes_frete for all to authenticated using (true) with check (true);
create policy "own_profile" on public.profiles for select to authenticated using (id = auth.uid());
