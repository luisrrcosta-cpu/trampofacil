import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { operador, sessaoOperador, outraConta, outraSessao, prepararBanco } from './fixtures/central-db.js';

const chave = '00000000-0000-4000-8000-000000000110';
const dados = [chave,'encanador','urgente','Centro'];
const sql = 'select public.central_registrar_chamado($1,$2,$3,$4) as id';
async function montar(t) {
  const db = new PGlite();
  t.after(() => db.close());
  await prepararBanco(db);
  await db.exec(await readFile(new URL('../supabase/homologacao/central-cadastro-idempotente-candidato.sql',import.meta.url),'utf8'));
  const como = (usuario,sessao,params,extra={}) => db.transaction(async tx => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({
      sub:usuario,session_id:sessao,is_anonymous:false,role:'authenticated',exp:Math.floor(Date.now()/1000)+600,...extra,
    })]);
    return (await tx.query(sql,params)).rows[0].id;
  });
  return {db,como,cadastrar:(params=dados,extra)=>como(operador,sessaoOperador,params,extra)};
}
const total = async db => (await db.query('select count(*)::int as n from central_atendimento.chamados')).rows[0].n;
test('mesma operação retorna o mesmo chamado mesmo após mudar de fase; dados diferentes não sobrescrevem',async t=>{
  const {db,cadastrar} = await montar(t);
  const id = await cadastrar();
  await db.query("update central_atendimento.chamados set estado='concluido' where id=$1",[id]);
  assert.equal(await cadastrar([chave,'encanador','urgente',' Centro ']),id);
  await assert.rejects(cadastrar([chave,'chaveiro','urgente','Centro']),{code:'23505'});
  assert.equal(await total(db),1);
  assert.equal((await db.query('select octet_length(impressao) as n from central_atendimento.cadastros_idempotentes')).rows[0].n,32);
});
test('reenvio continua exigindo operador ativo e sessão vigente; mesma chave de outro operador não revela o chamado',async t=>{
  const {db,como,cadastrar} = await montar(t);
  const id = await cadastrar();
  await assert.rejects(como(outraConta,outraSessao,dados),{code:'42501'});
  await assert.rejects(cadastrar(dados,{exp:0}),{code:'42501'});
  await db.query('update central_atendimento.operadores set ativo=false where usuario_id=$1',[operador]);
  await assert.rejects(cadastrar(),{code:'42501'});
  await db.query('insert into central_atendimento.operadores(usuario_id,ativo) values($1,true)',[outraConta]);
  const outroId = await como(outraConta,outraSessao,dados);
  assert.notEqual(outroId,id);
  assert.equal(await total(db),2);
});
test('dados inválidos não consomem chave e falha no vínculo não deixa chamado órfão',async t=>{
  const {db,cadastrar} = await montar(t);
  await assert.rejects(cadastrar([chave,'encanador','urgente','']),{code:'22023'});
  await assert.rejects(cadastrar([null,'encanador','urgente','Centro']),{code:'22023'});
  assert.equal(await total(db),0);
  await db.exec('alter table central_atendimento.cadastros_idempotentes add check (false)');
  await assert.rejects(cadastrar(),{code:'23514'});
  assert.equal(await total(db),0);
  await db.exec('alter table central_atendimento.cadastros_idempotentes drop constraint cadastros_idempotentes_check');
  assert.match(await cadastrar(),/^[0-9a-f-]{36}$/);
  assert.equal(await total(db),1);
});
