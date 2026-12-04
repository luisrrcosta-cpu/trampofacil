import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('cadastro manual exige operador ativo e valida dados',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec("create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key); create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz); create function auth.jwt() returns jsonb language sql as $$ select current_setting('request.jwt.claims',true)::jsonb $$; create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;");
 for(const nome of ['central-chamados','central-operadores','central-criar-chamado']) await db.exec(await readFile(new URL('../supabase/homologacao/'+nome+'-candidato.sql',import.meta.url),'utf8'));
 const id='11111111-1111-4111-8111-111111111111';
 const criar=()=>db.query("select central_atendimento.criar_chamado('eletricista','urgente',' Centro ') as id");
 await assert.rejects(criar(),/Acesso negado/);
 await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
 await assert.rejects(criar(),/Acesso negado/);
 await db.query('insert into auth.users values ($1)',[id]);
 await db.query('insert into central_atendimento.operadores(usuario_id) values ($1)',[id]);
 await assert.rejects(criar(),/Acesso negado/);
 await db.query('update central_atendimento.operadores set ativo=true where usuario_id=$1',[id]);
 const sessao='22222222-2222-4222-8222-222222222222';
 const claims={sub:id,role:'authenticated',is_anonymous:false,exp:Math.floor(Date.now()/1000)+3600,session_id:sessao};
 const assumir=extras=>db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({...claims,...extras})]);
 await db.query('insert into auth.sessions values($1,$2,null)',[sessao,id]);
 await assumir({});
 const resultado=await criar();
 assert.ok(resultado.rows[0].id);
 assert.deepEqual((await db.query('select bairro,estado from central_atendimento.chamados')).rows,[{bairro:'Centro',estado:'novo'}]);
 await assert.rejects(db.query("select central_atendimento.criar_chamado('invalida','urgente','Centro')"));
 await assert.rejects(db.query("select central_atendimento.criar_chamado('eletricista','urgente',chr(10)||'Centro')"),/Bairro inválido/);
 for(const extras of [{role:'service_role'},{is_anonymous:true},{is_anonymous:null},{exp:0},{exp:null},{exp:'9999999999'},{session_id:null},{session_id:'invalida'},{session_id:'33333333-3333-4333-8333-333333333333'}]){
  await assumir(extras);
  await assert.rejects(criar(),/Acesso negado/);
 }
 await assumir({});
 await db.query("update auth.sessions set not_after='2000-01-01' where id=$1",[sessao]);
 await assert.rejects(criar(),/Acesso negado/);
 await db.query('update auth.sessions set not_after=null where id=$1',[sessao]);
 await db.query('insert into auth.users values($1)',['44444444-4444-4444-8444-444444444444']);
 await db.query('update auth.sessions set user_id=$1 where id=$2',['44444444-4444-4444-8444-444444444444',sessao]);
 await assert.rejects(criar(),/Acesso negado/);
 await db.query('update auth.sessions set user_id=$1 where id=$2',[id,sessao]);
 await db.query('delete from auth.sessions where id=$1',[sessao]);
 await assert.rejects(criar(),/Acesso negado/);
 await db.query('insert into auth.sessions values($1,$2,null)',[sessao,id]);
 await db.query('update central_atendimento.operadores set ativo=false where usuario_id=$1',[id]);
 await assert.rejects(criar(),/Acesso negado/);
 for(const role of ['anon','authenticated','service_role']){
 await db.exec('set role '+role);
 try{await assert.rejects(criar(),/permission denied/);}finally{await db.exec('reset role');}
 }
 assert.equal((await db.query('select count(*)::int as n from central_atendimento.chamados')).rows[0].n,1);
});

