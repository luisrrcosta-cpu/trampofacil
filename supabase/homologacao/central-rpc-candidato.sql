-- Candidato para homologação; não aplicar automaticamente.
-- Depende das versões revisadas de criação, consulta e transição autorizada.
-- Não provisiona operadores. As funções privadas continuam sem grants ao cliente.
begin;
create function public.central_criar_chamado(p_categoria text,p_urgencia text,p_bairro text)
returns uuid language sql security definer set search_path='' as $$
 select central_atendimento.criar_chamado(p_categoria,p_urgencia,p_bairro);
$$;
create function public.central_consultar_fila(p_limite integer default 20,p_offset integer default 0)
returns table(id uuid,categoria text,urgencia text,bairro text,estado text,criado_em timestamptz)
language sql security definer set search_path='' as $$
 select * from central_atendimento.consultar_fila(p_limite,p_offset);
$$;
create function public.central_transitar_chamado(p_id uuid,p_anterior text,p_novo text)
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
commit;
