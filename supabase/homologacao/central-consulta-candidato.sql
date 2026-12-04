-- Candidato privado. Não aplicar automaticamente.
begin;
create function central_atendimento.consultar_fila(p_limite integer default 20,p_offset integer default 0)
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
commit;

