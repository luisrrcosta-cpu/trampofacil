import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('histórico privado preserva integridade referencial e bloqueia transições inválidas',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec('create role anon; create role authenticated;');
 for(const arquivo of ['central-chamados-candidato.sql','central-historico-candidato.sql']) await db.exec(await readFile(new URL('../supabase/homologacao/'+arquivo,import.meta.url),'utf8'));
 const {rows:[chamado]}=await db.query("insert into central_atendimento.chamados(categoria,urgencia,bairro) values ('eletricista','urgente','Centro') returning id");
 const operador='11111111-1111-4111-8111-111111111111';
 const sql='insert into central_atendimento.historico(chamado_id,estado_anterior,estado_novo,operador_id) values ($1,$2,$3,$4)';
 await db.query(sql,[chamado.id,'novo','aguardando_profissional',operador]);
 await assert.rejects(db.query(sql,[chamado.id,'novo','concluido',operador]));
 await assert.rejects(db.query('delete from central_atendimento.chamados where id=$1',[chamado.id]));
 for(const role of ['anon','authenticated']){
 await db.exec('set role '+role);
 try{await assert.rejects(db.query('select * from central_atendimento.historico'),/permission denied/);}
 finally{await db.exec('reset role');}
 }
 assert.equal((await db.query('select count(*)::int as n from central_atendimento.historico')).rows[0].n,1);
});
