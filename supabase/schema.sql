-- =====================================================================
-- O Corre (mapa do GTA VI) — banco (Supabase, plano gratuito)
-- Rode no Supabase › SQL Editor. Cria as tabelas de progresso e de
-- relatórios com RLS (cada usuário só vê e altera a própria linha) e a
-- função para o jogador apagar a própria conta (LGPD).
-- Pode rodar de novo sem medo: tudo usa "if not exists" / "or replace".
-- =====================================================================

create table if not exists public.progresso (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,   -- { completed, notes, customMarkers, manualTrophies, favSubs }
  updated_at timestamptz not null default now(),
  constraint progresso_tamanho check (pg_column_size(data) < 512000)
);
alter table public.progresso enable row level security;

drop policy if exists "progresso: ler o próprio" on public.progresso;
create policy "progresso: ler o próprio" on public.progresso
  for select using (auth.uid() = user_id);
drop policy if exists "progresso: criar o próprio" on public.progresso;
create policy "progresso: criar o próprio" on public.progresso
  for insert with check (auth.uid() = user_id);
drop policy if exists "progresso: alterar o próprio" on public.progresso;
create policy "progresso: alterar o próprio" on public.progresso
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "progresso: apagar o próprio" on public.progresso;
create policy "progresso: apagar o próprio" on public.progresso
  for delete using (auth.uid() = user_id);

-- Relatórios de erro: qualquer visitante pode enviar (com ou sem login);
-- ninguém lê pela API pública. Modere pelo painel do Supabase.
create table if not exists public.relatorios (
  id         bigint generated always as identity primary key,
  marker_id  text not null check (char_length(marker_id) <= 80),
  tipo       text not null check (char_length(tipo) <= 80),
  descricao  text not null default '' check (char_length(descricao) <= 1500),
  dados      jsonb,
  user_id    uuid references auth.users (id) on delete set null,
  status     text not null default 'novo' check (status in ('novo', 'em-analise', 'corrigido', 'descartado')),
  criado_em  timestamptz not null default now()
);
alter table public.relatorios enable row level security;

drop policy if exists "relatorios: enviar" on public.relatorios;
create policy "relatorios: enviar" on public.relatorios
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

create index if not exists relatorios_marker_idx on public.relatorios (marker_id, criado_em desc);

-- Apagar a própria conta (botão "Apagar minha conta" no site).
-- Apaga o usuário do login; o progresso some junto (on delete cascade) e os
-- relatórios enviados ficam sem dono (on delete set null).
create or replace function public.apagar_minha_conta()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;

-- Contador de acessos (3.11), para hospedagem SEM PHP. Com PHP, o site usa o contador.php e isto fica sem uso.
-- Começa em 200. A tabela não tem regra de leitura nem de escrita: só a função mexe nela.
-- O site já evita contar F5 e abas repetidas (1 vez por sessão, 30 min); aqui só soma ou lê.
create table if not exists public.contador_acessos (
  id    int primary key check (id = 1),
  total bigint not null default 200 check (total >= 200)
);
insert into public.contador_acessos (id, total) values (1, 200) on conflict (id) do nothing;
alter table public.contador_acessos enable row level security;

create or replace function public.contar_visita(somar boolean default false)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare t bigint;
begin
  if somar then
    update public.contador_acessos set total = total + 1 where id = 1 returning total into t;
  else
    select total into t from public.contador_acessos where id = 1;
  end if;
  return coalesce(t, 200);
end;
$$;
revoke all on function public.contar_visita(boolean) from public;
grant execute on function public.contar_visita(boolean) to anon, authenticated;
