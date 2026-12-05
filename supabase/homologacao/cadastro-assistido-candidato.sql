-- Candidato isolado para testes locais; não é migração de implantação.
begin;
create schema cadastro_assistido;
revoke all on schema cadastro_assistido from public, anon, authenticated, service_role;

create table cadastro_assistido.operadores (
  usuario_id uuid primary key references auth.users(id) on delete restrict,
  ativo boolean not null default false
);
create table cadastro_assistido.pre_cadastros (
  id uuid primary key default gen_random_uuid(),
  operador_id uuid not null references auth.users(id) on delete restrict,
  operacao_id uuid not null,
  papel text not null check (papel in ('cliente','profissional')),
  email text not null unique,
  canal_autorizacao text not null check (canal_autorizacao in ('whatsapp','presencial')),
  referencia_autorizacao uuid not null,
  criado_em timestamptz not null default clock_timestamp(),
  unique (operador_id, operacao_id)
);
create table cadastro_assistido.historico (
  pre_cadastro_id uuid primary key references cadastro_assistido.pre_cadastros(id) on delete restrict,
  ator_id uuid not null references auth.users(id) on delete restrict,
  acao text not null check (acao = 'pre_cadastro_registrado'),
  ocorrido_em timestamptz not null default clock_timestamp()
);
alter table cadastro_assistido.operadores enable row level security;
alter table cadastro_assistido.pre_cadastros enable row level security;
alter table cadastro_assistido.historico enable row level security;
revoke all on all tables in schema cadastro_assistido from public, anon, authenticated, service_role;

create function public.assistido_registrar_pre_cadastro(
  p_operacao_id uuid, p_papel text, p_email text, p_canal_autorizacao text, p_referencia_autorizacao uuid
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_ator uuid := auth.uid();
  v_claims jsonb := auth.jwt();
  v_prazo timestamptz;
  v_email text;
  v_id uuid;
  v_anterior cadastro_assistido.pre_cadastros%rowtype;
begin
  if v_ator is null or v_claims->>'role' is distinct from 'authenticated'
      or v_claims->'is_anonymous' is distinct from 'false'::jsonb
      or pg_catalog.jsonb_typeof(v_claims->'exp') is distinct from 'number'
      or coalesce(v_claims->>'session_id', '') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
  then raise exception 'Acesso negado' using errcode = '42501'; end if;

  select not_after into v_prazo from auth.sessions
    where id = (v_claims->>'session_id')::uuid and user_id = v_ator for share;
  if not found or (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
      or (v_prazo is not null and v_prazo <= clock_timestamp())
  then raise exception 'Acesso negado' using errcode = '42501'; end if;

  -- A permissão de operar chamados ou revisar perfis não concede esta função.
  perform 1 from cadastro_assistido.operadores where usuario_id = v_ator and ativo for update;
  if not found or (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
      or (v_prazo is not null and v_prazo <= clock_timestamp())
  then raise exception 'Acesso negado' using errcode = '42501'; end if;

  v_email := pg_catalog.lower(pg_catalog.btrim(p_email) collate "C");
  if p_operacao_id is null or p_referencia_autorizacao is null
      or p_papel is null or p_papel not in ('cliente','profissional')
      or p_canal_autorizacao is null or p_canal_autorizacao not in ('whatsapp','presencial')
      or v_email is null or pg_catalog.char_length(v_email) > 254
      or v_email !~ '^[a-z0-9_+.-]+@[a-z0-9-]+([.][a-z0-9-]+)+$'
      or p_email ~ '[[:cntrl:]]'
  then raise exception 'Dados inválidos para o pré-cadastro' using errcode = '22023'; end if;

  select * into v_anterior from cadastro_assistido.pre_cadastros
    where operador_id = v_ator and operacao_id = p_operacao_id;
  if found then
    if v_anterior.email is distinct from v_email or v_anterior.papel is distinct from p_papel
       or v_anterior.canal_autorizacao is distinct from p_canal_autorizacao
       or v_anterior.referencia_autorizacao is distinct from p_referencia_autorizacao
    then raise exception 'Operação já usada com dados diferentes' using errcode = '23505'; end if;
    return v_anterior.id;
  end if;

  if not exists (select 1 from auth.users where pg_catalog.lower(pg_catalog.btrim(email) collate "C") = v_email) then
    insert into cadastro_assistido.pre_cadastros (operador_id, operacao_id, papel, email, canal_autorizacao, referencia_autorizacao)
      values (v_ator, p_operacao_id, p_papel, v_email, p_canal_autorizacao, p_referencia_autorizacao)
      on conflict (email) do nothing returning id into v_id;
  end if;
  if v_id is null then
    raise exception 'Não foi possível iniciar outro cadastro para este contato' using errcode = '23505';
  end if;

  insert into cadastro_assistido.historico (pre_cadastro_id, ator_id, acao)
    values (v_id, v_ator, 'pre_cadastro_registrado');
  return v_id;
end;
$$;
alter function public.assistido_registrar_pre_cadastro(uuid,text,text,text,uuid) owner to postgres;
revoke all on function public.assistido_registrar_pre_cadastro(uuid,text,text,text,uuid) from public, anon, authenticated, service_role;
grant execute on function public.assistido_registrar_pre_cadastro(uuid,text,text,text,uuid) to authenticated;
commit;
