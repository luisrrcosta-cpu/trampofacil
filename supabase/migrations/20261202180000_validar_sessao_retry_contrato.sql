begin;
create or replace function private.api_aceitar_contrato_rascunho(
 p_operacao_id uuid,p_versao_id uuid,p_hash_exibido text,p_declaracao_confirmada boolean
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); claims jsonb:=auth.jwt(); sid uuid; prazo timestamptz;
 request_hash text; op private.operacoes_api_contrato_rascunho%rowtype;
 versao private.versoes_rascunho_contrato%rowtype; aceite private.aceites_rascunho_contrato%rowtype;
begin
 if p_operacao_id is null or p_versao_id is null or p_hash_exibido is null
 or p_declaracao_confirmada is distinct from true then
  raise exception 'Confirme expressamente o conteúdo exibido' using errcode='22023';
 end if;
 if uid is null or claims->>'role' is distinct from 'authenticated'
 or claims->'is_anonymous' is distinct from 'false'::jsonb
 or jsonb_typeof(claims->'exp') is distinct from 'number' then
  raise exception 'Sessão autenticada obrigatória' using errcode='42501';
 end if;
 if (claims->>'exp')::numeric<=extract(epoch from clock_timestamp()) then
  raise exception 'Sessão expirada' using errcode='42501';
 end if;
 if coalesce(claims->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}
   from private.versoes_rascunho_contrato v where v.id=p_versao_id) is null then
  raise exception 'Contrato indisponível' using errcode='42501';
 end if;
 request_hash:=encode(sha256(convert_to(jsonb_build_object(
  'tipo','aceitar','versao_id',p_versao_id,'hash_exibido',p_hash_exibido,
  'declaracao_confirmada',p_declaracao_confirmada
 )::text,'UTF8')),'hex');
 insert into private.operacoes_api_contrato_rascunho(usuario_id,operacao_id,tipo,request_hash)
 values(uid,p_operacao_id,'aceitar',request_hash) on conflict do nothing;
 select * into op from private.operacoes_api_contrato_rascunho o
 where o.usuario_id=uid and o.operacao_id=p_operacao_id for update;
 if op.tipo<>'aceitar' or op.request_hash<>request_hash then
  raise exception 'Chave idempotente reutilizada com outro conteúdo' using errcode='22023';
 end if;
 if (claims->>'exp')::numeric<=extract(epoch from clock_timestamp())
 or (prazo is not null and prazo<=clock_timestamp()) then
  raise exception 'Sessão expirada durante o aceite' using errcode='42501';
 end if;
 if op.recurso_id is not null then
  select * into aceite from private.aceites_rascunho_contrato a where a.id=op.recurso_id;
  if not found then raise exception 'Aceite indisponível' using errcode='42501';end if;
  return jsonb_build_object('repetido',true,'aceite',jsonb_build_object(
   'id',aceite.id,'versao_id',aceite.versao_id,'usuario_id',aceite.usuario_id,
   'papel',aceite.papel,'hash_exibido',aceite.hash_exibido,
   'declaracao_confirmada',aceite.declaracao_confirmada,'criado_em',aceite.criado_em));
 end if;
 select * into versao from private.versoes_rascunho_contrato v where v.id=p_versao_id;
 if not found then raise exception 'Contrato indisponível' using errcode='42501';end if;
 insert into private.aceites_rascunho_contrato(
  versao_id,usuario_id,papel,sessao_id,operacao_id,hash_exibido,declaracao_confirmada,criado_em
 ) values(p_versao_id,uid,'cliente',gen_random_uuid(),p_operacao_id,p_hash_exibido,true,clock_timestamp())
 returning * into aceite;
 update private.operacoes_api_contrato_rascunho set recurso_id=aceite.id
 where usuario_id=uid and operacao_id=p_operacao_id;
 return jsonb_build_object('repetido',false,'aceite',jsonb_build_object(
  'id',aceite.id,'versao_id',aceite.versao_id,'usuario_id',aceite.usuario_id,
  'papel',aceite.papel,'hash_exibido',aceite.hash_exibido,
  'declaracao_confirmada',aceite.declaracao_confirmada,'criado_em',aceite.criado_em));
end;$$; then
  raise exception 'Sessão inválida' using errcode='42501';
 end if;
 sid:=(claims->>'session_id')::uuid;
 select s.not_after into prazo from auth.sessions s
 where s.id=sid and s.user_id=uid for share;
 if not found or (prazo is not null and prazo<=clock_timestamp()) then
  raise exception 'Sessão revogada ou expirada' using errcode='42501';
 end if;
 if uid is null or (select private.validar_participante_contrato_rascunho(v.solicitacao_id)
   from private.versoes_rascunho_contrato v where v.id=p_versao_id) is null then
  raise exception 'Contrato indisponível' using errcode='42501';
 end if;
 request_hash:=encode(sha256(convert_to(jsonb_build_object(
  'tipo','aceitar','versao_id',p_versao_id,'hash_exibido',p_hash_exibido,
  'declaracao_confirmada',p_declaracao_confirmada
 )::text,'UTF8')),'hex');
 insert into private.operacoes_api_contrato_rascunho(usuario_id,operacao_id,tipo,request_hash)
 values(uid,p_operacao_id,'aceitar',request_hash) on conflict do nothing;
 select * into op from private.operacoes_api_contrato_rascunho o
 where o.usuario_id=uid and o.operacao_id=p_operacao_id for update;
 if op.tipo<>'aceitar' or op.request_hash<>request_hash then
  raise exception 'Chave idempotente reutilizada com outro conteúdo' using errcode='22023';
 end if;
 if op.recurso_id is not null then
  select * into aceite from private.aceites_rascunho_contrato a where a.id=op.recurso_id;
  if not found then raise exception 'Aceite indisponível' using errcode='42501';end if;
  return jsonb_build_object('repetido',true,'aceite',jsonb_build_object(
   'id',aceite.id,'versao_id',aceite.versao_id,'usuario_id',aceite.usuario_id,
   'papel',aceite.papel,'hash_exibido',aceite.hash_exibido,
   'declaracao_confirmada',aceite.declaracao_confirmada,'criado_em',aceite.criado_em));
 end if;
 select * into versao from private.versoes_rascunho_contrato v where v.id=p_versao_id;
 if not found then raise exception 'Contrato indisponível' using errcode='42501';end if;
 insert into private.aceites_rascunho_contrato(
  versao_id,usuario_id,papel,sessao_id,operacao_id,hash_exibido,declaracao_confirmada,criado_em
 ) values(p_versao_id,uid,'cliente',gen_random_uuid(),p_operacao_id,p_hash_exibido,true,clock_timestamp())
 returning * into aceite;
 update private.operacoes_api_contrato_rascunho set recurso_id=aceite.id
 where usuario_id=uid and operacao_id=p_operacao_id;
 return jsonb_build_object('repetido',false,'aceite',jsonb_build_object(
  'id',aceite.id,'versao_id',aceite.versao_id,'usuario_id',aceite.usuario_id,
  'papel',aceite.papel,'hash_exibido',aceite.hash_exibido,
  'declaracao_confirmada',aceite.declaracao_confirmada,'criado_em',aceite.criado_em));
end;$$;
commit;
