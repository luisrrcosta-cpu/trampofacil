import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
import {PGlite} from '@electric-sql/pglite';

const sql = await readFile(new URL('../supabase/homologacao/cadastro-assistido-candidato.sql', import.meta.url), 'utf8');
const ator = '00000000-0000-4000-8000-000000000101';
const outro = '00000000-0000-4000-8000-000000000102';
const sessao = '00000000-0000-4000-8000-000000000201';
const outraSessao = '00000000-0000-4000-8000-000000000202';
const exp = () => Math.floor(Date.now() / 1000) + 300;
const pedido = (email = 'Pessoa@Example.test', papel = 'cliente') =>
  [randomUUID(), papel, email, 'whatsapp', randomUUID()];
const comando = 'select public.assistido_registrar_pre_cadastro($1,$2,$3,$4,$5) as id';

async function banco(t) {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key,email text);
    create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
    create function auth.jwt() returns jsonb language sql stable as
      $$ select current_setting('request.jwt.claims',true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as
      $$ select (auth.jwt()->>'sub')::uuid $$;
    insert into auth.users values ('${ator}','operador@example.test'),('${outro}','ja-existe@example.test');
    insert into auth.sessions values ('${sessao}','${ator}',null),('${outraSessao}','${outro}',null);
  `);
  await db.exec(sql);
  await db.query('insert into cadastro_assistido.operadores values ($1,true)', [ator]);
  return db;
}

function sessaoApp(db, fn, claims = {}, papel = 'authenticated') {
  return db.transaction(async tx => {
    await tx.exec('set local role '+papel);
    await tx.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({
      role: 'authenticated', is_anonymous: false, exp: exp(), session_id: sessao, sub: ator, ...claims,
    })]);
    return fn(tx);
  });
}

test('pré-cadastro nas duas funções mantém dados mínimos e não cria conta', async t => {
  const db = await banco(t);
  for (const args of [pedido(' Pessoa@Example.test '), pedido('Verificar@Example.test','profissional')]) {
    const {rows:[{id}]} = await sessaoApp(db, tx => tx.query(comando,args));
    assert.ok(id);
  }
  const {rows} = await db.query('select papel,email,canal_autorizacao,referencia_autorizacao from cadastro_assistido.pre_cadastros order by email');
  assert.deepEqual(rows.map(r=>r.email), ['pessoa@example.test','verificar@example.test']);
  assert.deepEqual(rows.map(r=>r.papel), ['cliente','profissional']);
  assert.ok(rows.every(r=>r.canal_autorizacao==='whatsapp' && r.referencia_autorizacao));
  assert.equal((await db.query('select count(*)::int as n from auth.users')).rows[0].n,2);
  const h = await db.query('select * from cadastro_assistido.historico');
  assert.equal(h.rows.length,2);
  assert.deepEqual(Object.keys(h.rows[0]).sort(),['acao','ator_id','ocorrido_em','pre_cadastro_id']);
  assert.ok(h.rows.every(r=>r.ator_id===ator && r.acao==='pre_cadastro_registrado'));
});

test('repetição da mesma operação recupera um id sem duplicar histórico', async t => {
  const db = await banco(t), args = pedido();
  const enviar = (a) => sessaoApp(db, tx => tx.query(comando,a)).then(r=>r.rows[0].id);
  const id = await enviar(args);
  assert.equal(await enviar([args[0],args[1],' pessoa@example.test ',...args.slice(3)]),id);
  await assert.rejects(enviar([args[0],'profissional',...args.slice(2)]), {code:'23505'});
  assert.equal((await db.query('select count(*)::int as n from cadastro_assistido.historico')).rows[0].n,1);
});

test('dois operadores não reservam o mesmo e-mail, e conta existente não é duplicada', async t => {
  const db = await banco(t);
  await db.query('insert into cadastro_assistido.operadores values ($1,true)',[outro]);
  await sessaoApp(db, tx=>tx.query(comando,pedido()));
  for (const email of [' pessoa@EXAMPLE.test ', 'JA-EXISTE@example.test']) {
    await assert.rejects(sessaoApp(db, tx=>tx.query(comando,pedido(email,'profissional')), {sub:outro,session_id:outraSessao}),
      {code:'23505',message:'Não foi possível iniciar outro cadastro para este contato'});
  }
});

test('sem autorização registrada ou com canal inválido não grava', async t => {
  const db = await banco(t);
  const args = pedido();
  for(const caso of [[...args.slice(0,4),null],[...args.slice(0,3),'terceiro',args[4]]]) {
    await assert.rejects(sessaoApp(db, tx=>tx.query(comando,caso)), {code:'22023'});
  }
  assert.equal((await db.query('select count(*)::int as n from cadastro_assistido.pre_cadastros')).rows[0].n,0);
});

test('conta comum, sessão anônima ou encerrada e operador desativado não escrevem', async t => {
  const db = await banco(t), args = pedido();
  for(const claims of [{sub:outro,session_id:outraSessao},{is_anonymous:true},{exp:1},{session_id:outraSessao}]) {
    await assert.rejects(sessaoApp(db,tx=>tx.query(comando,args),claims),{code:'42501'});
  }
  await assert.rejects(sessaoApp(db,tx=>tx.query(comando,args),{},'anon'),{code:'42501'});
  await sessaoApp(db,tx=>tx.query(comando,args));
  await db.query('update cadastro_assistido.operadores set ativo=false where usuario_id=$1',[ator]);
  await assert.rejects(sessaoApp(db,tx=>tx.query(comando,args)),{code:'42501'});
});

test('operador não lê nem muda diretamente dados ou histórico', async t => {
  const db = await banco(t);
  for(const comandoDireto of ['select * from cadastro_assistido.pre_cadastros','select * from cadastro_assistido.historico',
    'update cadastro_assistido.operadores set ativo=true']) {
    await assert.rejects(sessaoApp(db,tx=>tx.query(comandoDireto)),{code:'42501'});
  }
});
