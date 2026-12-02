-- Catálogo da criação de rascunhos. Sem seeds de conteúdo jurídico.
-- Aplicar somente na homologação após a API contratual base.
begin;

create function private.api_listar_minutas_contrato_rascunho(p_solicitacao_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare resultado jsonb;
begin
 perform private.validar_participante_contrato_rascunho(p_solicitacao_id);
 if not exists (
  select 1 from public.solicitacoes p
   where p.id=p_solicitacao_id and p.status in ('proposta','aceita')
     and p.valor_centavos between 100 and 100000000
 ) then raise exception 'Contrato indisponível' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'versao',m.versao,'texto_integral',m.texto_integral,'hash_sha256',m.hash_sha256
 ) order by m.versao),'[]'::jsonb)
 into resultado from private.minutas_rascunho_contrato m;
 return jsonb_build_object('minutas',resultado);
end;$$;
revoke all on function private.api_listar_minutas_contrato_rascunho(uuid)
 from public,anon,authenticated,service_role;
grant execute on function private.api_listar_minutas_contrato_rascunho(uuid) to authenticated;

create function public.listar_minutas_contrato_rascunho(p_solicitacao_id uuid)
returns jsonb language sql security invoker set search_path='' as $$
 select private.api_listar_minutas_contrato_rascunho(p_solicitacao_id);
$$;
revoke all on function public.listar_minutas_contrato_rascunho(uuid)
 from public,anon,service_role;
grant execute on function public.listar_minutas_contrato_rascunho(uuid) to authenticated;

commit;
