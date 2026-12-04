import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const migracao=await readFile(new URL('../supabase/migrations/20261204152531_central_rpc_autenticada_homologacao.sql',import.meta.url),'utf8');
async function base(t){
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create table auth.users(id uuid primary key);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
 create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;`);
 for(const nome of ['chamados','historico','transicao','operadores'])await db.exec(await readFile(new URL('../supabase/homologacao/central-'+nome+'-candidato.sql',import.meta.url),'utf8'));
 return db;
}
test('upgrade central preserva dados e operadores e libera apenas wrappers autenticados',async t=>{
 const db=await base(t),uid='11111111-1111-4111-8111-111111111111',sid='22222222-2222-4222-8222-222222222222';
 await db.query('insert into auth.users values($1)',[uid]);
 await db.query('insert into auth.sessions values($1,$2,null)',[sid,uid]);
 await db.query('insert into central_atendimento.operadores(usuario_id) values($1)',[uid]);
 const chamado=(await db.query("insert into central_atendimento.chamados(categoria,urgencia,bairro) values('eletricista','urgente','Centro') returning id")).rows[0].id;
 await db.query("select central_atendimento.transitar($1,'novo','aguardando_profissional',$2)",[chamado,uid]);
 const antes={};for(const tabela of ['chamados','historico','operadores'])antes[tabela]=(await db.query('select * from central_atendimento.'+tabela)).rows;
 // Reaplicar o upgrade não duplica funções nem altera os dados históricos.
 await db.exec(migracao);const oid=(await db.query("select 'central_atendimento.consultar_fila(integer,integer)'::regprocedure::oid id")).rows[0].id;
 await db.exec(migracao);
 assert.equal((await db.query("select 'central_atendimento.consultar_fila(integer,integer)'::regprocedure::oid id")).rows[0].id,oid);
 for(const tabela of ['chamados','historico','operadores'])assert.deepEqual((await db.query('select * from central_atendimento.'+tabela)).rows,antes[tabela]);
 await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:uid,role:'authenticated',is_anonymous:false,session_id:sid,exp:Math.floor(Date.now()/1000)+3600})]);
 await db.exec('set role authenticated');await assert.rejects(db.exec('select * from public.central_consultar_fila()'),/Acesso negado/);await db.exec('reset role');
 await db.query('update central_atendimento.operadores set ativo=true where usuario_id=$1',[uid]);
 await db.exec('set role authenticated');assert.equal((await db.query('select * from public.central_consultar_fila()')).rows.length,1);
 await assert.rejects(db.exec('select * from central_atendimento.chamados'),/permission denied/);await db.exec('reset role');
 for(const role of ['anon','service_role']){
  await db.exec('set role '+role);await assert.rejects(db.exec('select * from public.central_consultar_fila()'),/permission denied/);await db.exec('reset role');
 }
 assert.ok((await db.query("select relrowsecurity from pg_class where relnamespace='central_atendimento'::regnamespace and relkind='r'")).rows.every(r=>r.relrowsecurity));
});
test('upgrade falha sem base completa ou RLS e não instala RPC parcialmente',async t=>{
 const db=await base(t);
 await db.exec('alter table central_atendimento.chamados disable row level security');
 await assert.rejects(db.exec(migracao),/RLS da base privada obrigatória/);await db.exec('rollback');
 assert.equal((await db.query("select to_regprocedure('public.central_consultar_fila(integer,integer)') f")).rows[0].f,null);
 await db.exec('alter table central_atendimento.chamados enable row level security');
 await db.exec('drop function central_atendimento.transitar(uuid,text,text,uuid)');
 await assert.rejects(db.exec(migracao),/Base privada da central ausente/);await db.exec('rollback');
 assert.equal((await db.query("select to_regprocedure('public.central_consultar_fila(integer,integer)') f")).rows[0].f,null);
});
