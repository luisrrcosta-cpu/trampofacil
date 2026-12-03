-- Candidato privado, sem exposição à API. Não aplicar automaticamente.
begin;
create function central_atendimento.transitar_autorizado(p_id uuid,p_anterior text,p_novo text)
returns void language plpgsql security invoker set search_path = '' as $$
declare v_operador uuid := auth.uid();
begin
 if v_operador is null then raise exception 'Acesso negado' using errcode='42501'; end if;
 perform 1 from central_atendimento.operadores
 where usuario_id=v_operador and ativo=true for update;
 if not found then raise exception 'Acesso negado' using errcode='42501'; end if;
 perform central_atendimento.transitar(p_id,p_anterior,p_novo,v_operador);
end;
$$;
revoke all on function central_atendimento.transitar_autorizado(uuid,text,text) from public,anon,authenticated;
commit;
