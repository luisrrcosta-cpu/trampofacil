import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('central privada bloqueia acesso de clientes e valida chamados',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec('create role anon; create role authenticated;');
 await db.exec(await readFile(new URL('../supabase/homologacao/central-chamados-candidato.sql',import.meta.url),'utf8'));
 await db.exec("insert into central_atendimento.chamados(categoria,urgencia,bairro) values ('eletricista','urgente','Centro')");
 assert.equal((await db.query('select estado from central_atendimento.chamados')).rows[0].estado,'novo');
 await assert.rejects(db.exec("insert into central_atendimento.chamados(categoria,urgencia,bairro) values ('invalida','urgente','Centro')"));
 for(const role of ['anon','authenticated']){
 await db.exec('set role '+role);
 try {
 await assert.rejects(db.query('select * from central_atendimento.chamados'),/permission denied/);
 await assert.rejects(db.exec("insert into central_atendimento.chamados(categoria,urgencia,bairro) values ('eletricista','urgente','Centro')"),/permission denied/);
 }finally{await db.exec('reset role');}
 }
 assert.equal((await db.query("select relrowsecurity from pg_class where oid='central_atendimento.chamados'::regclass")).rows[0].relrowsecurity,true);
});
