import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('fila central exige operador ativo e prioriza urgência com paginação',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec("create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key); create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz); create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$; create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;");
 for(const nome of ['chamados','operadores','consulta']) await db.exec(await readFile(new URL('../supabase/homologacao/central-'+nome+'-candidato.sql',import.meta.url),'utf8'));
 const id='11111111-1111-4111-8111-111111111111';
 const fila=(limite=20,offset=0)=>db.query('select * from central_atendimento.consultar_fila($1,$2)',[limite,offset]);
 await assert.rejects(fila(),/Acesso negado/);
 await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
 await db.query('insert into auth.users values ($1)',[id]);
 const sessao='22222222-2222-4222-8222-222222222222';
 await db.query('insert into auth.sessions values($1,$2,null)',[sessao,id]);
 const claims={sub:id,role:'authenticated',is_anonymous:false,session_id:sessao,exp:Math.floor(Date.now()/1000)+3600};
 const assumir=extras=>db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({...claims,...extras})]);
 await assumir({});
 await db.query('insert into central_atendimento.operadores(usuario_id) values ($1)',[id]);
 await assert.rejects(fila(),/Acesso negado/);
 await db.exec("update central_atendimento.operadores set ativo=true; insert into central_atendimento.chamados(categoria,urgencia,bairro,estado,criado_em) values ('eletricista','programado','Centro','novo','2026-12-01'),('encanador','urgente','Centro','novo','2026-12-02'),('chaveiro','urgente','Centro','aguardando_profissional','2026-12-01'),('eletricista','urgente','Centro','concluido','2026-11-30');");
 for(const extras of [{role:'service_role'},{is_anonymous:true},{is_anonymous:null},{exp:0},{exp:null},{exp:'9999999999'},{session_id:null},{session_id:'invalida'},{session_id:'33333333-3333-4333-8333-333333333333'}]){
  await assumir(extras);await assert.rejects(fila(),/Acesso negado/);
 }
 await assumir({});
 await db.query("update auth.sessions set not_after='2000-01-01' where id=$1",[sessao]);
 await assert.rejects(fila(),/Acesso negado/);
 await db.query('update auth.sessions set not_after=null where id=$1',[sessao]);
 await db.query('insert into auth.users values($1)',['44444444-4444-4444-8444-444444444444']);
 await db.query('update auth.sessions set user_id=$1 where id=$2',['44444444-4444-4444-8444-444444444444',sessao]);
 await assert.rejects(fila(),/Acesso negado/);
 await db.query('delete from auth.sessions where id=$1',[sessao]);
 await assert.rejects(fila(),/Acesso negado/);
 await db.query('insert into auth.sessions values($1,$2,null)',[sessao,id]);
 for(const role of ['anon','authenticated','service_role']){
  await db.exec('set role '+role);
  try{await assert.rejects(fila(),/permission denied/);}finally{await db.exec('reset role');}
 }
 assert.deepEqual((await fila()).rows.map(x=>x.categoria),['chaveiro','encanador','eletricista']);
 assert.equal((await fila(1,1)).rows[0].categoria,'encanador');
 for(const args of [[0,0],[101,0],[20,-1],[20,10001],[null,0]]) await assert.rejects(fila(...args),/Paginação inválida/);
 await db.exec('update central_atendimento.operadores set ativo=false');
 await assert.rejects(fila(),/Acesso negado/);
});

