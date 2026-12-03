-- Candidato isolado; executar somente após revisão. Sem concessão de acesso à API.
begin;
create function central_atendimento.transitar(p_id uuid,p_anterior text,p_novo text,p_operador uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
 if p_operador is null then raise exception 'Operador obrigatório'; end if;
 update central_atendimento.chamados set estado=p_novo
 where id=p_id and estado=p_anterior;
 if not found then raise exception 'Chamado inexistente ou estado divergente'; end if;
 insert into central_atendimento.historico(chamado_id,estado_anterior,estado_novo,operador_id)
 values(p_id,p_anterior,p_novo,p_operador);
end;
$$;
revoke all on function central_atendimento.transitar(uuid,text,text,uuid) from public,anon,authenticated;
-- Identidade do operador deverá ser derivada de autenticação verificada na futura camada autorizada.
commit;
