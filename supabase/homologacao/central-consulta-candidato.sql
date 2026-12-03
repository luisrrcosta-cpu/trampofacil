-- Candidato privado. Não aplicar automaticamente.
begin;
create function central_atendimento.consultar_fila(p_limite integer default 20,p_offset integer default 0)
returns table(id uuid,categoria text,urgencia text,bairro text,estado text,criado_em timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare v_operador uuid := auth.uid();
begin
 if v_operador is null then raise exception 'Acesso negado' using errcode='42501'; end if;
 perform 1 from central_atendimento.operadores o where o.usuario_id=v_operador and o.ativo for update;
 if not found then raise exception 'Acesso negado' using errcode='42501'; end if;
 if p_limite is null or p_limite not between 1 and 100 or p_offset is null or p_offset not between 0 and 10000 then raise exception 'Paginação inválida' using errcode='22023'; end if;
 return query select c.id,c.categoria,c.urgencia,c.bairro,c.estado,c.criado_em
 from central_atendimento.chamados c
 where c.estado in ('novo','aguardando_profissional')
 order by (c.urgencia='urgente') desc,c.criado_em,c.id
 limit p_limite offset p_offset;
end;
$$;
revoke all on function central_atendimento.consultar_fila(integer,integer) from public,anon,authenticated;
commit;
