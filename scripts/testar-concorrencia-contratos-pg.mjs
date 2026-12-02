import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import postgres from 'postgres';
import {prepararRascunhoContrato,serializarRascunhoContrato} from '../contratos-core.js';

const url=new URL(process.env.TRAMPOFACIL_PG_CONCURRENCY_URL || 'http://invalido');
assert.ok(url.protocol==='postgres:' && ['127.0.0.1','localhost'].includes(url.hostname) &&
 url.pathname==='/trampofacil_contratos_test' && !url.search && !url.hash,
 'Somente banco descartável de contratos em loopback.');
const options={max:1,prepare:false,connect_timeout:5,connection:{statement_timeout:10000,lock_timeout:7000}};
const admin=postgres(url.href,options),a=postgres(url.href,options),b=postgres(url.href,options);
const resultado=p=>Promise.resolve(p).then(value=>({value}),error=>({error}));
try {
 assert.equal((await admin`select current_database() nome`)[0].nome,'trampofacil_contratos_test');
 assert.equal((await admin`select count(*)::int n from information_schema.tables where table_schema in ('public','private','auth')`)[0].n,0,'Exige banco vazio; não reutilize dados.');
 await admin.unsafe(`create role anon;create role authenticated;create role service_role;
 create schema auth;create schema private;create table auth.users(id uuid primary key);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
 create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
 create table public.solicitacoes(id uuid primary key,cliente_usuario_id uuid,profissional_usuario_id uuid,status text,valor_centavos integer,atualizado_em timestamptz,criado_em timestamptz not null default clock_timestamp());
 grant select on public.solicitacoes to authenticated;
 grant update(status) on public.solicitacoes to authenticated;`);
 await admin.unsafe(await readFile(new URL('../supabase/migrations/20261202000911_20261202000752_contratos_eletronicos_api_homologacao.sql',import.meta.url),'utf8'));
 await admin.unsafe(await readFile(new URL('../supabase/homologacao/inicio_servico_contrato.sql',import.meta.url),'utf8'));
 const cliente=randomUUID(),profissional=randomUUID(),sessao=randomUUID();
 await admin`insert into auth.users values(${cliente}),(${profissional})`;
 await admin`insert into auth.sessions values(${sessao},${cliente},null)`;
 await admin`insert into private.minutas_rascunho_contrato(versao,texto_integral)
  values('ensaio-v1','Minuta integral de ensaio técnico. Não é contrato vigente.')`;
 const claims=JSON.stringify({sub:cliente,role:'authenticated',is_anonymous:false,session_id:sessao,exp:Math.floor(Date.now()/1000)+3600});
 for(const c of [admin,a,b])await c`select set_config('request.jwt.claims',${claims},false)`;
 const pid=(await b`select pg_backend_pid() pid`)[0].pid;
 const esperarLock=async()=>{
  const fim=Date.now()+5000;
  while(Date.now()<fim){
   const rows=await admin`select wait_event_type from pg_stat_activity where pid=${pid}`;
   if(rows[0]?.wait_event_type==='Lock')return;
   await new Promise(r=>setTimeout(r,30));
  }
  throw new Error('Segunda conexão não disputou o lock esperado');
 };
 const criar=async()=>{
  const pedido=randomUUID(),em='2026-11-27T15:00:00Z';
  await admin`insert into solicitacoes values(${pedido},${cliente},${profissional},'proposta',10000,${em})`;
  const dados={solicitacao_id:pedido,cliente_usuario_id:cliente,profissional_usuario_id:profissional,versao_minuta:'ensaio-v1',escopo:'Pintura interna conforme orçamento.',materiais_descricao:'Materiais do cliente.',mao_obra_centavos:10000,materiais_centavos:0,total_centavos:10000,inicio_previsto:'2026-12-01',fim_previsto:'2026-12-03',condicoes:'Condições apenas de ensaio técnico.'};
  const inserir=async(c,anterior=null,condicoes=dados.condicoes)=>{
   const entrada={...dados,condicoes};
   return (await c`insert into private.versoes_rascunho_contrato(solicitacao_id,orcamento_em,snapshot,conteudo_serializado,anterior_id,autor_usuario_id,criado_em,hash_sha256)
   values(${pedido},${em},${c.json(prepararRascunhoContrato(entrada))},${serializarRascunhoContrato(entrada)},${anterior},${cliente},now(),${'0'.repeat(64)}) returning *`)[0];
  };
  const versao=await inserir(admin),op=randomUUID();
  const aceitar=c=>c`insert into private.aceites_rascunho_contrato(versao_id,usuario_id,papel,sessao_id,operacao_id,hash_exibido,declaracao_confirmada,criado_em)
   values(${versao.id},${cliente},'cliente',${sessao},${op},${versao.hash_sha256},true,now()) returning *`;
  return {pedido,inserir,versao,aceitar};
 };
 // Revisão ganha a disputa: aceite da versão anterior deve falhar após esperar.
 let f=await criar();await a`begin`;
 const nova=await f.inserir(a,f.versao.id,'Condições revisadas antes do aceite.');
 let pendente=resultado(f.aceitar(b));await esperarLock();await a`commit`;
 assert.equal((await pendente).error?.code,'40001');assert.equal(nova.revisao,2);
 console.log('PASS revisão concorrente impede aceite obsoleto');
 // Aceite ganha: evidência histórica preservada; nova versão não herda aceite.
 f=await criar();await a`begin`;await f.aceitar(a);
 pendente=resultado(f.inserir(b,f.versao.id,'Condições posteriores ao aceite.'));await esperarLock();await a`commit`;
 const posterior=(await pendente).value;assert.equal(posterior.revisao,2);
 assert.equal((await admin`select count(*)::int n from private.aceites_rascunho_contrato where versao_id=${posterior.id}`)[0].n,0);
 assert.equal((await admin`select count(*)::int n from private.aceites_rascunho_contrato where versao_id=${f.versao.id}`)[0].n,1);
 console.log('PASS nova revisão não herda aceite anterior');
 // Dois envios da mesma operação nunca criam dois aceites.
 f=await criar();await a`begin`;await f.aceitar(a);
 pendente=resultado(f.aceitar(b));await esperarLock();await a`commit`;
 assert.equal((await pendente).error?.code,'23505');
 assert.equal((await admin`select count(*)::int n from private.aceites_rascunho_contrato where versao_id=${f.versao.id}`)[0].n,1);
 console.log('PASS envio concorrente não duplica evidência');
 // Revogação vence: token ainda não expirado não basta para aceitar.
 f=await criar();await a`begin`;await a`delete from auth.sessions where id=${sessao}`;
 pendente=resultado(f.aceitar(b));await esperarLock();await a`commit`;
 assert.equal((await pendente).error?.code,'42501');
 assert.equal((await admin`select count(*)::int n from private.aceites_rascunho_contrato where versao_id=${f.versao.id}`)[0].n,0);
 console.log('PASS sessão revogada durante disputa impede aceite');
 await admin`insert into auth.sessions values(${sessao},${cliente},null)`;
 const exp=Math.floor(Date.now()/1000)+2;
 await b`select set_config('request.jwt.claims',${JSON.stringify({...JSON.parse(claims),exp})},false)`;
 f=await criar();await a`begin`;await a`select id from solicitacoes where id=${f.pedido} for update`;
 pendente=resultado(f.aceitar(b));await esperarLock();
 await new Promise(r=>setTimeout(r,Math.max(0,exp*1000-Date.now()+30)));await a`commit`;
 assert.equal((await pendente).error?.code,'42501');
 assert.equal((await admin`select count(*)::int n from private.aceites_rascunho_contrato where versao_id=${f.versao.id}`)[0].n,0);
 console.log('PASS token que expira durante espera impede aceite');

 // A API reserva a chave idempotente antes de persistir; retries concorrentes aguardam e reutilizam o resultado.
 await b`select set_config('request.jwt.claims',${claims},false)`;
 await a.unsafe('set role authenticated');await b.unsafe('set role authenticated');
 const novaSolicitacao=async()=>{
  const pedido=randomUUID(),em='2026-12-01T12:00:00Z';
  await admin`insert into solicitacoes values(${pedido},${cliente},${profissional},'proposta',10000,${em})`;
  return {pedido,em};
 };
 const snapshot=(pedido,condicoes='Condições técnicas de ensaio, sem vigência jurídica.')=>prepararRascunhoContrato({
  solicitacao_id:pedido,cliente_usuario_id:cliente,profissional_usuario_id:profissional,versao_minuta:'ensaio-v1',
  escopo:'Pintura interna conforme orçamento aprovado.',materiais_descricao:'Materiais fornecidos pelo cliente.',
  mao_obra_centavos:10000,materiais_centavos:0,total_centavos:10000,
  inicio_previsto:'2026-12-03',fim_previsto:'2026-12-04',condicoes
 });
 const criarViaApi=(c,op,pedido,condicoes)=>c`select public.criar_contrato_rascunho(
  ${op},${c.json(snapshot(pedido,condicoes))}) resultado`;
 const aceitarViaApi=(c,op,versao,hash)=>c`select public.aceitar_contrato_rascunho(
  ${op},${versao},${hash},true) resultado`;
 const contarVersoes=async pedido=>Number((await admin`select count(*)::int n
  from private.versoes_rascunho_contrato where solicitacao_id=${pedido}`)[0].n);
 const contarOperacao=async op=>Number((await admin`select count(*)::int n
  from private.operacoes_api_contrato_rascunho where usuario_id=${cliente} and operacao_id=${op}`)[0].n);

 // Repetição simultânea da mesma criação retorna a versão já criada.
 let s=await novaSolicitacao(),op=randomUUID();await a`begin`;
 const primeiraCriacao=(await criarViaApi(a,op,s.pedido))[0].resultado;
 pendente=resultado(criarViaApi(b,op,s.pedido));await esperarLock();await a`commit`;
 const retryCriacao=(await pendente).value[0].resultado;
 assert.equal(primeiraCriacao.repetido,false);assert.equal(retryCriacao.repetido,true);
 assert.equal(retryCriacao.contrato.id,primeiraCriacao.contrato.id);
 assert.equal(await contarVersoes(s.pedido),1);assert.equal(await contarOperacao(op),1);
 console.log('PASS retry concorrente de criação reutiliza a versão');

 // A mesma chave concorrente com corpo diferente não cria uma segunda revisão.
 s=await novaSolicitacao();op=randomUUID();await a`begin`;
 await criarViaApi(a,op,s.pedido);
 pendente=resultado(criarViaApi(b,op,s.pedido,'Corpo alterado reutilizando a chave idempotente.'));
 await esperarLock();await a`commit`;
 assert.equal((await pendente).error?.code,'22023');
 assert.equal(await contarVersoes(s.pedido),1);assert.equal(await contarOperacao(op),1);
 console.log('PASS corpo divergente com retry concorrente é recusado');

 // Retry de aceite simultâneo retorna a evidência original sem duplicá-la.
 s=await novaSolicitacao();op=randomUUID();
 const criada=(await criarViaApi(a,op,s.pedido))[0].resultado.contrato;
 op=randomUUID();await a`begin`;
 const primeiroAceite=(await aceitarViaApi(a,op,criada.id,criada.hash_sha256))[0].resultado;
 pendente=resultado(aceitarViaApi(b,op,criada.id,criada.hash_sha256));await esperarLock();await a`commit`;
 const retryAceite=(await pendente).value[0].resultado;
 assert.equal(primeiroAceite.repetido,false);assert.equal(retryAceite.repetido,true);
 assert.equal(retryAceite.aceite.id,primeiroAceite.aceite.id);
 assert.equal((await admin`select count(*)::int n from private.aceites_rascunho_contrato where versao_id=${criada.id}`)[0].n,1);
 assert.equal(await contarOperacao(op),1);
 console.log('PASS retry concorrente de aceite reutiliza a evidência');

 // Reutilizar a mesma chave de aceite com hash diferente é recusado após a primeira operação.
 await a`begin`;
 await aceitarViaApi(a,op,criada.id,criada.hash_sha256);
 pendente=resultado(aceitarViaApi(b,op,criada.id,'0'.repeat(64)));
 await esperarLock();await a`commit`;
 assert.equal((await pendente).error?.code,'22023');
 assert.equal((await admin`select count(*)::int n from private.aceites_rascunho_contrato where versao_id=${criada.id}`)[0].n,1);
 assert.equal(await contarOperacao(op),1);
 console.log('PASS hash divergente com retry concorrente é recusado');

 // O aceite profissional vence a disputa: o início espera pelo mesmo lock e só então valida ambos.
 const sessaoProfissional=randomUUID();
 await admin`insert into auth.sessions values(${sessaoProfissional},${profissional},null)`;
 const claimsProfissional=JSON.stringify({sub:profissional,role:'authenticated',is_anonymous:false,session_id:sessaoProfissional,exp:Math.floor(Date.now()/1000)+3600});
 const pedidoAceito=async()=>{
  const pedido=randomUUID(),em='2026-12-01T12:00:00Z';
  await admin`insert into solicitacoes(id,cliente_usuario_id,profissional_usuario_id,status,valor_centavos,atualizado_em)
   values(${pedido},${cliente},${profissional},'aceita',10000,${em})`;
  const criada=(await criarViaApi(a,randomUUID(),pedido))[0].resultado.contrato;
  await aceitarViaApi(a,randomUUID(),criada.id,criada.hash_sha256);
  return {pedido,criada};
 };
 let iniciado=await pedidoAceito();
 await a`select set_config('request.jwt.claims',${claimsProfissional},false)`;
 await b`select set_config('request.jwt.claims',${claimsProfissional},false)`;
 await a`begin`;await aceitarViaApi(a,randomUUID(),iniciado.criada.id,iniciado.criada.hash_sha256);
 pendente=resultado(b`update public.solicitacoes set status='em_andamento' where id=${iniciado.pedido}`);
 await esperarLock();await a`commit`;
 assert.equal((await pendente).error,undefined);
 assert.equal((await admin`select status from solicitacoes where id=${iniciado.pedido}`)[0].status,'em_andamento');
 console.log('PASS início aguarda aceite concorrente e só prossegue após ambos');

 // O início chega primeiro com um aceite; o profissional concorrente não consegue autorizar retroativamente essa tentativa.
 await a`select set_config('request.jwt.claims',${claims},false)`;
 iniciado=await pedidoAceito();
 await a`select set_config('request.jwt.claims',${claimsProfissional},false)`;
 await b`select set_config('request.jwt.claims',${claimsProfissional},false)`;
 await a`begin`;await a`select id from solicitacoes where id=${iniciado.pedido} for update`;
 const aceiteProfissional=resultado(aceitarViaApi(b,randomUUID(),iniciado.criada.id,iniciado.criada.hash_sha256));
 await esperarLock();
 await assert.rejects(a`update public.solicitacoes set status='em_andamento' where id=${iniciado.pedido}`,/duas partes precisam aceitar/);
 await a`rollback`;
 assert.equal((await aceiteProfissional).error,undefined);
 assert.equal((await admin`select status from solicitacoes where id=${iniciado.pedido}`)[0].status,'aceita');
 await admin`select set_config('request.jwt.claims',${claimsProfissional},false)`;
 await admin`update public.solicitacoes set status='em_andamento' where id=${iniciado.pedido}`;
 assert.equal((await admin`select status from solicitacoes where id=${iniciado.pedido}`)[0].status,'em_andamento');
 await b`select set_config('request.jwt.claims',${claims},false)`;
 console.log('PASS início prematuro não ganha corrida com o segundo aceite');
}finally{
 await Promise.allSettled([a.unsafe('rollback'),b.unsafe('rollback')]);
 await Promise.all([admin.end(),a.end(),b.end()]);
}
