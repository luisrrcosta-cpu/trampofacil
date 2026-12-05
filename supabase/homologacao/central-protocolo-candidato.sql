-- Proposta para homologação. Depende da RPC de fila autenticada já instalada.
-- Uma busca, sem escrita, pelo identificador completo; não concede função de operador.
begin;
create function public.central_consultar_protocolo(p_id uuid)
returns table(id uuid,categoria text,urgencia text,bairro text,estado text,criado_em timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  -- Mesmo controle de sessão vigente e operador ativo, mesmo se não houver resultado.
  perform 1 from central_atendimento.consultar_fila(1,0);
  if p_id is null then raise exception 'Protocolo inválido' using errcode = '22023'; end if;
  return query select c.id,c.categoria,c.urgencia,c.bairro,c.estado,c.criado_em
    from central_atendimento.chamados c where c.id = p_id;
end;
$$;
alter function public.central_consultar_protocolo(uuid) owner to postgres;
revoke all on function public.central_consultar_protocolo(uuid) from public, anon, authenticated, service_role;
grant execute on function public.central_consultar_protocolo(uuid) to authenticated;
commit;
