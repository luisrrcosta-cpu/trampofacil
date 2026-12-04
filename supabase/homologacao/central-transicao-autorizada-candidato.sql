-- Candidato privado, sem exposição à API. Não aplicar automaticamente.
begin;
create function central_atendimento.transitar_autorizado(p_id uuid,p_anterior text,p_novo text)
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
commit;

