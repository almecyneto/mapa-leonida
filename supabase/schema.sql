-- =====================================================================
-- Mapa Interativo de Leonida — banco (Supabase, plano gratuito)
-- Rode no Supabase › SQL Editor. Cria as tabelas de progresso e de
-- relatórios com RLS (cada usuário só vê e altera a própria linha).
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
