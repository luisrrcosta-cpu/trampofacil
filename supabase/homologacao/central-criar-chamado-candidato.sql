-- Candidato privado, sem concessão de acesso externo.
begin;
create function central_atendimento.criar_chamado(p_categoria text,p_urgencia text,p_bairro text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_operador uuid := auth.uid(); v_id uuid;
begin
 if v_operador is null then raise exception 'Acesso negado' using errcode='42501'; end if;
 perform 1 from central_atendimento.operadores where usuario_id=v_operador and ativo for update;
 if not found then raise exception 'Acesso negado' using errcode='42501'; end if;
 if p_bairro is null or p_bairro ~ '[[:cntrl:]]' then raise exception 'Bairro inválido' using errcode='22023'; end if;
 insert into central_atendimento.chamados(categoria,urgencia,bairro)
 values(p_categoria,p_urgencia,btrim(p_bairro)) returning id into v_id;
 return v_id;
end;
$$;
revoke all on function central_atendimento.criar_chamado(text,text,text) from public,anon,authenticated,service_role;
commit;
