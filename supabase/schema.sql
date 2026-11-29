-- =====================================================================
-- O Corre (mapa do GTA VI) — banco (Supabase, plano gratuito)
-- Rode no Supabase › SQL Editor. Cria as tabelas de progresso e de
-- relatórios com RLS (cada usuário só vê e altera a própria linha) e a
-- função para o jogador apagar a própria conta (LGPD).
-- 3.11: contador de acessos · 3.16: dicas "Eu sei como faz" (com moderação) e acessos por dia.
-- Pode rodar de novo sem medo: tudo usa "if not exists" / "or replace".
-- Atualizando de uma versão antiga? Rode o arquivo inteiro de novo: o que já existe fica como está.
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

-- Acessos por dia (3.16): a mesma função soma no total e no dia.
create table if not exists public.acessos_dia (
  dia    date primary key,
  visitas int not null default 0 check (visitas >= 0)
);
alter table public.acessos_dia enable row level security;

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
    insert into public.acessos_dia (dia, visitas) values ((now() at time zone 'America/Sao_Paulo')::date, 1)
      on conflict (dia) do update set visitas = public.acessos_dia.visitas + 1;
  else
    select total into t from public.contador_acessos where id = 1;
  end if;
  return coalesce(t, 200);
end;
$$;
revoke all on function public.contar_visita(boolean) from public;
grant execute on function public.contar_visita(boolean) to anon, authenticated;

-- =====================================================================
-- "Eu sei como faz" (3.16): dicas dos jogadores para o que a fonte ainda não diz.
-- Ninguém lê nem grava a tabela direto: só pelas funções abaixo.
-- Toda dica entra como "pendente" e só aparece no site depois que um moderador aprova.
-- Anti-spam sem guardar IP: um código embaralhado que muda todo dia (md5 de IP + data).
-- =====================================================================
create table if not exists public.contribuicoes (
  id           bigint generated always as identity primary key,
  pin_id       text not null check (char_length(pin_id) between 1 and 80),
  pergunta     text check (char_length(pergunta) <= 300),        -- qual "a fonte ainda não diz" a dica responde (ou nulo)
  texto        text not null check (char_length(texto) between 20 and 1500),
  apelido      text check (char_length(apelido) <= 40),           -- como a pessoa quer aparecer (opcional)
  user_id      uuid references auth.users (id) on delete set null,
  quem         text not null default '',                          -- código do dia, só para o limite de envios
  status       text not null default 'pendente' check (status in ('pendente', 'aprovado', 'recusado')),
  criado_em    timestamptz not null default now(),
  moderado_em  timestamptz,
  moderado_por uuid references auth.users (id) on delete set null
);
alter table public.contribuicoes enable row level security;
create index if not exists contribuicoes_pin_idx on public.contribuicoes (pin_id, status);
create index if not exists contribuicoes_fila_idx on public.contribuicoes (status, criado_em);
create index if not exists contribuicoes_quem_idx on public.contribuicoes (quem, criado_em desc);

-- Quem pode aprovar. Para virar moderador, rode UMA vez (com o SEU e-mail de login no site):
--   insert into public.moderadores (user_id) select id from auth.users where email = 'SEU_EMAIL_AQUI';
create table if not exists public.moderadores (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.moderadores enable row level security;

create or replace function public.enviar_contribuicao(p_pin text, p_texto text, p_pergunta text default null, p_apelido text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  h json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  ip text := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1), '');
  v_quem text := md5(coalesce(auth.uid()::text, btrim(ip)) || '|' || current_date::text || '|o-corre');
  v_texto text := btrim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g'));
  v_pin text := btrim(coalesce(p_pin, ''));
  v_apelido text := nullif(btrim(regexp_replace(coalesce(p_apelido, ''), '\s+', ' ', 'g')), '');
  v_pergunta text := nullif(btrim(coalesce(p_pergunta, '')), '');
begin
  if v_pin !~ '^[A-Za-z0-9:_.-]{1,80}$' then raise exception 'pin-invalido'; end if;
  if char_length(v_texto) < 20 then raise exception 'dica-curta'; end if;
  if char_length(v_texto) > 1500 then raise exception 'dica-longa'; end if;
  if v_texto ~* '(https?://|www\.|\.com(\.br)?\b|@\S+\.\S+)' then raise exception 'sem-links'; end if;
  if v_apelido is not null and (char_length(v_apelido) > 40 or v_apelido ~* '(https?://|www\.)') then raise exception 'apelido-invalido'; end if;
  if char_length(coalesce(v_pergunta, '')) > 300 then v_pergunta := left(v_pergunta, 300); end if;
  -- limites: 6 por hora e 20 por dia por pessoa; a fila inteira não passa de 500 pendentes
  if (select count(*) from public.contribuicoes where quem = v_quem and criado_em > now() - interval '1 hour') >= 6
     or (select count(*) from public.contribuicoes where quem = v_quem and criado_em > now() - interval '1 day') >= 20 then
    raise exception 'muitas-agora';
  end if;
  if (select count(*) from public.contribuicoes where status = 'pendente') >= 500 then raise exception 'fila-cheia'; end if;
  if exists (select 1 from public.contribuicoes where pin_id = v_pin and lower(texto) = lower(v_texto) and status <> 'recusado') then
    return 'ok'; -- a mesma dica já está na fila: não duplica
  end if;
  insert into public.contribuicoes (pin_id, pergunta, texto, apelido, user_id, quem)
  values (v_pin, v_pergunta, v_texto, v_apelido, auth.uid(), v_quem);
  return 'ok';
end;
$$;
revoke all on function public.enviar_contribuicao(text, text, text, text) from public;
grant execute on function public.enviar_contribuicao(text, text, text, text) to anon, authenticated;

-- Dicas aprovadas de um ponto (as 30 mais novas). É o que o site mostra em "A comunidade conta".
create or replace function public.contribuicoes_aprovadas(p_pin text)
returns table (id bigint, pergunta text, texto text, apelido text, aprovado_em date)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.pergunta, c.texto, c.apelido, c.moderado_em::date
  from public.contribuicoes c
  where c.pin_id = p_pin and c.status = 'aprovado'
  order by c.moderado_em desc nulls last
  limit 30;
$$;
revoke all on function public.contribuicoes_aprovadas(text) from public;
grant execute on function public.contribuicoes_aprovadas(text) to anon, authenticated;

create or replace function public.sou_moderador()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.moderadores m where m.user_id = auth.uid());
$$;
revoke all on function public.sou_moderador() from public, anon;
grant execute on function public.sou_moderador() to authenticated;

-- Fila de moderação (só moderador). p_status: 'pendente' (padrão) ou 'aprovado' (para tirar do ar depois).
create or replace function public.listar_contribuicoes(p_status text default 'pendente', p_limite int default 50)
returns table (id bigint, pin_id text, pergunta text, texto text, apelido text, criado_em timestamptz, logado boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not exists (select 1 from public.moderadores m where m.user_id = auth.uid()) then raise exception 'sem-permissao'; end if;
  if p_status not in ('pendente', 'aprovado') then raise exception 'status-invalido'; end if;
  return query
    select c.id, c.pin_id, c.pergunta, c.texto, c.apelido, c.criado_em, c.user_id is not null
    from public.contribuicoes c
    where c.status = p_status
    order by case when p_status = 'pendente' then c.criado_em end asc, c.moderado_em desc
    limit least(greatest(coalesce(p_limite, 50), 1), 200);
end;
$$;
revoke all on function public.listar_contribuicoes(text, int) from public, anon;
grant execute on function public.listar_contribuicoes(text, int) to authenticated;

-- Aprovar, recusar ou tirar do ar (recusar uma aprovada). p_texto corrige erros de digitação antes de aprovar.
create or replace function public.moderar_contribuicao(p_id bigint, p_status text, p_texto text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_texto text := nullif(btrim(coalesce(p_texto, '')), '');
begin
  if not exists (select 1 from public.moderadores m where m.user_id = auth.uid()) then raise exception 'sem-permissao'; end if;
  if p_status not in ('aprovado', 'recusado') then raise exception 'status-invalido'; end if;
  if v_texto is not null and char_length(v_texto) not between 20 and 1500 then raise exception 'dica-longa'; end if;
  update public.contribuicoes
     set status = p_status, texto = coalesce(v_texto, texto), moderado_em = now(), moderado_por = auth.uid()
   where id = p_id;
  if not found then raise exception 'nao-achei'; end if;
end;
$$;
revoke all on function public.moderar_contribuicao(bigint, text, text) from public, anon;
grant execute on function public.moderar_contribuicao(bigint, text, text) to authenticated;

-- =====================================================================
-- Acessos por dia (3.16), para hospedagem SEM PHP (com PHP, o contador.php guarda os dias).
-- A contar_visita (lá em cima) também soma no dia, em horário de Brasília.
-- acessos_por_dia devolve os últimos dias para a página estatisticas.html.
-- =====================================================================

create or replace function public.acessos_por_dia(p_dias int default 30)
returns table (dia date, visitas int)
language sql
stable
security definer
set search_path = ''
as $$
  select a.dia, a.visitas from public.acessos_dia a
  where a.dia > (now() at time zone 'America/Sao_Paulo')::date - least(greatest(coalesce(p_dias, 30), 1), 400)
  order by a.dia;
$$;
revoke all on function public.acessos_por_dia(int) from public;
grant execute on function public.acessos_por_dia(int) to anon, authenticated;
