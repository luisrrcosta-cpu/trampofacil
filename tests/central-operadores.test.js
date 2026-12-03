import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('operadores exigem identidade existente e não recebem acesso por padrão',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec('create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key);');
 for(const arquivo of ['central-chamados-candidato.sql','central-operadores-candidato.sql']) await db.exec(await readFile(new URL('../supabase/homologacao/'+arquivo,import.meta.url),'utf8'));
 const id='11111111-1111-4111-8111-111111111111';
 await assert.rejects(db.query('insert into central_atendimento.operadores(usuario_id) values ($1)',[id]));
 await db.query('insert into auth.users(id) values ($1)',[id]);
 await db.query('insert into central_atendimento.operadores(usuario_id) values ($1)',[id]);
 assert.equal((await db.query('select ativo from central_atendimento.operadores')).rows[0].ativo,false);
 for(const role of ['anon','authenticated']){
 await db.exec('set role '+role);
 try{
 await assert.rejects(db.query('select * from central_atendimento.operadores'),/permission denied/);
 await assert.rejects(db.query('update central_atendimento.operadores set ativo=true'),/permission denied/);
 }finally{await db.exec('reset role');}
 }
});
