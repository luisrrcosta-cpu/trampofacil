-- Proposta para homologação. Depende da RPC autenticada já instalada.
-- Não altera a fila existente, não modifica registros nem concede função de operador.
begin;
create function public.central_consultar_acompanhamento(
  p_grupo text, p_limite integer default 20, p_offset integer default 0
)
returns table(id uuid,categoria text,urgencia text,bairro text,estado text,criado_em timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  -- Reusa a validação de sessão vigente e de operador ativo e a ordem de locks.
  -- O resultado da fila é descartado; nem uma fila vazia pula a autorização.
  perform 1 from central_atendimento.consultar_fila(1,0);
  if p_grupo is null or p_grupo not in ('abertos','encerrados')
    or p_limite is null or p_limite not between 1 and 100
    or p_offset is null or p_offset not between 0 and 10000
  then raise exception 'Consulta inválida' using errcode = '22023'; end if;

  return query select c.id,c.categoria,c.urgencia,c.bairro,c.estado,c.criado_em
    from central_atendimento.chamados c
    where (p_grupo = 'abertos' and c.estado in ('novo','aguardando_profissional','profissional_localizado','em_atendimento'))
       or (p_grupo = 'encerrados' and c.estado in ('concluido','cancelado'))
    order by (p_grupo = 'abertos' and c.urgencia = 'urgente') desc, c.criado_em desc, c.id
    limit p_limite offset p_offset;
end;
$$;
alter function public.central_consultar_acompanhamento(text,integer,integer) owner to postgres;
revoke all on function public.central_consultar_acompanhamento(text,integer,integer)
  from public, anon, authenticated, service_role;
grant execute on function public.central_consultar_acompanhamento(text,integer,integer) to authenticated;
commit;
