-- Target: TrampoFacil-Homologacao only. Do not apply to production.
-- Adds private contract versions, immutable minutes, participant acceptances, and authenticated RPC API.


-- Base isolada de rascunhos contratuais. Testar antes de gerar migração/aplicar.
-- Não instala RPC pública, aceites, bloqueio de início ou termos vigentes.
create table private.versoes_rascunho_contrato (
 id uuid primary key default gen_random_uuid(),
 solicitacao_id uuid not null references public.solicitacoes(id),
 revisao integer not null check(revisao>0),
 anterior_id uuid,
 revisao_anterior integer,
 orcamento_em timestamptz not null,
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object'),
 conteudo_serializado text not null check(octet_length(conteudo_serializado) between 1 and 65536),
 hash_sha256 text not null check(hash_sha256 ~ '^[0-9a-f]{64}$'),
 autor_usuario_id uuid not null references auth.users(id),
 criado_em timestamptz not null,
 unique(solicitacao_id,revisao),
 unique(id,solicitacao_id,revisao),
 foreign key(anterior_id,solicitacao_id,revisao_anterior)
 references private.versoes_rascunho_contrato(id,solicitacao_id,revisao),
 check((revisao=1 and anterior_id is null and revisao_anterior is null)
  or(revisao>1 and anterior_id is not null and revisao_anterior=revisao-1))
);
alter table private.versoes_rascunho_contrato enable row level security;
revoke all on private.versoes_rascunho_contrato from public,anon,authenticated,service_role;

create function private.registrar_versao_rascunho() returns trigger
language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); pedido public.solicitacoes%rowtype; campo text;
 anterior private.versoes_rascunho_contrato%rowtype; esperado integer; dados jsonb;
begin
 if uid is null or coalesce(auth.jwt()->>'is_anonymous','false')<>'false' then
 raise exception 'Entre em uma conta autenticada' using errcode='42501';end if;
 -- Mesmo lock do pedido: serializa revisões e confere o orçamento atual.
 select * into pedido from public.solicitacoes s where s.id=new.solicitacao_id for update;
 if not found or pedido.cliente_usuario_id is null or pedido.profissional_usuario_id is null
 or (uid is distinct from pedido.cliente_usuario_id and uid is distinct from pedido.profissional_usuario_id) then
 raise exception 'Pedido indisponível' using errcode='42501';end if;
 if pedido.status is null or pedido.status not in('proposta','aceita') or pedido.valor_centavos is null then
 raise exception 'Orçamento completo obrigatório' using errcode='22023';end if;
 if new.orcamento_em is distinct from pedido.atualizado_em then
 raise exception 'Orçamento mudou; consulte novamente' using errcode='40001';end if;
 dados:=new.conteudo_serializado::jsonb;
 if dados is distinct from new.snapshot or jsonb_typeof(dados)<>'object' or
 not(dados ?& array['formato','solicitacao_id','cliente_usuario_id','profissional_usuario_id','versao_minuta','escopo','materiais_descricao','mao_obra_centavos','materiais_centavos','total_centavos','inicio_previsto','fim_previsto','condicoes'])
 or (select count(*) from jsonb_object_keys(dados))<>13 then
 raise exception 'Conteúdo do rascunho inválido' using errcode='22023';end if;
 if dados->>'formato' is distinct from 'trampofacil.contrato-rascunho.v1'
 or dados->>'solicitacao_id' is distinct from pedido.id::text
 or dados->>'cliente_usuario_id' is distinct from pedido.cliente_usuario_id::text
 or dados->>'profissional_usuario_id' is distinct from pedido.profissional_usuario_id::text
 or pedido.cliente_usuario_id=pedido.profissional_usuario_id then
 raise exception 'Partes ou pedido divergentes' using errcode='22023';end if;
 foreach campo in array array['formato','solicitacao_id','cliente_usuario_id','profissional_usuario_id','versao_minuta','escopo','materiais_descricao','inicio_previsto','fim_previsto','condicoes'] loop
 if jsonb_typeof(dados->campo) is distinct from 'string' then raise exception 'Texto contratual inválido' using errcode='22023';end if;
 end loop;
 if (dados->>'versao_minuta') !~ '^[a-z0-9][a-z0-9._-]{0,63}$'
 or char_length(btrim(dados->>'escopo')) not between 10 and 3000
 or char_length(btrim(dados->>'materiais_descricao')) not between 2 and 2000
 or char_length(btrim(dados->>'condicoes')) not between 10 and 3000
 or (dados->>'inicio_previsto') !~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$'
 or (dados->>'fim_previsto') !~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' then
 raise exception 'Dados contratuais incompletos' using errcode='22023';end if;
 if (dados->>'fim_previsto')::date < (dados->>'inicio_previsto')::date then
 raise exception 'Prazos inválidos' using errcode='22023';end if;
 -- A futura RPC também executará a validação de rascunho e a autorização.
 if jsonb_typeof(dados->'mao_obra_centavos') is distinct from 'number' or jsonb_typeof(dados->'materiais_centavos') is distinct from 'number'
 or jsonb_typeof(dados->'total_centavos') is distinct from 'number'
 or (dados->>'mao_obra_centavos') !~ '^[0-9]+$' or (dados->>'materiais_centavos') !~ '^[0-9]+$'
 or (dados->>'total_centavos') !~ '^[0-9]+$' then raise exception 'Valores inválidos' using errcode='22023';end if;
 if (dados->>'mao_obra_centavos')::numeric+(dados->>'materiais_centavos')::numeric<>(dados->>'total_centavos')::numeric
 or (dados->>'total_centavos')::numeric<>pedido.valor_centavos
 or pedido.valor_centavos not between 100 and 100000000 then
 raise exception 'Valores divergem do orçamento' using errcode='22023';end if;
 select * into anterior from private.versoes_rascunho_contrato v
 where v.solicitacao_id=new.solicitacao_id order by v.revisao desc limit 1;
 esperado:=coalesce(anterior.revisao,0)+1;
 if new.anterior_id is distinct from anterior.id or
 (new.revisao is not null and new.revisao<>esperado) then
 raise exception 'Revisão mudou; consulte novamente' using errcode='40001';end if;
 new.revisao:=esperado;new.revisao_anterior:=anterior.revisao;
 new.autor_usuario_id:=uid;new.criado_em:=clock_timestamp();
 new.hash_sha256:=encode(sha256(convert_to(new.conteudo_serializado,'UTF8')),'hex');
 return new;
end;$$;
create trigger registrar_versao_rascunho before insert on private.versoes_rascunho_contrato
 for each row execute function private.registrar_versao_rascunho();

create function private.impedir_alteracao_rascunho() returns trigger
language plpgsql security invoker set search_path='' as $$
begin raise exception 'Versões contratuais são imutáveis' using errcode='42501';end;$$;
create trigger preservar_versao_rascunho before update or delete on private.versoes_rascunho_contrato
 for each row execute function private.impedir_alteracao_rascunho();
revoke all on function private.registrar_versao_rascunho(),private.impedir_alteracao_rascunho()
 from public,anon,authenticated,service_role;

-- Candidato isolado. Executar após versoes_rascunho_contrato.sql somente em testes.
-- Sem textos aprovados/seeds, RPC pública ou ativação em ambiente hospedado.
create table private.minutas_rascunho_contrato (
 versao text primary key check(versao ~ '^[a-z0-9][a-z0-9._-]{0,63}$'),
 texto_integral text not null check(octet_length(texto_integral) between 10 and 65536 and char_length(btrim(texto_integral))>=10),
 hash_sha256 text not null check(hash_sha256 ~ '^[0-9a-f]{64}$'),
 criado_em timestamptz not null default clock_timestamp(),
 unique(versao,hash_sha256)
);
create function private.registrar_minuta_rascunho() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 new.hash_sha256:=encode(sha256(convert_to(new.texto_integral,'UTF8')),'hex');
 new.criado_em:=clock_timestamp();
 return new;
end;$$;
create trigger registrar_minuta_rascunho before insert on private.minutas_rascunho_contrato
 for each row execute function private.registrar_minuta_rascunho();
revoke all on function private.registrar_minuta_rascunho() from public,anon,authenticated,service_role;
alter table private.minutas_rascunho_contrato enable row level security;
revoke all on private.minutas_rascunho_contrato from public,anon,authenticated,service_role;
create trigger preservar_minuta_rascunho before update or delete on private.minutas_rascunho_contrato
 for each row execute function private.impedir_alteracao_rascunho();

-- Sem backfill: versões preexistentes exigem tratamento explícito antes da migração.
alter table private.versoes_rascunho_contrato
 add column minuta_versao text not null,
 add column minuta_hash_sha256 text not null,
 add foreign key(minuta_versao,minuta_hash_sha256)
 references private.minutas_rascunho_contrato(versao,hash_sha256);

create function private.vincular_minuta_rascunho() returns trigger
language plpgsql security invoker set search_path='' as $$
declare minuta private.minutas_rascunho_contrato%rowtype;
begin
 -- A origem é o registro privado mantido pelo responsável pela implantação.
 -- Nunca aceitar texto/hash fornecido por participante como minuta confiável.
 select * into minuta from private.minutas_rascunho_contrato
 where versao=new.snapshot->>'versao_minuta';
 if not found then raise exception 'Minuta não registrada' using errcode='22023';end if;
 new.minuta_versao:=minuta.versao;
 new.minuta_hash_sha256:=minuta.hash_sha256;
 return new;
end;$$;
create trigger aaa_vincular_minuta_rascunho before insert on private.versoes_rascunho_contrato
 for each row execute function private.vincular_minuta_rascunho();
revoke all on function private.vincular_minuta_rascunho() from public,anon,authenticated,service_role;

-- Candidato de ensaio: sem RPC pública, permissão de cliente ou efeito financeiro.
-- Depende de versoes_rascunho_contrato.sql. Não aplicar isoladamente no Supabase.
create table private.aceites_rascunho_contrato (
 id uuid primary key default gen_random_uuid(),
 versao_id uuid not null references private.versoes_rascunho_contrato(id),
 usuario_id uuid not null references auth.users(id),
 papel text not null check(papel in ('cliente','profissional')),
 sessao_id uuid not null,
 operacao_id uuid not null,
 hash_exibido text not null check(hash_exibido ~ '^[0-9a-f]{64}$'),
 declaracao_confirmada boolean not null check(declaracao_confirmada is true),
 criado_em timestamptz not null,
 unique(versao_id,usuario_id),
 unique(usuario_id,operacao_id)
);
alter table private.aceites_rascunho_contrato enable row level security;
revoke all on private.aceites_rascunho_contrato from public,anon,authenticated,service_role;

create function private.validar_aceite_rascunho() returns trigger
language plpgsql security invoker set search_path='' as $$
declare
 uid uuid:=auth.uid(); claims jsonb:=auth.jwt(); sid uuid;
 versao private.versoes_rascunho_contrato%rowtype;
 pedido public.solicitacoes%rowtype; prazo timestamptz;
begin
 if uid is null or claims->'is_anonymous' is distinct from 'false'::jsonb
 or claims->>'role' is distinct from 'authenticated'
 or jsonb_typeof(claims->'exp') is distinct from 'number' then
 raise exception 'Sessão autenticada obrigatória' using errcode='42501';end if;
 if (claims->>'exp')::numeric <= extract(epoch from clock_timestamp()) then
 raise exception 'Sessão expirada' using errcode='42501';end if;
 if coalesce(claims->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
 raise exception 'Sessão inválida' using errcode='42501';end if;
 sid:=(claims->>'session_id')::uuid;
 -- A sessão deve continuar existente até o fim da transação de aceite.
 select s.not_after into prazo from auth.sessions s where s.id=sid and s.user_id=uid for share;
 if not found or (prazo is not null and prazo<=clock_timestamp()) then
 raise exception 'Sessão revogada ou expirada' using errcode='42501';end if;
 select * into versao from private.versoes_rascunho_contrato v where v.id=new.versao_id;
 if not found then raise exception 'Contrato indisponível' using errcode='42501';end if;
 -- Ordem consistente com o versionamento: lock no pedido antes da decisão.
 select * into pedido from public.solicitacoes p where p.id=versao.solicitacao_id for update;
 if not found or (uid is distinct from pedido.cliente_usuario_id and uid is distinct from pedido.profissional_usuario_id)
 or pedido.cliente_usuario_id is null or pedido.profissional_usuario_id is null
 or pedido.cliente_usuario_id=pedido.profissional_usuario_id then
 raise exception 'Contrato indisponível' using errcode='42501';end if;
 -- Revalidar o tempo depois de uma eventual espera no lock do pedido.
 if (claims->>'exp')::numeric <= extract(epoch from clock_timestamp())
 or (prazo is not null and prazo<=clock_timestamp()) then
 raise exception 'Sessão expirada durante o aceite' using errcode='42501';end if;
 if pedido.status is null or pedido.status not in ('proposta','aceita')
 or pedido.valor_centavos is distinct from (versao.snapshot->>'total_centavos')::integer
 or pedido.atualizado_em is distinct from versao.orcamento_em
 or versao.snapshot->>'cliente_usuario_id' is distinct from pedido.cliente_usuario_id::text
 or versao.snapshot->>'profissional_usuario_id' is distinct from pedido.profissional_usuario_id::text
 or exists(select 1 from private.versoes_rascunho_contrato v where v.solicitacao_id=pedido.id and v.revisao>versao.revisao) then
 raise exception 'Contrato mudou; consulte a versão atual' using errcode='40001';end if;
 if new.hash_exibido is distinct from versao.hash_sha256 or new.declaracao_confirmada is distinct from true then
 raise exception 'Confirme expressamente o conteúdo exibido' using errcode='22023';end if;
 new.usuario_id:=uid;new.sessao_id:=sid;new.criado_em:=clock_timestamp();
 new.papel:=case when uid=pedido.cliente_usuario_id then 'cliente' else 'profissional' end;
 return new;
end;$$;
create trigger validar_aceite_rascunho before insert on private.aceites_rascunho_contrato
 for each row execute function private.validar_aceite_rascunho();
create trigger preservar_aceite_rascunho before update or delete on private.aceites_rascunho_contrato
 for each row execute function private.impedir_alteracao_rascunho();
revoke all on function private.validar_aceite_rascunho() from public,anon,authenticated,service_role;

-- API autenticada e idempotente, apenas candidata de homologação.
-- Depende de versoes_rascunho_contrato.sql, minutas_rascunho_contrato.sql e
-- aceites_rascunho_contrato.sql. Não aplicar em produção nem publicar minutas.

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
 uid uuid:=auth.uid(); request_hash text; op private.operacoes_api_contrato_rascunho%rowtype;
 versao private.versoes_rascunho_contrato%rowtype; aceite private.aceites_rascunho_contrato%rowtype;
begin
 if p_operacao_id is null or p_versao_id is null or p_hash_exibido is null
 or p_declaracao_confirmada is distinct from true then
  raise exception 'Confirme expressamente o conteúdo exibido' using errcode='22023';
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
