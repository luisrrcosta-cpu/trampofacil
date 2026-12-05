import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { chromium } from 'playwright-core';
import { criarPreviaLocal } from '../scripts/previa-local.mjs';

const operador = '00000000-0000-4000-8000-000000000101';
const sessaoOperador = '00000000-0000-4000-8000-000000000102';
const outraConta = '00000000-0000-4000-8000-000000000103';
const outraSessao = '00000000-0000-4000-8000-000000000104';

async function prepararBanco(db) {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key);
    create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
    create function auth.jwt() returns jsonb language sql stable as
      $$ select current_setting('request.jwt.claims',true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as
      $$ select (auth.jwt()->>'sub')::uuid $$;
  `);
  for (const nome of ['chamados','historico','transicao','operadores','transicao-autorizada','consulta','criar-chamado','rpc']) {
    await db.exec(await readFile(new URL('../supabase/homologacao/central-'+nome+'-candidato.sql',import.meta.url),'utf8'));
  }
  await db.exec(await readFile(new URL('../supabase/migrations/20261204152531_central_rpc_autenticada_homologacao.sql',import.meta.url),'utf8'));
  await db.query('insert into auth.users values ($1),($2)', [operador,outraConta]);
  await db.query('insert into auth.sessions values ($1,$2,null),($3,$4,null)', [sessaoOperador,operador,outraSessao,outraConta]);
  await db.query('insert into central_atendimento.operadores(usuario_id,ativo) values ($1,true)', [operador]);
}

test('triagem sem cadastro e chamado urgente percorrem o ensaio da central sem WhatsApp ou banco remoto', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await prepararBanco(db);
  const servidor = criarPreviaLocal().listen(0,'127.0.0.1');
  await once(servidor,'listening');
  t.after(() => { servidor.close(); servidor.closeAllConnections(); });
  const origem = 'http://127.0.0.1:' + servidor.address().port;
  const browser = await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const ctx = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const externas = [], erros = [], escritasHttp = [];
  await ctx.route('**/*', route => {
    const r = route.request();
    if (!['GET','HEAD'].includes(r.method())) escritasHttp.push(r.method());
    if (new URL(r.url()).origin !== origem) {
      externas.push(r.url());
      return route.abort();
    }
    return route.continue();
  });
  const pagina = await ctx.newPage();
  pagina.on('pageerror', e => erros.push(e.message));
  await pagina.goto(origem + '/triagem-central.html');
  await pagina.getByLabel('Serviço').selectOption('encanador');
  await pagina.getByLabel('Urgência').selectOption('urgente');
  await pagina.getByLabel('Bairro').fill('Centro');
  await pagina.getByRole('button',{name:'Conferir triagem'}).click();
  const resumo = pagina.locator('#resultado');
  assert.match(await resumo.innerText(),/encanador — urgente — Centro — São João da Boa Vista/);
  assert.match(await resumo.innerText(),/Não confirma contratação nem atendimento emergencial/);
  assert.equal(await pagina.locator('#link-whatsapp').isVisible(),false);
  assert.equal(await pagina.locator('#link-whatsapp').getAttribute('href'),null);
  assert.equal((await db.query('select count(*)::int as total from central_atendimento.chamados')).rows[0].total,0);
  assert.deepEqual(externas,[]);
  assert.deepEqual(escritasHttp,[]);
  assert.deepEqual(erros,[]);

  // A triagem não grava. O operador fictício registra manualmente o resumo
  // na RPC local para representar a próxima etapa, ainda não ligada ao painel.
  const como = (usuario, sessao, fn) => db.transaction(async tx => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({
      sub:usuario,session_id:sessao,role:'authenticated',is_anonymous:false,exp:Math.floor(Date.now()/1000)+600,
    })]);
    return fn(tx);
  });
  const comoOperador = fn => como(operador,sessaoOperador,fn);
  const criar = dados => comoOperador(tx => tx.query('select public.central_criar_chamado($1,$2,$3) as id',dados));
  const fila = () => comoOperador(tx => tx.query('select * from public.central_consultar_fila(20,0)'));
  const transitar = (id, de, para) => comoOperador(tx => tx.query('select public.central_transitar_chamado($1,$2,$3)',[id,de,para]));
  const programado = (await criar(['chaveiro','programado','Vila Conrado'])).rows[0].id;
  const parametros = await pagina.locator('#triagem').evaluate(el =>
    ['categoria','urgencia','bairro'].map(id => el.querySelector('#'+id).value));
  const urgente = (await criar(parametros)).rows[0].id;
  assert.deepEqual((await fila()).rows.map(r=>r.id),[urgente,programado]);
  await assert.rejects(como(outraConta,outraSessao,tx => tx.query('select * from public.central_consultar_fila(20,0)')),/Acesso negado/);
  const passos = ['novo','aguardando_profissional','profissional_localizado','em_atendimento','concluido'];
  for (let i=1;i<passos.length;i++) {
    await transitar(urgente,passos[i-1],passos[i]);
    if(i===1) assert.equal((await fila()).rows[0].estado,'aguardando_profissional');
  }
  assert.deepEqual((await fila()).rows.map(r=>r.id),[programado]);
  const {rows:[chamado]} = await db.query('select categoria,urgencia,bairro,estado from central_atendimento.chamados where id=$1',[urgente]);
  assert.deepEqual(chamado,{categoria:'encanador',urgencia:'urgente',bairro:'Centro',estado:'concluido'});
  const historico = (await db.query('select estado_anterior,estado_novo,operador_id from central_atendimento.historico where chamado_id=$1 order by criado_em',[urgente])).rows;
  assert.deepEqual(historico,passos.slice(1).map((para,i)=>({estado_anterior:passos[i],estado_novo:para,operador_id:operador})));
});
