-- =====================================================================
-- TrainerHub - esquema do banco de dados (PostgreSQL / Supabase)
-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > Run.
-- Pode ser executado mais de uma vez sem erro.
-- =====================================================================

-- ---------- Tabelas --------------------------------------------------

create table if not exists public.profissionais (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  criado_em timestamptz not null default now()
);

create table if not exists public.alunos (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null default auth.uid() references public.profissionais (id) on delete cascade,
  nome text not null check (length(trim(nome)) > 0),
  telefone text,
  modalidade text not null default 'Presencial' check (modalidade in ('Presencial', 'Online')),
  mensalidade numeric(10,2) not null default 0 check (mensalidade >= 0),
  dia_vencimento int not null default 10 check (dia_vencimento between 1 and 28),
  objetivo text,
  preferencias text,
  lesoes text,
  restricoes text,
  observacoes text,
  consentimento_saude boolean not null default false,
  consentimento_em timestamptz,
  inicio date not null default current_date,
  criado_em timestamptz not null default now(),
  -- LGPD: dados de saúde só podem ser gravados com consentimento do aluno
  constraint saude_exige_consentimento check (
    consentimento_saude
    or (coalesce(trim(lesoes), '') = '' and coalesce(trim(restricoes), '') = '')
  )
);

create table if not exists public.horarios (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null default auth.uid() references public.profissionais (id) on delete cascade,
  aluno_id uuid not null references public.alunos (id) on delete cascade,
  dia_semana int not null check (dia_semana between 0 and 6), -- 0 = domingo
  hora time not null
);

create table if not exists public.fichas (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null default auth.uid() references public.profissionais (id) on delete cascade,
  aluno_id uuid not null unique references public.alunos (id) on delete cascade,
  nome text not null default 'Ficha inicial',
  atualizado_em timestamptz not null default now()
);

create table if not exists public.exercicios (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null default auth.uid() references public.profissionais (id) on delete cascade,
  ficha_id uuid not null references public.fichas (id) on delete cascade,
  ordem int not null default 0,
  nome text not null,
  series text,
  repeticoes text,
  carga text
);

create table if not exists public.avaliacoes (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null default auth.uid() references public.profissionais (id) on delete cascade,
  aluno_id uuid not null references public.alunos (id) on delete cascade,
  data date not null default current_date,
  peso numeric(5,1) not null check (peso > 0),
  gordura numeric(4,1) not null check (gordura >= 0 and gordura < 100),
  cintura numeric(5,1) not null check (cintura > 0)
);

create table if not exists public.mensalidades (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null default auth.uid() references public.profissionais (id) on delete cascade,
  aluno_id uuid not null references public.alunos (id) on delete cascade,
  mes date not null, -- sempre o dia 1 do mês
  valor numeric(10,2) not null,
  pago boolean not null default false,
  pago_em date,
  unique (aluno_id, mes)
);

create table if not exists public.historico (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null default auth.uid() references public.profissionais (id) on delete cascade,
  aluno_id uuid not null references public.alunos (id) on delete cascade,
  data timestamptz not null default now(),
  descricao text not null
);

create index if not exists alunos_prof_idx on public.alunos (profissional_id);
create index if not exists horarios_aluno_idx on public.horarios (aluno_id);
create index if not exists exercicios_ficha_idx on public.exercicios (ficha_id, ordem);
create index if not exists avaliacoes_aluno_idx on public.avaliacoes (aluno_id, data);
create index if not exists mensalidades_mes_idx on public.mensalidades (profissional_id, mes);
create index if not exists historico_aluno_idx on public.historico (aluno_id, data desc);

-- ---------- Segurança: Row Level Security (cada personal vê só os seus dados)

alter table public.profissionais enable row level security;
alter table public.alunos enable row level security;
alter table public.horarios enable row level security;
alter table public.fichas enable row level security;
alter table public.exercicios enable row level security;
alter table public.avaliacoes enable row level security;
alter table public.mensalidades enable row level security;
alter table public.historico enable row level security;

-- função auxiliar: o aluno pertence ao usuário logado?
create or replace function public.aluno_do_usuario(p_aluno uuid)
returns boolean language sql stable security invoker set search_path = public as $$
  select exists (select 1 from public.alunos a where a.id = p_aluno and a.profissional_id = auth.uid());
$$;

drop policy if exists "proprio perfil" on public.profissionais;
create policy "proprio perfil" on public.profissionais
  for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "proprios alunos" on public.alunos;
create policy "proprios alunos" on public.alunos
  for all to authenticated using (profissional_id = auth.uid()) with check (profissional_id = auth.uid());

drop policy if exists "proprios horarios" on public.horarios;
create policy "proprios horarios" on public.horarios
  for all to authenticated using (profissional_id = auth.uid())
  with check (profissional_id = auth.uid() and public.aluno_do_usuario(aluno_id));

drop policy if exists "proprias fichas" on public.fichas;
create policy "proprias fichas" on public.fichas
  for all to authenticated using (profissional_id = auth.uid())
  with check (profissional_id = auth.uid() and public.aluno_do_usuario(aluno_id));

drop policy if exists "proprios exercicios" on public.exercicios;
create policy "proprios exercicios" on public.exercicios
  for all to authenticated using (profissional_id = auth.uid())
  with check (profissional_id = auth.uid()
    and exists (select 1 from public.fichas f where f.id = ficha_id and f.profissional_id = auth.uid()));

drop policy if exists "proprias avaliacoes" on public.avaliacoes;
create policy "proprias avaliacoes" on public.avaliacoes
  for all to authenticated using (profissional_id = auth.uid())
  with check (profissional_id = auth.uid() and public.aluno_do_usuario(aluno_id));

drop policy if exists "proprias mensalidades" on public.mensalidades;
create policy "proprias mensalidades" on public.mensalidades
  for all to authenticated using (profissional_id = auth.uid())
  with check (profissional_id = auth.uid() and public.aluno_do_usuario(aluno_id));

drop policy if exists "proprio historico" on public.historico;
create policy "proprio historico" on public.historico
  for all to authenticated using (profissional_id = auth.uid())
  with check (profissional_id = auth.uid() and public.aluno_do_usuario(aluno_id));

-- ---------- Cria o perfil do profissional quando alguém se cadastra

create or replace function public.criar_profissional()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profissionais (id, nome)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nome', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_profissional();

-- perfis de usuários que já existiam antes deste script
insert into public.profissionais (id, nome)
select u.id, coalesce(u.raw_user_meta_data ->> 'nome', '') from auth.users u
on conflict (id) do nothing;

-- ---------- Registra a data do consentimento automaticamente

create or replace function public.marcar_consentimento()
returns trigger language plpgsql as $$
begin
  if new.consentimento_saude and (tg_op = 'INSERT' or not old.consentimento_saude) then
    new.consentimento_em := now();
  elsif not new.consentimento_saude then
    new.consentimento_em := null;
  end if;
  return new;
end;
$$;

drop trigger if exists alunos_consentimento on public.alunos;
create trigger alunos_consentimento
  before insert or update on public.alunos
  for each row execute function public.marcar_consentimento();

-- ---------- Salvar ficha de treino de uma vez (tudo ou nada) + histórico

create or replace function public.salvar_ficha(
  p_aluno uuid,
  p_nome text,
  p_exercicios jsonb,
  p_nota text default null
) returns void language plpgsql security invoker set search_path = public as $$
declare
  v_ficha uuid;
  v_antes text;
  v_depois text;
begin
  if not public.aluno_do_usuario(p_aluno) then
    raise exception 'Aluno não encontrado';
  end if;

  insert into public.fichas (aluno_id, nome, atualizado_em)
  values (p_aluno, coalesce(nullif(trim(p_nome), ''), 'Ficha'), now())
  on conflict (aluno_id) do update set nome = excluded.nome, atualizado_em = now()
  returning id into v_ficha;

  select coalesce(string_agg(nome, '|' order by ordem), '') into v_antes
  from public.exercicios where ficha_id = v_ficha;

  delete from public.exercicios where ficha_id = v_ficha;

  insert into public.exercicios (ficha_id, ordem, nome, series, repeticoes, carga)
  select v_ficha, (e.ordinality - 1)::int, trim(e.value ->> 'nome'), e.value ->> 'series',
         e.value ->> 'repeticoes', e.value ->> 'carga'
  from jsonb_array_elements(coalesce(p_exercicios, '[]'::jsonb)) with ordinality as e
  where coalesce(trim(e.value ->> 'nome'), '') <> '';

  select coalesce(string_agg(nome, '|' order by ordem), '') into v_depois
  from public.exercicios where ficha_id = v_ficha;

  insert into public.historico (aluno_id, descricao)
  values (p_aluno,
    format('Ficha "%s" atualizada%s%s',
      coalesce(nullif(trim(p_nome), ''), 'Ficha'),
      case when v_antes <> v_depois then ' (exercícios alterados)' else ' (séries, repetições ou cargas)' end,
      case when coalesce(trim(p_nota), '') <> '' then ': ' || trim(p_nota) else '.' end));
end;
$$;

-- ---------- Gera as mensalidades do mês para todos os alunos do usuário

create or replace function public.gerar_mensalidades(p_mes date)
returns void language sql security invoker set search_path = public as $$
  insert into public.mensalidades (aluno_id, mes, valor)
  select a.id, date_trunc('month', p_mes)::date, a.mensalidade
  from public.alunos a
  where a.profissional_id = auth.uid() and a.inicio <= (date_trunc('month', p_mes) + interval '1 month - 1 day')::date
  on conflict (aluno_id, mes) do nothing;
$$;

grant execute on function public.salvar_ficha(uuid, text, jsonb, text) to authenticated;
grant execute on function public.gerar_mensalidades(date) to authenticated;
grant execute on function public.aluno_do_usuario(uuid) to authenticated;
