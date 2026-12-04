import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('transição autorizada exige operador ativo e registra identidade autenticada',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec("create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key); create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz); create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$; create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;");
 for(const nome of ['chamados','historico','transicao','operadores','transicao-autorizada']) await db.exec(await readFile(new URL('../supabase/homologacao/central-'+nome+'-candidato.sql',import.meta.url),'utf8'));
 const id='11111111-1111-4111-8111-111111111111';
 const {rows:[c]}=await db.query("insert into central_atendimento.chamados(categoria,urgencia,bairro) values ('eletricista','urgente','Centro') returning id");
 const transitar=(a,b)=>db.query('select central_atendimento.transitar_autorizado($1,$2,$3)',[c.id,a,b]);
 await assert.rejects(transitar('novo','aguardando_profissional'),/Acesso negado/);
 await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
 await db.query('insert into auth.users values ($1)',[id]);
 const sessao='22222222-2222-4222-8222-222222222222';
 await db.query('insert into auth.sessions values($1,$2,null)',[sessao,id]);
 const claims={sub:id,role:'authenticated',is_anonymous:false,session_id:sessao,exp:Math.floor(Date.now()/1000)+3600};
 const assumir=extras=>db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({...claims,...extras})]);
 await assumir({});
 await assert.rejects(transitar('novo','aguardando_profissional'),/Acesso negado/);
 await db.query('insert into central_atendimento.operadores(usuario_id) values ($1)',[id]);
 await assert.rejects(transitar('novo','aguardando_profissional'),/Acesso negado/);
 await db.query('update central_atendimento.operadores set ativo=true');
 for(const extras of [{role:'service_role'},{is_anonymous:true},{is_anonymous:null},{exp:0},{exp:null},{exp:'9999999999'},{session_id:null},{session_id:'invalida'},{session_id:'33333333-3333-4333-8333-333333333333'}]){
  await assumir(extras);await assert.rejects(transitar('novo','aguardando_profissional'),/Acesso negado/);
 }
 await assumir({});
 await db.query("update auth.sessions set not_after='2000-01-01' where id=$1",[sessao]);
 await assert.rejects(transitar('novo','aguardando_profissional'),/Acesso negado/);
 await db.query('update auth.sessions set not_after=null where id=$1',[sessao]);
 await db.query('insert into auth.users values($1)',['44444444-4444-4444-8444-444444444444']);
 await db.query('update auth.sessions set user_id=$1 where id=$2',['44444444-4444-4444-8444-444444444444',sessao]);
 await assert.rejects(transitar('novo','aguardando_profissional'),/Acesso negado/);
 await db.query('delete from auth.sessions where id=$1',[sessao]);
 await assert.rejects(transitar('novo','aguardando_profissional'),/Acesso negado/);
 await db.query('insert into auth.sessions values($1,$2,null)',[sessao,id]);
 for(const role of ['anon','authenticated','service_role']){
  await db.exec('set role '+role);
  try{await assert.rejects(transitar('novo','aguardando_profissional'),/permission denied/);}finally{await db.exec('reset role');}
 }
 await transitar('novo','aguardando_profissional');
 assert.equal((await db.query('select count(*)::int n from central_atendimento.historico')).rows[0].n,1);
 assert.equal((await db.query('select operador_id from central_atendimento.historico')).rows[0].operador_id,id);
 await db.query('update central_atendimento.operadores set ativo=false');
 await assert.rejects(transitar('aguardando_profissional','cancelado'),/Acesso negado/);
 assert.equal((await db.query('select estado from central_atendimento.chamados')).rows[0].estado,'aguardando_profissional');
});

