import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('transição atômica rejeita estado divergente e reverte histórico inválido',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec('create role anon; create role authenticated;');
 for(const arquivo of ['central-chamados-candidato.sql','central-historico-candidato.sql','central-transicao-candidato.sql']) await db.exec(await readFile(new URL('../supabase/homologacao/'+arquivo,import.meta.url),'utf8'));
 const {rows:[c]}=await db.query("insert into central_atendimento.chamados(categoria,urgencia,bairro) values ('eletricista','urgente','Centro') returning id");
 const op='11111111-1111-4111-8111-111111111111';
 const transitar=(a,b)=>db.query('select central_atendimento.transitar($1,$2,$3,$4)',[c.id,a,b,op]);
 await assert.rejects(transitar('novo','concluido'));
 assert.equal((await db.query('select estado from central_atendimento.chamados')).rows[0].estado,'novo');
 await transitar('novo','aguardando_profissional');
 await assert.rejects(transitar('novo','cancelado'));
 assert.equal((await db.query('select estado from central_atendimento.chamados')).rows[0].estado,'aguardando_profissional');
 assert.equal((await db.query('select count(*)::int as n from central_atendimento.historico')).rows[0].n,1);
 for(const role of ['anon','authenticated']){
 await db.exec('set role '+role);
 try{await assert.rejects(transitar('aguardando_profissional','cancelado'),/permission denied/);}
 finally{await db.exec('reset role');}
 }
});
