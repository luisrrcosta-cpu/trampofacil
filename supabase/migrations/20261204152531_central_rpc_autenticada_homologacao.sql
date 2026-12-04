-- Gerada com Supabase CLI 2.81.3: migration new central_rpc_autenticada_homologacao.
-- Upgrade da base privada existente; somente homologação após validação.
-- Não cria tabelas, operadores, sessões ou chamados; não modifica dados existentes.
begin;
do $preflight$
begin
 if current_user <> 'postgres' then raise exception 'Implantação exige proprietário postgres'; end if;
 if to_regclass('central_atendimento.chamados') is null
 or to_regclass('central_atendimento.operadores') is null
 or to_regclass('central_atendimento.historico') is null
 or to_regclass('auth.sessions') is null
 or to_regprocedure('central_atendimento.transitar(uuid,text,text,uuid)') is null then
 raise exception 'Base privada da central ausente; não aplicar upgrade isoladamente'; end if;
 if exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='central_atendimento' and c.relname in ('chamados','operadores','historico')
 and not c.relrowsecurity) then raise exception 'RLS da base privada obrigatória'; end if;
end;
$preflight$;
create or replace function central_atendimento.criar_chamado(p_categoria text,p_urgencia text,p_bairro text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_operador uuid := auth.uid(); v_id uuid; v_claims jsonb := auth.jwt();
 v_sessao uuid; v_prazo timestamptz;
begin
 -- Claims somente do gateway autenticado; não aceitar identidade no payload.
 if v_operador is null or v_claims->>'role' is distinct from 'authenticated'
 or v_claims->'is_anonymous' is distinct from 'false'::jsonb
 or jsonb_typeof(v_claims->'exp') is distinct from 'number'
 or coalesce(v_claims->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 v_sessao := (v_claims->>'session_id')::uuid;
 -- Ordem de locks: sessão, depois operador. Revogação não remove evidência.
 select not_after into v_prazo from auth.sessions
 where id=v_sessao and user_id=v_operador for share;
 if not found or (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
 or (v_prazo is not null and v_prazo <= clock_timestamp()) then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 perform 1 from central_atendimento.operadores where usuario_id=v_operador and ativo for update;
 if not found then raise exception 'Acesso negado' using errcode='42501'; end if;
 -- A espera pelo operador não estende a validade da autenticação.
 if (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
 or (v_prazo is not null and v_prazo <= clock_timestamp()) then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 if p_bairro is null or p_bairro ~ '[[:cntrl:]]' then raise exception 'Bairro inválido' using errcode='22023'; end if;
 insert into central_atendimento.chamados(categoria,urgencia,bairro)
 values(p_categoria,p_urgencia,btrim(p_bairro)) returning id into v_id;
 return v_id;
end;
$$;
revoke all on function central_atendimento.criar_chamado(text,text,text) from public,anon,authenticated,service_role;

create or replace function central_atendimento.consultar_fila(p_limite integer default 20,p_offset integer default 0)
returns table(id uuid,categoria text,urgencia text,bairro text,estado text,criado_em timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare v_operador uuid := auth.uid(); v_claims jsonb := auth.jwt();
 v_sessao uuid; v_prazo timestamptz;
begin
 -- Claims somente do gateway autenticado; não aceitar identidade no payload.
 if v_operador is null or v_claims->>'role' is distinct from 'authenticated'
 or v_claims->'is_anonymous' is distinct from 'false'::jsonb
 or jsonb_typeof(v_claims->'exp') is distinct from 'number'
 or coalesce(v_claims->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 v_sessao := (v_claims->>'session_id')::uuid;
 -- Ordem de locks: sessão, depois operador. Revogação não remove evidência.
 select s.not_after into v_prazo from auth.sessions s
 where s.id=v_sessao and s.user_id=v_operador for share;
 if not found or (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
 or (v_prazo is not null and v_prazo <= clock_timestamp()) then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 perform 1 from central_atendimento.operadores where usuario_id=v_operador and ativo for update;
 if not found then raise exception 'Acesso negado' using errcode='42501'; end if;
 -- A espera pelo operador não estende a validade da autenticação.
 if (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
 or (v_prazo is not null and v_prazo <= clock_timestamp()) then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 if p_limite is null or p_limite not between 1 and 100 or p_offset is null or p_offset not between 0 and 10000 then raise exception 'Paginação inválida' using errcode='22023'; end if;
 return query select c.id,c.categoria,c.urgencia,c.bairro,c.estado,c.criado_em
 from central_atendimento.chamados c
 where c.estado in ('novo','aguardando_profissional')
 order by (c.urgencia='urgente') desc,c.criado_em,c.id
 limit p_limite offset p_offset;
end;
$$;
revoke all on function central_atendimento.consultar_fila(integer,integer) from public,anon,authenticated,service_role;

create or replace function central_atendimento.transitar_autorizado(p_id uuid,p_anterior text,p_novo text)
returns void language plpgsql security invoker set search_path = '' as $$
declare v_operador uuid := auth.uid(); v_claims jsonb := auth.jwt();
 v_sessao uuid; v_prazo timestamptz;
begin
 -- Claims somente do gateway autenticado; não aceitar identidade no payload.
 if v_operador is null or v_claims->>'role' is distinct from 'authenticated'
 or v_claims->'is_anonymous' is distinct from 'false'::jsonb
 or jsonb_typeof(v_claims->'exp') is distinct from 'number'
 or coalesce(v_claims->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 v_sessao := (v_claims->>'session_id')::uuid;
 -- Ordem de locks: sessão, depois operador. Revogação não remove evidência.
 select s.not_after into v_prazo from auth.sessions s
 where s.id=v_sessao and s.user_id=v_operador for share;
 if not found or (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
 or (v_prazo is not null and v_prazo <= clock_timestamp()) then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 perform 1 from central_atendimento.operadores where usuario_id=v_operador and ativo for update;
 if not found then raise exception 'Acesso negado' using errcode='42501'; end if;
 perform 1 from central_atendimento.chamados where id=p_id for update;
 -- A espera pelo chamado ou pelo operador não estende a validade da autenticação.
 if (v_claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
 or (v_prazo is not null and v_prazo <= clock_timestamp()) then
 raise exception 'Acesso negado' using errcode='42501'; end if;
 perform central_atendimento.transitar(p_id,p_anterior,p_novo,v_operador);
end;
$$;
revoke all on function central_atendimento.transitar_autorizado(uuid,text,text) from public,anon,authenticated,service_role;

create or replace function public.central_criar_chamado(p_categoria text,p_urgencia text,p_bairro text)
returns uuid language sql security definer set search_path='' as $$
 select central_atendimento.criar_chamado(p_categoria,p_urgencia,p_bairro);
$$;
create or replace function public.central_consultar_fila(p_limite integer default 20,p_offset integer default 0)
returns table(id uuid,categoria text,urgencia text,bairro text,estado text,criado_em timestamptz)
language sql security definer set search_path='' as $$
 select * from central_atendimento.consultar_fila(p_limite,p_offset);
$$;
create or replace function public.central_transitar_chamado(p_id uuid,p_anterior text,p_novo text)
returns void language sql security definer set search_path='' as $$
 select central_atendimento.transitar_autorizado(p_id,p_anterior,p_novo);
$$;
-- Somente os wrappers elevam privilégios; identidade deriva dos claims do gateway.
-- As validações de sessão e operador executam dentro da mesma transação.
revoke all on function public.central_criar_chamado(text,text,text),
 public.central_consultar_fila(integer,integer),public.central_transitar_chamado(uuid,text,text)
 from public,anon,authenticated,service_role;
grant execute on function public.central_criar_chamado(text,text,text),
 public.central_consultar_fila(integer,integer),public.central_transitar_chamado(uuid,text,text)
 to authenticated;

-- Reforço explícito dos objetos privados; nenhum papel de API acessa a base diretamente.
revoke all on schema central_atendimento from public,anon,authenticated,service_role;
revoke all on central_atendimento.chamados,central_atendimento.operadores,central_atendimento.historico
 from public,anon,authenticated,service_role;
revoke all on function central_atendimento.transitar(uuid,text,text,uuid),
 central_atendimento.criar_chamado(text,text,text),central_atendimento.consultar_fila(integer,integer),
 central_atendimento.transitar_autorizado(uuid,text,text) from public,anon,authenticated,service_role;
alter function public.central_criar_chamado(text,text,text) owner to postgres;
alter function public.central_consultar_fila(integer,integer) owner to postgres;
alter function public.central_transitar_chamado(uuid,text,text) owner to postgres;
commit;
