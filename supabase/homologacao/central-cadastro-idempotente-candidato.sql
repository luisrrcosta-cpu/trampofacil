-- Proposta para homologação. Não aplicar automaticamente.
-- Depende da migração central_rpc_autenticada_homologacao já revisada.
begin;
create table central_atendimento.cadastros_idempotentes (
  operador_id uuid not null references auth.users(id),
  operacao_id uuid not null,
  chamado_id uuid not null unique references central_atendimento.chamados(id),
  impressao bytea not null check (octet_length(impressao) = 32),
  primary key (operador_id, operacao_id)
);
alter table central_atendimento.cadastros_idempotentes enable row level security;
revoke all on table central_atendimento.cadastros_idempotentes from public, anon, authenticated, service_role;

create function public.central_registrar_chamado(
  p_operacao_id uuid, p_categoria text, p_urgencia text, p_bairro text
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_operador uuid := auth.uid();
  v_claims jsonb := auth.jwt();
  v_sessao uuid;
  v_prazo timestamptz;
  v_bairro text;
  v_impressao bytea;
  v_anterior bytea;
  v_id uuid;
begin
  -- Autorização também no reenvio, antes de consultar qualquer resultado existente.
  if v_operador is null or v_claims->>'role' is distinct from 'authenticated'
    or v_claims->'is_anonymous' is distinct from 'false'::jsonb
    or pg_catalog.jsonb_typeof(v_claims->'exp') is distinct from 'number'
    or coalesce(v_claims->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
  then raise exception 'Acesso negado' using errcode = '42501'; end if;

  v_sessao := (v_claims->>'session_id')::uuid;
  select not_after into v_prazo from auth.sessions
    where id = v_sessao and user_id = v_operador for share;
  if not found or (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
    or (v_prazo is not null and v_prazo <= clock_timestamp())
  then raise exception 'Acesso negado' using errcode = '42501'; end if;

  -- Mesma ordem de bloqueios da central: sessão e depois operador.
  -- A linha do operador serializa todas as suas tentativas, inclusive por duas abas.
  perform 1 from central_atendimento.operadores where usuario_id = v_operador and ativo for update;
  if not found or (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
    or (v_prazo is not null and v_prazo <= clock_timestamp())
  then raise exception 'Acesso negado' using errcode = '42501'; end if;

  v_bairro := pg_catalog.btrim(p_bairro);
  if p_operacao_id is null or p_categoria is null
    or p_categoria not in ('eletricista','encanador','chaveiro','manutencao-residencial')
    or p_urgencia is null or p_urgencia not in ('urgente','programado')
    or v_bairro is null or pg_catalog.char_length(v_bairro) not between 2 and 80
    or p_bairro ~ '[[:cntrl:]]'
  then raise exception 'Dados inválidos para registrar chamado' using errcode = '22023'; end if;

  v_impressao := pg_catalog.sha256(pg_catalog.convert_to(
    pg_catalog.jsonb_build_array(p_categoria,p_urgencia,v_bairro)::text,'UTF8'));
  select chamado_id, impressao into v_id, v_anterior from central_atendimento.cadastros_idempotentes
    where operador_id = v_operador and operacao_id = p_operacao_id;
  if found then
    if v_impressao is distinct from v_anterior then
      raise exception 'Operação já usada com dados diferentes' using errcode = '23505';
    end if;
    return v_id;
  end if;

  -- Gravação e vínculo acontecem na mesma transação; se um falhar, ambos voltam.
  v_id := central_atendimento.criar_chamado(p_categoria,p_urgencia,v_bairro);
  insert into central_atendimento.cadastros_idempotentes (operador_id,operacao_id,chamado_id,impressao)
    values (v_operador,p_operacao_id,v_id,v_impressao);
  return v_id;
end;
$$;
alter function public.central_registrar_chamado(uuid,text,text,text) owner to postgres;
revoke all on function public.central_registrar_chamado(uuid,text,text,text) from public, anon, authenticated, service_role;
grant execute on function public.central_registrar_chamado(uuid,text,text,text) to authenticated;
commit;
