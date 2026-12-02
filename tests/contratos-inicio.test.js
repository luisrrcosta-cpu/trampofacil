import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

test('início exige aceites da última versão e preserva pedidos criados antes da ativação',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
 await db.exec(`create role anon;create role authenticated;create role service_role;
  create schema private;
  create table public.solicitacoes(
   id uuid primary key,cliente_usuario_id uuid not null,profissional_usuario_id uuid not null,
   status text not null,valor_centavos integer not null,criado_em timestamptz not null,atualizado_em timestamptz not null
  );
  create table private.versoes_rascunho_contrato(
   id uuid primary key,solicitacao_id uuid not null, revisao integer not null,hash_sha256 text not null,
   orcamento_em timestamptz not null,snapshot jsonb not null
  );
  create table private.aceites_rascunho_contrato(
   versao_id uuid not null,usuario_id uuid not null,papel text not null,hash_exibido text not null,
   declaracao_confirmada boolean not null
  );
 `);
 await db.exec(await readFile(new URL('../supabase/homologacao/inicio_servico_contrato.sql',import.meta.url),'utf8'));
 const corte=(await db.query('select exigir_desde from private.regra_inicio_contrato')).rows[0].exigir_desde;
 const criarPedido=async(n,data)=>db.query(
  "insert into solicitacoes values($1,$2,$3,'aceita',12500,$4,$5)",
  [id(n),id(100+n),id(200+n),data,'2026-12-01T12:00:00Z']);
 const snapshot=(n)=>({solicitacao_id:id(n),cliente_usuario_id:id(100+n),profissional_usuario_id:id(200+n),total_centavos:12500});
 const versao=async(n,revisao)=>db.query(
  'insert into private.versoes_rascunho_contrato values($1,$2,$3,$4,$5,$6::jsonb)',
  [id(n*10+revisao),id(n),revisao,String(revisao).repeat(64).slice(0,64),'2026-12-01T12:00:00Z',JSON.stringify(snapshot(n))]);
 const aceite=async(n,revisao,papel,usuario=id(papel==='cliente'?100+n:200+n),hash=String(revisao).repeat(64).slice(0,64))=>db.query(
  'insert into private.aceites_rascunho_contrato values($1,$2,$3,$4,true)',
  [id(n*10+revisao),usuario,papel,hash]);

 await criarPedido(1,new Date(corte.getTime()-1000));
 await db.query("update solicitacoes set status='em_andamento' where id=$1",[id(1)]);
 assert.equal((await db.query('select status from solicitacoes where id=$1',[id(1)])).rows[0].status,'em_andamento',
  'pedido histórico é preservado sem exigir aceites retroativos');

 const posterior=new Date(corte.getTime()+1000);
 await criarPedido(2,posterior);
 await assert.rejects(db.query("update solicitacoes set status='em_andamento' where id=$1",[id(2)]),/Versão contratual atual ausente/);
 await versao(2,1);
 await assert.rejects(db.query("update solicitacoes set status='em_andamento' where id=$1",[id(2)]),/duas partes precisam aceitar/);
 await aceite(2,1,'cliente');
 await assert.rejects(db.query("update solicitacoes set status='em_andamento' where id=$1",[id(2)]),/duas partes precisam aceitar/);
 await aceite(2,1,'profissional');
 await db.query("update solicitacoes set status='em_andamento' where id=$1",[id(2)]);
 assert.equal((await db.query('select status from solicitacoes where id=$1',[id(2)])).rows[0].status,'em_andamento');

 await criarPedido(3,posterior);
 await versao(3,1);await aceite(3,1,'cliente');await aceite(3,1,'profissional');
 await versao(3,2);
 await assert.rejects(db.query("update solicitacoes set status='em_andamento' where id=$1",[id(3)]),/duas partes precisam aceitar/,
  'aceites da versão antiga não autorizam iniciar pela versão mais recente');

 await criarPedido(4,posterior);await versao(4,1);await aceite(4,1,'cliente');
 await aceite(4,1,'profissional',id(999));
 await assert.rejects(db.query("update solicitacoes set status='em_andamento' where id=$1",[id(4)]),/duas partes precisam aceitar/,
  'aceite atribuído a terceiro não representa o profissional contratado');

 await assert.rejects(db.exec('update private.regra_inicio_contrato set exigir_desde=clock_timestamp()'),/imutável/);
 await assert.rejects(db.exec('delete from private.regra_inicio_contrato'),/imutável/);
 for(const papel of ['anon','authenticated','service_role']){
  await db.exec('set role '+papel);
  await assert.rejects(db.exec('select * from private.regra_inicio_contrato'),/permission denied/);
  await assert.rejects(db.exec('update private.regra_inicio_contrato set exigir_desde=clock_timestamp()'),/permission denied/);
  await db.exec('reset role');
 }
});
