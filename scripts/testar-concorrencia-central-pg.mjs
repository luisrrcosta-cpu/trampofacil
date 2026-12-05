import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

const url=new URL(process.env.TRAMPOFACIL_CENTRAL_TEST_URL || 'http://invalido');
assert.ok(url.protocol==='postgres:' && ['127.0.0.1','localhost'].includes(url.hostname) &&
 url.pathname==='/trampofacil_central_test' && !url.search && !url.hash,
 'Somente banco descartável da central em loopback.');
const {default:postgres}=await import('postgres');
const options={max:1,prepare:false,connect_timeout:5,connection:{statement_timeout:10000,lock_timeout:7000}};
const admin=postgres(url.href,options),a=postgres(url.href,options),b=postgres(url.href,options);
const resultado=p=>Promise.resolve(p).then(value=>({value}),error=>({error}));
try {
 assert.equal((await admin`select current_database() nome`)[0].nome,'trampofacil_central_test');
 assert.equal((await admin`select count(*)::int n from information_schema.tables
  where table_schema in ('public','auth','central_atendimento')`)[0].n,0,'Exige banco vazio.');
 await admin.unsafe(`create role anon;create role authenticated;create role service_role;
 create schema auth;create table auth.users(id uuid primary key);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
 create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;`);
 for(const nome of ['central-chamados','central-historico','central-transicao','central-operadores'])
  await admin.unsafe(await readFile(new URL('../supabase/homologacao/'+nome+'-candidato.sql',import.meta.url),'utf8'));
 await admin.unsafe(await readFile(new URL('../supabase/migrations/20261204152531_central_rpc_autenticada_homologacao.sql',import.meta.url),'utf8'));
 console.log('PASS upgrade da central instalado sobre base privada descartável');
 const operador=randomUUID(),sessao=randomUUID();
 await admin`insert into auth.users values(${operador})`;
 await admin`insert into auth.sessions values(${sessao},${operador},null)`;
 await admin`insert into central_atendimento.operadores(usuario_id,ativo) values(${operador},true)`;
 const claims=()=>({sub:operador,role:'authenticated',is_anonymous:false,session_id:sessao,exp:Math.floor(Date.now()/1000)+3600});
 const entrar=async(c,extra={})=>c`select set_config('request.jwt.claims',${JSON.stringify({...claims(),...extra})},false)`;
 await entrar(a);await entrar(b);
 const pidA=(await a`select pg_backend_pid() pid`)[0].pid;
 const pidB=(await b`select pg_backend_pid() pid`)[0].pid;
 const esperarLock=async(pid,bloqueador)=>{
  const fim=Date.now()+5000;
  while(Date.now()<fim){
   const [row]=await admin`select wait_event_type,pg_blocking_pids(pid) bloqueadores from pg_stat_activity where pid=${pid}`;
   if(row?.wait_event_type==='Lock' && row.bloqueadores.includes(bloqueador))return;
   await new Promise(r=>setTimeout(r,25));
  }
  throw new Error('Conexão não aguardou o bloqueador esperado');
 };
 const criar=c=>c`select central_atendimento.criar_chamado('eletricista','urgente','Centro') id`;
 const contar=async()=>Number((await admin`select count(*)::int n from central_atendimento.chamados`)[0].n);
 const negar=async p=>assert.equal((await p).error?.code,'42501');

 // Revogação já em andamento ganha do cadastro e nenhum chamado é criado.
 await a`begin`;await a`delete from auth.sessions where id=${sessao}`;
 let pendente=resultado(criar(b));await esperarLock(pidB,pidA);await a`commit`;
 await negar(pendente);assert.equal(await contar(),0);
 console.log('PASS revogação concorrente impede cadastro');
 await admin`insert into auth.sessions values(${sessao},${operador},null)`;

 // O operador é reavaliado após a espera na linha alterada.
 await a`begin`;await a`update central_atendimento.operadores set ativo=false where usuario_id=${operador}`;
 pendente=resultado(criar(b));await esperarLock(pidB,pidA);await a`commit`;
 await negar(pendente);assert.equal(await contar(),0);
 console.log('PASS desativação concorrente impede cadastro');
 await admin`update central_atendimento.operadores set ativo=true where usuario_id=${operador}`;

 // Token expira enquanto a sessão está válida e o operador está bloqueado.
 let exp=Math.floor(Date.now()/1000)+2;
 await entrar(b,{exp});await a`begin`;
 await a`select usuario_id from central_atendimento.operadores where usuario_id=${operador} for update`;
 pendente=resultado(criar(b));await esperarLock(pidB,pidA);
 await new Promise(r=>setTimeout(r,Math.max(0,exp*1000-Date.now()+50)));await a`commit`;
 await negar(pendente);assert.equal(await contar(),0);
 console.log('PASS token expirado durante espera impede cadastro');
 await entrar(b);

 // not_after também é revalidado após o lock do operador.
 const prazo=new Date(Date.now()+2000);
 await admin`update auth.sessions set not_after=${prazo} where id=${sessao}`;
 await a`begin`;await a`select usuario_id from central_atendimento.operadores where usuario_id=${operador} for update`;
 pendente=resultado(criar(b));await esperarLock(pidB,pidA);
 await new Promise(r=>setTimeout(r,Math.max(0,prazo.getTime()-Date.now()+50)));await a`commit`;
 await negar(pendente);assert.equal(await contar(),0);
 console.log('PASS sessão expirada durante espera impede cadastro');
 await admin`update auth.sessions set not_after=null where id=${sessao}`;

 // Na ordem inversa o cadastro termina antes da revogação, que aguarda FOR SHARE.
 await a`begin`;const criado=(await criar(a))[0].id;assert.ok(criado);
 pendente=resultado(b`delete from auth.sessions where id=${sessao}`);
 await esperarLock(pidB,pidA);await a`commit`;
 assert.equal((await pendente).error,undefined);assert.equal(await contar(),1);
 await negar(resultado(criar(b)));assert.equal(await contar(),1);
 console.log('PASS cadastro anterior preservado; revogação bloqueia novos cadastros');

 // Consulta e transição usam o mesmo ciclo de autorização sob contenção real.
 await admin`insert into auth.sessions values(${sessao},${operador},null)`;
 const chamado=(await admin`select id from central_atendimento.chamados limit 1`)[0].id;
 const consultar=c=>c`select * from central_atendimento.consultar_fila(20,0)`;
 const transitar=c=>c`select central_atendimento.transitar_autorizado(${chamado},'novo','aguardando_profissional')`;
 const inalterado=async()=>{
  assert.equal((await admin`select estado from central_atendimento.chamados where id=${chamado}`)[0].estado,'novo');
  assert.equal((await admin`select count(*)::int n from central_atendimento.historico`)[0].n,0);
 };
 for(const [nome,operacao] of [['consulta',consultar],['transição',transitar]]){
  await entrar(b);
  await a`begin`;await a`delete from auth.sessions where id=${sessao}`;
  pendente=resultado(operacao(b));await esperarLock(pidB,pidA);await a`commit`;
  await negar(pendente);await inalterado();
  console.log('PASS '+nome+' recusada após revogação concorrente');
  await admin`insert into auth.sessions values(${sessao},${operador},null)`;

  await a`begin`;await a`update central_atendimento.operadores set ativo=false where usuario_id=${operador}`;
  pendente=resultado(operacao(b));await esperarLock(pidB,pidA);await a`commit`;
  await negar(pendente);await inalterado();
  console.log('PASS '+nome+' recusada após desativação concorrente');
  await admin`update central_atendimento.operadores set ativo=true where usuario_id=${operador}`;

  exp=Math.floor(Date.now()/1000)+2;await entrar(b,{exp});
  await a`begin`;await a`select usuario_id from central_atendimento.operadores where usuario_id=${operador} for update`;
  pendente=resultado(operacao(b));await esperarLock(pidB,pidA);
  await new Promise(r=>setTimeout(r,Math.max(0,exp*1000-Date.now()+50)));await a`commit`;
  await negar(pendente);await inalterado();
  console.log('PASS '+nome+' recusada se token expira aguardando operador');
  await entrar(b);

  const fimSessao=new Date(Date.now()+2000);
  await admin`update auth.sessions set not_after=${fimSessao} where id=${sessao}`;
  await a`begin`;await a`select usuario_id from central_atendimento.operadores where usuario_id=${operador} for update`;
  pendente=resultado(operacao(b));await esperarLock(pidB,pidA);
  await new Promise(r=>setTimeout(r,Math.max(0,fimSessao.getTime()-Date.now()+50)));await a`commit`;
  await negar(pendente);await inalterado();
  console.log('PASS '+nome+' recusada se sessão expira aguardando operador');
  await admin`update auth.sessions set not_after=null where id=${sessao}`;
 }
 // Também há uma segunda espera possível na transição: a própria linha do chamado.
 exp=Math.floor(Date.now()/1000)+2;await entrar(b,{exp});
 await a`begin`;await a`select id from central_atendimento.chamados where id=${chamado} for update`;
 pendente=resultado(transitar(b));await esperarLock(pidB,pidA);
 await new Promise(r=>setTimeout(r,Math.max(0,exp*1000-Date.now()+50)));await a`commit`;
 await negar(pendente);await inalterado();
 console.log('PASS transição recusada se token expira aguardando chamado');
 await entrar(b);await transitar(b);
 assert.equal((await consultar(b)).length,1);
 assert.equal((await admin`select operador_id from central_atendimento.historico`)[0].operador_id,operador);
 assert.equal((await admin`select count(*)::int n from central_atendimento.historico`)[0].n,1);
 console.log('PASS consulta e transição válidas mantêm fila e auditoria');


 // Os wrappers exercitam permissões reais do papel authenticated.
 await b.unsafe('set role authenticated');
 const consultaRpc=()=>b`select * from public.central_consultar_fila()`;
 const transicaoRpc=()=>b`select public.central_transitar_chamado(${chamado},'aguardando_profissional','profissional_localizado')`;
 await a`begin`;await a`delete from auth.sessions where id=${sessao}`;
 pendente=resultado(consultaRpc());await esperarLock(pidB,pidA);await a`commit`;
 await negar(pendente);
 console.log('PASS RPC de consulta revalida revogação concorrente como authenticated');
 await admin`insert into auth.sessions values(${sessao},${operador},null)`;
 exp=Math.floor(Date.now()/1000)+2;await entrar(b,{exp});
 await a`begin`;await a`select id from central_atendimento.chamados where id=${chamado} for update`;
 pendente=resultado(transicaoRpc());await esperarLock(pidB,pidA);
 await new Promise(r=>setTimeout(r,Math.max(0,exp*1000-Date.now()+50)));await a`commit`;
 await negar(pendente);
 assert.equal((await admin`select estado from central_atendimento.chamados where id=${chamado}`)[0].estado,'aguardando_profissional');
 assert.equal((await admin`select count(*)::int n from central_atendimento.historico`)[0].n,1);
 console.log('PASS RPC de transição recusa token expirado esperando chamado');
 await entrar(b);
 const novo=(await b`select public.central_criar_chamado('encanador','programado','Centro') id`)[0].id;
 assert.ok(novo);await transicaoRpc();assert.equal((await consultaRpc()).length,1);
 const direto=await resultado(b`select * from central_atendimento.chamados`);assert.equal(direto.error?.code,'42501');
 assert.equal((await admin`select count(*)::int n from central_atendimento.historico where operador_id=${operador}`)[0].n,2);
 console.log('PASS RPC authenticated funciona sem conceder acesso direto à central');

 // Duas conexões autenticadas enviam a mesma operação antes do primeiro commit.
 await admin.unsafe(await readFile(new URL('../supabase/homologacao/central-cadastro-idempotente-candidato.sql',import.meta.url),'utf8'));
 await entrar(a);await entrar(b);
 await a.unsafe('set role authenticated');
 const base=await contar(),chave=randomUUID();
 const registrar=(c,op,servico='encanador')=>c`select public.central_registrar_chamado(${op},${servico},'urgente','Centro') id`;
 await a`begin`;
 const primeira=(await registrar(a,chave))[0].id;
 pendente=resultado(registrar(b,chave));await esperarLock(pidB,pidA);await a`commit`;
 assert.equal((await pendente).value?.[0].id,primeira);
 assert.equal(await contar(),base+1);
 console.log('PASS dois envios concorrentes autenticados retornam um único chamado');

 const conflito=randomUUID();
 await a`begin`;await registrar(a,conflito);
 pendente=resultado(registrar(b,conflito,'chaveiro'));await esperarLock(pidB,pidA);await a`commit`;
 assert.equal((await pendente).error?.code,'23505');
 assert.equal(await contar(),base+2);
 console.log('PASS reenvio concorrente com dados diferentes não duplica nem sobrescreve');


} finally {
 await Promise.allSettled([a.unsafe('rollback'),b.unsafe('rollback')]);
 await Promise.all([admin.end(),a.end(),b.end()]);
}
