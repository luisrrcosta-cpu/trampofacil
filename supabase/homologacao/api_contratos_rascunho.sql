-- API autenticada e idempotente, apenas candidata de homologação.
-- Depende de versoes_rascunho_contrato.sql, minutas_rascunho_contrato.sql e
-- aceites_rascunho_contrato.sql. Não aplicar em produção nem publicar minutas.
begin;

create table private.operacoes_api_contrato_rascunho (
 usuario_id uuid not null references auth.users(id),
 operacao_id uuid not null,
 tipo text not null check(tipo in ('criar','aceitar')),
 request_hash text not null check(request_hash ~ '^[0-9a-f]{64}$'),
 recurso_id uuid,
 criado_em timestamptz not null default clock_timestamp(),
 primary key(usuario_id,operacao_id)
);
alter table private.operacoes_api_contrato_rascunho enable row level security;
revoke all on private.operacoes_api_contrato_rascunho from public,anon,authenticated,service_role;

create function private.validar_participante_contrato_rascunho(p_solicitacao_id uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); claims jsonb:=auth.jwt(); pedido public.solicitacoes%rowtype;
begin
 if uid is null or claims->>'role' is distinct from 'authenticated'
 or claims->'is_anonymous' is distinct from 'false'::jsonb then
  raise exception 'Sessão autenticada obrigatória' using errcode='42501';
 end if;
 select * into pedido from public.solicitacoes p where p.id=p_solicitacao_id;
 if not found or pedido.cliente_usuario_id is null or pedido.profissional_usuario_id is null
 or (uid is distinct from pedido.cliente_usuario_id and uid is distinct from pedido.profissional_usuario_id)
 or pedido.cliente_usuario_id=pedido.profissional_usuario_id then
  raise exception 'Contrato indisponível' using errcode='42501';
 end if;
 return uid;
end;$$;
revoke all on function private.validar_participante_contrato_rascunho(uuid) from public,anon,authenticated,service_role;

create function private.api_criar_contrato_rascunho(p_operacao_id uuid,p_snapshot jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); sid uuid; pedido public.solicitacoes%rowtype;
 serializado text; request_hash text; anterior_id uuid;
 op private.operacoes_api_contrato_rascunho%rowtype;
 versao private.versoes_rascunho_contrato%rowtype;
begin
 if p_operacao_id is null or p_snapshot is null or jsonb_typeof(p_snapshot)<>'object' then
  raise exception 'Chave idempotente e contrato obrigatórios' using errcode='22023';
 end if;
 sid:=private.validar_participante_contrato_rascunho(nullif(p_snapshot->>'solicitacao_id','')::uuid);
 serializado:=p_snapshot::text;
 request_hash:=encode(sha256(convert_to(jsonb_build_object('tipo','criar','snapshot',p_snapshot)::text,'UTF8')),'hex');
 insert into private.operacoes_api_contrato_rascunho(usuario_id,operacao_id,tipo,request_hash)
 values(uid,p_operacao_id,'criar',request_hash) on conflict do nothing;
 select * into op from private.operacoes_api_contrato_rascunho o
 where o.usuario_id=uid and o.operacao_id=p_operacao_id for update;
 if op.tipo<>'criar' or op.request_hash<>request_hash then
  raise exception 'Chave idempotente reutilizada com outro conteúdo' using errcode='22023';
 end if;
 if op.recurso_id is not null then
  select * into versao from private.versoes_rascunho_contrato v where v.id=op.recurso_id;
  if not found then raise exception 'Contrato indisponível' using errcode='42501';end if;
  return jsonb_build_object('repetido',true,'contrato',to_jsonb(versao));
 end if;
 select * into pedido from public.solicitacoes p where p.id=(p_snapshot->>'solicitacao_id')::uuid for update;
 if not found then raise exception 'Contrato indisponível' using errcode='42501';end if;
 select v.id into anterior_id from private.versoes_rascunho_contrato v
 where v.solicitacao_id=pedido.id order by v.revisao desc limit 1;
 insert into private.versoes_rascunho_contrato(
  solicitacao_id,orcamento_em,snapshot,conteudo_serializado,anterior_id,
  autor_usuario_id,criado_em,hash_sha256
 ) values(
  pedido.id,pedido.atualizado_em,p_snapshot,serializado,anterior_id,
  uid,clock_timestamp(),repeat('0',64)
 ) returning * into versao;
 update private.operacoes_api_contrato_rascunho set recurso_id=versao.id
 where usuario_id=uid and operacao_id=p_operacao_id;
 return jsonb_build_object('repetido',false,'contrato',to_jsonb(versao));
end;$$;

create function private.api_consultar_contratos_rascunho(
 p_solicitacao_id uuid,p_versao_id uuid default null,
 p_limite integer default 50,p_antes_revisao integer default null
)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid; resultado jsonb; tem_mais boolean;
begin
 uid:=private.validar_participante_contrato_rascunho(p_solicitacao_id);
 if p_limite is null or p_limite not between 1 and 50
 or (p_antes_revisao is not null and p_antes_revisao<1) then
  raise exception 'Paginação inválida' using errcode='22023';
 end if;
 if p_versao_id is not null and not exists(
  select 1 from private.versoes_rascunho_contrato v
  where v.id=p_versao_id and v.solicitacao_id=p_solicitacao_id
 ) then raise exception 'Contrato indisponível' using errcode='42501';end if;
 with pagina as (
  select v.*,m.texto_integral,
   row_number() over(order by v.revisao desc) as posicao
  from private.versoes_rascunho_contrato v
  join private.minutas_rascunho_contrato m
   on (m.versao,m.hash_sha256)=(v.minuta_versao,v.minuta_hash_sha256)
  where v.solicitacao_id=p_solicitacao_id
   and (p_versao_id is null or v.id=p_versao_id)
   and (p_versao_id is not null or p_antes_revisao is null or v.revisao<p_antes_revisao)
  order by v.revisao desc limit p_limite+1
 )
 select coalesce(jsonb_agg(
  jsonb_build_object(
   'id',v.id,'solicitacao_id',v.solicitacao_id,'revisao',v.revisao,
   'anterior_id',v.anterior_id,'revisao_anterior',v.revisao_anterior,
   'orcamento_em',v.orcamento_em,'snapshot',v.snapshot,
   'conteudo_serializado',v.conteudo_serializado,'hash_sha256',v.hash_sha256,
   'minuta_versao',v.minuta_versao,'minuta_hash_sha256',v.minuta_hash_sha256,
   'minuta_texto_integral',v.texto_integral,'autor_usuario_id',v.autor_usuario_id,'criado_em',v.criado_em,
   'aceites',coalesce((select jsonb_agg(jsonb_build_object(
      'usuario_id',a.usuario_id,'papel',a.papel,'hash_exibido',a.hash_exibido,
      'declaracao_confirmada',a.declaracao_confirmada,'criado_em',a.criado_em
    ) order by a.criado_em,a.usuario_id)
    from private.aceites_rascunho_contrato a where a.versao_id=v.id),'[]'::jsonb)
  ) order by v.revisao desc
 ) filter(where v.posicao<=p_limite),'[]'::jsonb),
 coalesce(bool_or(v.posicao>p_limite),false)
 into resultado,tem_mais from pagina v;
 return jsonb_build_object('solicitacao_id',p_solicitacao_id,'contratos',resultado,'tem_mais',tem_mais);
end;$$;

create function private.api_aceitar_contrato_rascunho(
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

-- Exponha apenas wrappers invoker no Data API; as funções privilegiadas ficam
-- no schema privado e repetem a autorização usando os claims verificados.
grant usage on schema private to authenticated;
revoke all on function private.api_criar_contrato_rascunho(uuid,jsonb),
 private.api_consultar_contratos_rascunho(uuid,uuid,integer,integer),
 private.api_aceitar_contrato_rascunho(uuid,uuid,text,boolean)
 from public,anon,authenticated,service_role;
grant execute on function private.api_criar_contrato_rascunho(uuid,jsonb),
 private.api_consultar_contratos_rascunho(uuid,uuid,integer,integer),
 private.api_aceitar_contrato_rascunho(uuid,uuid,text,boolean) to authenticated;

create function public.criar_contrato_rascunho(p_operacao_id uuid,p_snapshot jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select private.api_criar_contrato_rascunho(p_operacao_id,p_snapshot);
$$;
create function public.consultar_contratos_rascunho(
 p_solicitacao_id uuid,p_versao_id uuid default null,
 p_limite integer default 50,p_antes_revisao integer default null
) returns jsonb language sql security invoker set search_path='' as $$
 select private.api_consultar_contratos_rascunho(
  p_solicitacao_id,p_versao_id,p_limite,p_antes_revisao);
$$;
create function public.aceitar_contrato_rascunho(
 p_operacao_id uuid,p_versao_id uuid,p_hash_exibido text,p_declaracao_confirmada boolean
) returns jsonb language sql security invoker set search_path='' as $$
 select private.api_aceitar_contrato_rascunho(
  p_operacao_id,p_versao_id,p_hash_exibido,p_declaracao_confirmada);
$$;

revoke all on function public.criar_contrato_rascunho(uuid,jsonb) from public,anon,service_role;
revoke all on function public.consultar_contratos_rascunho(uuid,uuid,integer,integer) from public,anon,service_role;
revoke all on function public.aceitar_contrato_rascunho(uuid,uuid,text,boolean) from public,anon,service_role;
grant execute on function public.criar_contrato_rascunho(uuid,jsonb) to authenticated;
grant execute on function public.consultar_contratos_rascunho(uuid,uuid,integer,integer) to authenticated;
grant execute on function public.aceitar_contrato_rascunho(uuid,uuid,text,boolean) to authenticated;
commit;
