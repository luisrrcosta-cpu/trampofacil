import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {prepararRascunhoContrato} from '../contratos-core.js';

async function preparar(t){
 const db=new PGlite();t.after(()=>db.close());
 const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create schema private;grant usage on schema auth,private to anon,authenticated,service_role;
 create table auth.users(id uuid primary key);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
 create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
 create table public.solicitacoes(id uuid primary key,cliente_usuario_id uuid,profissional_usuario_id uuid,status text,valor_centavos integer,atualizado_em timestamptz);
 grant select on public.solicitacoes to authenticated;`);
 for(let n=1;n<=4;n++)await db.query('insert into auth.users values($1)',[id(n)]);
 const horario='2026-11-27T15:00:00Z';
 await db.query("insert into solicitacoes values($1,$2,$3,'proposta',10000,$4)",[id(1),id(2),id(3),horario]);
 await db.exec(await readFile(new URL('../supabase/migrations/20261202000911_20261202000752_contratos_eletronicos_api_homologacao.sql',import.meta.url),'utf8'));
 await db.exec(await readFile(new URL('../supabase/migrations/20261202001012_catalogo_minutas_contrato_homologacao.sql',import.meta.url),'utf8'));
 await db.exec(await readFile(new URL('../supabase/migrations/20261202154925_validar_sessao_retry_contrato.sql',import.meta.url),'utf8'));
 const minuta='Minuta integral de ensaio. Não representa contrato vigente.';
 await db.query('insert into private.minutas_rascunho_contrato(versao,texto_integral) values($1,$2)',['ensaio-v1',minuta]);
 const claims=(n,extra={})=>db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:id(n),role:'authenticated',is_anonymous:false,session_id:id(n+20),exp:Math.floor(Date.now()/1000)+3600,...extra})]);
 for(const n of [2,3,4])await db.query('insert into auth.sessions values($1,$2,null)',[id(n+20),id(n)]);
 const dados=()=>prepararRascunhoContrato({
  solicitacao_id:id(1),cliente_usuario_id:id(2),profissional_usuario_id:id(3),versao_minuta:'ensaio-v1',
  escopo:'Pintura de parede interna conforme orçamento.',materiais_descricao:'Materiais fornecidos pelo cliente.',
  mao_obra_centavos:10000,materiais_centavos:0,total_centavos:10000,
  inicio_previsto:'2026-12-01',fim_previsto:'2026-12-03',condicoes:'Condições de ensaio, sujeitas à revisão.'
 });
 const chamar=(nome,args)=>db.query(`select public.${nome}(${args.map((_,i)=>'$'+(i+1)).join(',')}) resultado`,args);
 return {db,id,claims,dados,chamar,minuta};
}

test('API cria versão idempotente e rejeita reutilização da chave com outro corpo',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);await claims(2);await db.exec('set role authenticated');
 const corpo=dados(), chave=id(90);
 const primeira=(await chamar('criar_contrato_rascunho',[chave,corpo])).rows[0].resultado;
 const repetida=(await chamar('criar_contrato_rascunho',[chave,corpo])).rows[0].resultado;
 assert.equal(primeira.repetido,false);assert.equal(primeira.contrato.revisao,1);
 assert.equal(repetida.repetido,true);assert.equal(repetida.contrato.id,primeira.contrato.id);
 await assert.rejects(chamar('criar_contrato_rascunho',[chave,{...corpo,condicoes:'Conteúdo diferente com a mesma chave.'}]),/reutilizada/);
 const segunda=(await chamar('criar_contrato_rascunho',[id(91),{...corpo,condicoes:'Nova versão contratual, conteúdo de ensaio.'}])).rows[0].resultado;
 assert.equal(segunda.contrato.revisao,2);assert.equal(segunda.contrato.anterior_id,primeira.contrato.id);
 await assert.rejects(db.exec('select * from private.operacoes_api_contrato_rascunho'),/permission denied/);
 const historico=(await chamar('consultar_contratos_rascunho',[id(1),null])).rows[0].resultado;
 assert.equal(historico.contratos.length,2);assert.equal(historico.tem_mais,false);
 const pagina=(await chamar('consultar_contratos_rascunho',[id(1),null,1,2])).rows[0].resultado;
 assert.equal(pagina.contratos.length,1);assert.equal(pagina.contratos[0].revisao,1);assert.equal(pagina.tem_mais,false);
 await assert.rejects(chamar('consultar_contratos_rascunho',[id(1),null,51,null]),/Paginação inválida/);
});

test('API consulta só participantes e retorna histórico, minuta integral e aceites',async t=>{
 const {db,id,claims,dados,chamar,minuta}=await preparar(t);await claims(2);await db.exec('set role authenticated');
 const versao=(await chamar('criar_contrato_rascunho',[id(90),dados()])).rows[0].resultado.contrato;
 const consulta=(await chamar('consultar_contratos_rascunho',[id(1),null])).rows[0].resultado;
 assert.equal(consulta.contratos.length,1);assert.equal(consulta.contratos[0].id,versao.id);
 assert.equal(consulta.contratos[0].minuta_texto_integral,minuta);assert.deepEqual(consulta.contratos[0].aceites,[]);
 await claims(4);await assert.rejects(chamar('consultar_contratos_rascunho',[id(1),null]),/indisponível/);
 await assert.rejects(chamar('consultar_contratos_rascunho',[id(1),id(2)]),/indisponível/);
 await db.exec('reset role');
});

test('catálogo de minutas é autenticado, restrito às partes e não publica minuta por si só',async t=>{
 const {db,id,claims,chamar,minuta}=await preparar(t);
 await claims(2);await db.exec('set role authenticated');
 const lista=(await chamar('listar_minutas_contrato_rascunho',[id(1)])).rows[0].resultado;
 await db.exec('reset role');
 const hash=(await db.query("select hash_sha256 from private.minutas_rascunho_contrato where versao='ensaio-v1'")).rows[0].hash_sha256;
 assert.deepEqual(lista.minutas,[{versao:'ensaio-v1',texto_integral:minuta,hash_sha256:hash}]);
 assert.equal((await chamar('listar_minutas_contrato_rascunho',[id(1)])).rows[0].resultado.minutas.length,1);
 await claims(4);await assert.rejects(chamar('listar_minutas_contrato_rascunho',[id(1)]),/indisponível/);
 await db.exec('reset role');await db.exec('set role anon');
 await assert.rejects(chamar('listar_minutas_contrato_rascunho',[id(1)]),/permission denied/);
 await db.exec('reset role');
});

test('API de aceite confirma hash, sessão e declaração; retry retorna o mesmo aceite',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);await claims(2);await db.exec('set role authenticated');
 const versao=(await chamar('criar_contrato_rascunho',[id(90),dados()])).rows[0].resultado.contrato;
 const args=[id(92),versao.id,versao.hash_sha256,true];
 const primeiro=(await chamar('aceitar_contrato_rascunho',args)).rows[0].resultado;
 const repetido=(await chamar('aceitar_contrato_rascunho',args)).rows[0].resultado;
 assert.equal(primeiro.repetido,false);assert.equal(primeiro.aceite.usuario_id,id(2));
 assert.equal(primeiro.aceite.papel,'cliente');assert.equal(primeiro.aceite.hash_exibido,versao.hash_sha256);
 assert.equal(repetido.repetido,true);assert.equal(repetido.aceite.id,primeiro.aceite.id);
 await assert.rejects(chamar('aceitar_contrato_rascunho',[id(92),versao.id,'0'.repeat(64),true]),/reutilizada/);
 await assert.rejects(chamar('aceitar_contrato_rascunho',[id(93),versao.id,'0'.repeat(64),true]),/expressamente/);
 const consulta=(await chamar('consultar_contratos_rascunho',[id(1),versao.id])).rows[0].resultado;
 assert.equal(consulta.contratos[0].aceites.length,1);
 await db.exec('reset role');
});

test('API só executa para conta autenticada, não anônima ou service role',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);
 await claims(2,{is_anonymous:true});await db.exec('set role authenticated');
 await assert.rejects(chamar('criar_contrato_rascunho',[id(90),dados()]),/autenticada/);
 await db.exec('reset role');
 await db.exec('set role anon');
 await assert.rejects(chamar('consultar_contratos_rascunho',[id(1),null]),/permission denied/);
 await db.exec('reset role');
 await db.exec('set role service_role');
 await assert.rejects(chamar('criar_contrato_rascunho',[id(90),dados()]),/permission denied/);
 await db.exec('reset role');
});

test('wrappers públicos são invoker e rotinas privilegiadas ficam no schema privado',async t=>{
 const {db}=await preparar(t);
 const wrappers=await db.query("select p.proname,p.prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('criar_contrato_rascunho','consultar_contratos_rascunho','aceitar_contrato_rascunho','listar_minutas_contrato_rascunho') order by p.proname");
 assert.equal(wrappers.rows.length,4);assert.ok(wrappers.rows.every(f=>f.prosecdef===false));
 const privileged=await db.query("select p.proname,p.prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.proname in ('api_criar_contrato_rascunho','api_consultar_contratos_rascunho','api_aceitar_contrato_rascunho','api_listar_minutas_contrato_rascunho') order by p.proname");
 assert.equal(privileged.rows.length,4);assert.ok(privileged.rows.every(f=>f.prosecdef===true));
 assert.equal((await db.query("select has_function_privilege('authenticated','public.criar_contrato_rascunho(uuid,jsonb)','execute') permitido")).rows[0].permitido,true);
 assert.equal((await db.query("select has_function_privilege('anon','public.criar_contrato_rascunho(uuid,jsonb)','execute') permitido")).rows[0].permitido,false);
 assert.equal((await db.query("select has_function_privilege('service_role','private.api_criar_contrato_rascunho(uuid,jsonb)','execute') permitido")).rows[0].permitido,false);
 assert.equal((await db.query("select has_function_privilege('authenticated','public.listar_minutas_contrato_rascunho(uuid)','execute') permitido")).rows[0].permitido,true);
 assert.equal((await db.query("select has_function_privilege('anon','public.listar_minutas_contrato_rascunho(uuid)','execute') permitido")).rows[0].permitido,false);
 assert.equal((await db.query("select has_function_privilege('service_role','private.api_listar_minutas_contrato_rascunho(uuid)','execute') permitido")).rows[0].permitido,false);
});

test('API contratual não altera preparações financeiras existentes',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);
 await db.exec(`create table private.preparacoes_pagamento(id integer primary key, observacao text not null);
 insert into private.preparacoes_pagamento values(1,'registro de teste preservado');`);
 const antes=(await db.query('select * from private.preparacoes_pagamento order by id')).rows;
 await claims(2);await db.exec('set role authenticated');
 const versao=(await chamar('criar_contrato_rascunho',[id(90),dados()])).rows[0].resultado.contrato;
 await chamar('consultar_contratos_rascunho',[id(1),versao.id]);
 await chamar('aceitar_contrato_rascunho',[id(92),versao.id,versao.hash_sha256,true]);
 await db.exec('reset role');
 const depois=(await db.query('select * from private.preparacoes_pagamento order by id')).rows;
 assert.deepEqual(depois,antes,'criar, consultar ou aceitar contrato não prepara pagamento');
});

test('funções da API contratual preservam search_path vazio e privilégios por papel',async t=>{
 const {db}=await preparar(t);
 const funcs=(await db.query(`
  select n.nspname,p.proname,p.prosecdef,p.proconfig,
   has_function_privilege('anon',p.oid,'execute') as anon_exec,
   has_function_privilege('authenticated',p.oid,'execute') as authenticated_exec,
   has_function_privilege('service_role',p.oid,'execute') as service_exec
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where (n.nspname='public' and p.proname=any(array[
   'criar_contrato_rascunho','consultar_contratos_rascunho',
   'aceitar_contrato_rascunho','listar_minutas_contrato_rascunho'
  ]))
  or (n.nspname='private' and p.proname=any(array[
   'validar_participante_contrato_rascunho','api_criar_contrato_rascunho',
   'api_consultar_contratos_rascunho','api_aceitar_contrato_rascunho',
   'api_listar_minutas_contrato_rascunho'
  ]))
  order by n.nspname,p.proname
 `)).rows;
 assert.equal(funcs.length,9);
 for(const fn of funcs){
  assert.ok(fn.proconfig?.includes('search_path=""'),fn.nspname+'.'+fn.proname+' fixa search_path vazio');
  assert.equal(fn.anon_exec,false,fn.nspname+'.'+fn.proname+' não executa como anon');
  assert.equal(fn.service_exec,false,fn.nspname+'.'+fn.proname+' não executa como service_role');
  if(fn.nspname==='public'||fn.proname.startsWith('api_'))
   assert.equal(fn.authenticated_exec,true,fn.nspname+'.'+fn.proname+' aceita authenticated');
  else assert.equal(fn.authenticated_exec,false,fn.nspname+'.'+fn.proname+' helper não é executável diretamente');
  if(fn.nspname==='public')assert.equal(fn.prosecdef,false,fn.proname+' permanece SECURITY INVOKER');
  else assert.equal(fn.prosecdef,true,fn.proname+' mantém privilégio interno controlado');
 }
 const tabelas=(await db.query(`
  select n.nspname,c.relname,c.relrowsecurity,
   has_table_privilege('anon',c.oid,'select') as anon_select,
   has_table_privilege('authenticated',c.oid,'select') as authenticated_select,
   has_table_privilege('service_role',c.oid,'select') as service_select
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='private' and c.relname=any(array[
   'versoes_rascunho_contrato','aceites_rascunho_contrato',
   'operacoes_api_contrato_rascunho','minutas_rascunho_contrato'
  ]) order by c.relname
 `)).rows;
 assert.equal(tabelas.length,4);
 for(const tabela of tabelas){
  assert.equal(tabela.relrowsecurity,true,tabela.relname+' mantém RLS');
  assert.equal(tabela.anon_select,false,tabela.relname+' não tem SELECT anon');
  assert.equal(tabela.authenticated_select,false,tabela.relname+' não tem SELECT direto autenticado');
  assert.equal(tabela.service_select,false,tabela.relname+' não tem SELECT direto service_role');
 }
});

test('chaves idempotentes são isoladas entre cliente e profissional',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);
 const chaveCriacao=id(90),snapshot=dados();
 await claims(2);await db.exec('set role authenticated');
 const cliente=(await chamar('criar_contrato_rascunho',[chaveCriacao,snapshot])).rows[0].resultado;
 assert.equal(cliente.repetido,false);
 await claims(3);
 const profissional=(await chamar('criar_contrato_rascunho',[chaveCriacao,snapshot])).rows[0].resultado;
 assert.equal(profissional.repetido,false);
 assert.notEqual(profissional.contrato.id,cliente.contrato.id);
 const repeticaoProfissional=(await chamar('criar_contrato_rascunho',[chaveCriacao,snapshot])).rows[0].resultado;
 assert.equal(repeticaoProfissional.repetido,true);
 assert.equal(repeticaoProfissional.contrato.id,profissional.contrato.id);
 assert.notEqual(repeticaoProfissional.contrato.id,cliente.contrato.id);

 const chaveAceite=id(92),versaoId=profissional.contrato.id,hash=profissional.contrato.hash_sha256;
 await claims(2);
 const aceiteCliente=(await chamar('aceitar_contrato_rascunho',[chaveAceite,versaoId,hash,true])).rows[0].resultado;
 assert.equal(aceiteCliente.repetido,false);
 assert.equal(aceiteCliente.aceite.usuario_id,id(2));
 await claims(3);
 const aceiteProfissional=(await chamar('aceitar_contrato_rascunho',[chaveAceite,versaoId,hash,true])).rows[0].resultado;
 assert.equal(aceiteProfissional.repetido,false);
 assert.equal(aceiteProfissional.aceite.usuario_id,id(3));
 assert.equal(aceiteProfissional.aceite.papel,'profissional');
 assert.notEqual(aceiteProfissional.aceite.id,aceiteCliente.aceite.id);
 const retryProfissional=(await chamar('aceitar_contrato_rascunho',[chaveAceite,versaoId,hash,true])).rows[0].resultado;
 assert.equal(retryProfissional.repetido,true);
 assert.equal(retryProfissional.aceite.id,aceiteProfissional.aceite.id);
 await claims(2);
 const retryCliente=(await chamar('aceitar_contrato_rascunho',[chaveAceite,versaoId,hash,true])).rows[0].resultado;
 assert.equal(retryCliente.repetido,true);
 assert.equal(retryCliente.aceite.id,aceiteCliente.aceite.id);
 const consulta=(await chamar('consultar_contratos_rascunho',[id(1),versaoId])).rows[0].resultado;
 assert.deepEqual(consulta.contratos[0].aceites.map(a=>a.usuario_id).sort(),[id(2),id(3)].sort());
 await db.exec('reset role');
});

test('uma chave idempotente não pode alternar entre criação e aceite',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);
 await claims(2);await db.exec('set role authenticated');
 const chaveCriacao=id(90),chaveAceite=id(92),snapshot=dados();
 const criada=(await chamar('criar_contrato_rascunho',[chaveCriacao,snapshot])).rows[0].resultado.contrato;
 await assert.rejects(
  chamar('aceitar_contrato_rascunho',[chaveCriacao,criada.id,criada.hash_sha256,true]),
  /Chave idempotente reutilizada/
 );
 let consulta=(await chamar('consultar_contratos_rascunho',[id(1),criada.id])).rows[0].resultado;
 assert.equal(consulta.contratos.length,1);
 assert.deepEqual(consulta.contratos[0].aceites,[]);

 const aceite=(await chamar('aceitar_contrato_rascunho',[chaveAceite,criada.id,criada.hash_sha256,true])).rows[0].resultado;
 assert.equal(aceite.repetido,false);
 await assert.rejects(
  chamar('criar_contrato_rascunho',[chaveAceite,{...snapshot,condicoes:'Outro conteúdo de rascunho.'}]),
  /Chave idempotente reutilizada/
 );
 consulta=(await chamar('consultar_contratos_rascunho',[id(1),criada.id])).rows[0].resultado;
 assert.equal(consulta.contratos.length,1);
 assert.equal(consulta.contratos[0].aceites.length,1);
 assert.equal(consulta.contratos[0].aceites[0].usuario_id,id(2));
 await db.exec('reset role');
 assert.equal((await db.query('select count(*)::integer total from private.operacoes_api_contrato_rascunho')).rows[0].total,2);
});

test('aceite exige sessão atual, não expirada e vinculada ao usuário',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);
 await claims(2);await db.exec('set role authenticated');
 const versao=(await chamar('criar_contrato_rascunho',[id(90),dados()])).rows[0].resultado.contrato;
 await claims(2,{exp:Math.floor(Date.now()/1000)-1});
 await assert.rejects(chamar('aceitar_contrato_rascunho',[id(95),versao.id,versao.hash_sha256,true]),/Sessão expirada/);
 await claims(2,{session_id:id(23)});
 await assert.rejects(chamar('aceitar_contrato_rascunho',[id(96),versao.id,versao.hash_sha256,true]),/Sessão revogada ou expirada/);
 await db.exec('reset role');
 await db.query("update auth.sessions set not_after=clock_timestamp()-interval '1 second' where id=$1",[id(22)]);
 await db.query('insert into auth.sessions values($1,$2,null)',[id(25),id(2)]);
 await db.exec('set role authenticated');
 await claims(2,{session_id:id(22)});
 await assert.rejects(chamar('aceitar_contrato_rascunho',[id(97),versao.id,versao.hash_sha256,true]),/Sessão revogada ou expirada/);
 await claims(2,{session_id:id(25)});
 const aceite=(await chamar('aceitar_contrato_rascunho',[id(98),versao.id,versao.hash_sha256,true])).rows[0].resultado;
 assert.equal(aceite.repetido,false);
 assert.equal(aceite.aceite.usuario_id,id(2));
 assert.equal(aceite.aceite.papel,'cliente');
 await db.exec('reset role');
 assert.equal((await db.query('select count(*)::integer total from private.aceites_rascunho_contrato')).rows[0].total,1);
 assert.equal((await db.query('select count(*)::integer total from private.operacoes_api_contrato_rascunho')).rows[0].total,2);
});

test('não participante não distingue pedido inexistente de pedido de outra conta',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);
 await claims(2);await db.exec('set role authenticated');
 const versao=(await chamar('criar_contrato_rascunho',[id(90),dados()])).rows[0].resultado.contrato;
 await claims(4);
 const rejeicao=async promise=>{
  try{await promise;}catch(e){return e.message;}
  assert.fail('A operação deveria ter sido recusada.');
 };
 const erros=[
  await rejeicao(chamar('consultar_contratos_rascunho',[id(1),null])),
  await rejeicao(chamar('consultar_contratos_rascunho',[id(99),null])),
  await rejeicao(chamar('listar_minutas_contrato_rascunho',[id(1)])),
  await rejeicao(chamar('listar_minutas_contrato_rascunho',[id(99)])),
  await rejeicao(chamar('criar_contrato_rascunho',[id(91),dados()])),
  await rejeicao(chamar('criar_contrato_rascunho',[id(92),{...dados(),solicitacao_id:id(99)}])),
  await rejeicao(chamar('aceitar_contrato_rascunho',[id(93),versao.id,versao.hash_sha256,true])),
  await rejeicao(chamar('aceitar_contrato_rascunho',[id(94),id(99),versao.hash_sha256,true]))
 ];
 assert.deepEqual(erros,Array(8).fill('Contrato indisponível'));
 await db.exec('reset role');
 assert.equal((await db.query('select count(*)::integer total from private.versoes_rascunho_contrato')).rows[0].total,1);
 assert.equal((await db.query('select count(*)::integer total from private.aceites_rascunho_contrato')).rows[0].total,0);
 assert.equal((await db.query('select count(*)::integer total from private.operacoes_api_contrato_rascunho')).rows[0].total,1);
});

test('retry idempotente do aceite respeita sessão atual',async t=>{
 const {db,id,claims,dados,chamar}=await preparar(t);
 await claims(2);await db.exec('set role authenticated');
 const versao=(await chamar('criar_contrato_rascunho',[id(90),dados()])).rows[0].resultado.contrato;
 const chave=id(92);
 const aceite=(await chamar('aceitar_contrato_rascunho',[chave,versao.id,versao.hash_sha256,true])).rows[0].resultado;
 await db.exec('reset role');
 await db.query("update auth.sessions set not_after=clock_timestamp()-interval '1 second' where id=$1",[id(22)]);
 await db.query('insert into auth.sessions values($1,$2,null)',[id(25),id(2)]);
 await db.exec('set role authenticated');
 await claims(2,{session_id:id(22)});
 await assert.rejects(chamar('aceitar_contrato_rascunho',[chave,versao.id,versao.hash_sha256,true]),/Sessão revogada ou expirada/);
 await claims(2,{session_id:id(25)});
 const retry=(await chamar('aceitar_contrato_rascunho',[chave,versao.id,versao.hash_sha256,true])).rows[0].resultado;
 assert.equal(retry.repetido,true);
 assert.equal(retry.aceite.id,aceite.aceite.id);
 await db.exec('reset role');
 assert.equal((await db.query('select count(*)::integer total from private.aceites_rascunho_contrato')).rows[0].total,1);
 assert.equal((await db.query('select count(*)::integer total from private.operacoes_api_contrato_rascunho')).rows[0].total,2);
});
