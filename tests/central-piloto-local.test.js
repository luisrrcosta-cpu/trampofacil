import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { chromium } from 'playwright-core';
import { criarPreviaLocal } from '../scripts/previa-local.mjs';

import { operador, sessaoOperador, outraConta, outraSessao, prepararBanco } from './fixtures/central-db.js';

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

test('triagem empresarial cabe em tela estreita e não dispara envio',async t=>{
  const s=criarPreviaLocal().listen(0,'127.0.0.1');
  await once(s,'listening');
  t.after(()=>{s.close();s.closeAllConnections();});
  const origem='http://127.0.0.1:'+s.address().port;
  const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const pagina=await browser.newPage({viewport:{width:320,height:720},isMobile:true,hasTouch:true});
  const rede=[],erros=[];
  await pagina.route('**/*',rota=>{
    const r=rota.request();
    if(new URL(r.url()).origin!==origem || !['GET','HEAD'].includes(r.method())){
      rede.push([r.method(),r.url()]);
      return rota.abort();
    }
    return rota.continue();
  });
  pagina.on('pageerror',erro=>erros.push(erro.message));
  await pagina.goto(origem+'/triagem-central.html');
  await pagina.getByRole('link',{name:'Atendimento para empresas e condomínios'}).click();
  await pagina.getByRole('heading',{name:'Atendimento empresarial'}).waitFor();
  assert.ok(await pagina.evaluate(()=>document.documentElement.scrollWidth<=320));
  await pagina.getByLabel('Tipo de imóvel ou negócio').selectOption('condominio');
  await pagina.getByLabel('Serviço',{exact:true}).selectOption('encanador');
  await pagina.getByLabel('Tipo de atendimento').selectOption('recorrente');
  await pagina.getByLabel('Frequência desejada').selectOption('mensal');
  await pagina.getByLabel('Urgência').selectOption('programado');
  await pagina.getByLabel('Bairro').fill('Vila 7');
  const conferir=pagina.getByRole('button',{name:'Conferir resumo'});
  assert.ok((await conferir.boundingBox()).height>=44);
  await conferir.click();
  const status=pagina.getByRole('status');
  assert.match(await status.textContent(),/Nada foi enviado.*Condomínio.*Hidráulica.*Mensal/);
  await pagina.getByLabel('Tipo de atendimento').selectOption('avulso');
  assert.equal(await pagina.getByLabel('Frequência desejada').isVisible(),false);
  assert.equal(await status.textContent(),'');
  await conferir.click();
  assert.match(await status.textContent(),/Serviço avulso/);
  assert.doesNotMatch(await status.textContent(),/Mensal/);
  assert.deepEqual(rede,[]);
  assert.deepEqual(erros,[]);
});
