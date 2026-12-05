import assert from 'node:assert/strict';
import { mkdtemp,readFile,rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { chromium } from 'playwright-core';
import { operador,sessaoOperador,outraConta,prepararBanco } from './fixtures/central-db.js';

const origem = 'https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const api = 'https://asdszqtpydiowgerxwee.supabase.co';

test('piloto da central: registra uma vez, acompanha e encontra o mesmo chamado encerrado', {timeout:40000}, async t=>{
  const db = new PGlite();
  t.after(()=>db.close());
  await prepararBanco(db);
  for (const candidato of ['cadastro-idempotente','acompanhamento','protocolo']) {
    await db.exec(await readFile(new URL('../supabase/homologacao/central-'+candidato+'-candidato.sql',import.meta.url),'utf8'));
  }
  const browser = await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const envios=[], transicoes=[], consultas=[], erros=[];
  let fase=0, habilitado=true;
  page.on('pageerror',err=>erros.push(err.message));
  const naSessao = fn => db.transaction(async tx => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({
      sub:operador,session_id:sessaoOperador,role:'authenticated',is_anonymous:false,exp:Math.floor(Date.now()/1000)+600,
    })]);
    return fn(tx);
  });
  await page.route('**/*', async route=>{
    try{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===api){
        const args=req.postDataJSON();
        assert.equal(req.method(),'POST');
        if(url.pathname.endsWith('/central_consultar_fila')){
          if(req.headers().authorization!=='Bearer teste-operador')return route.fulfill({status:403,json:{}});
          const {rows}=await naSessao(tx=>tx.query('select * from public.central_consultar_fila($1,$2)',[args.p_limite,args.p_offset]));
          return route.fulfill({json:rows});
        }
        assert.equal(req.headers().authorization,'Bearer teste-operador');
        if (url.pathname.endsWith('/central_consultar_acompanhamento')) {
          const {rows}=await naSessao(tx=>tx.query('select * from public.central_consultar_acompanhamento($1,$2,$3)',
            [args.p_grupo,args.p_limite,args.p_offset]));
          return route.fulfill({json:rows});
        }
        if (url.pathname.endsWith('/central_consultar_protocolo')) {
          assert.deepEqual(Object.keys(args),['p_id']);
          consultas.push(args.p_id);
          const {rows}=await naSessao(tx=>tx.query('select * from public.central_consultar_protocolo($1)',[args.p_id]));
          return route.fulfill({json:rows});
        }
        if (url.pathname.endsWith('/central_transitar_chamado')) {
          assert.deepEqual(Object.keys(args).sort(),['p_anterior','p_id','p_novo']);
          transicoes.push(args);
          await naSessao(tx=>tx.query('select public.central_transitar_chamado($1,$2,$3)',
            [args.p_id,args.p_anterior,args.p_novo]));
          return route.fulfill({status:204,body:''});
        }
        assert.equal(url.pathname,'/rest/v1/rpc/central_registrar_chamado');
        assert.deepEqual(Object.keys(args).sort(),['p_bairro','p_categoria','p_operacao_id','p_urgencia']);
        envios.push(args);
        const {rows:[row]}=await naSessao(tx=>tx.query('select public.central_registrar_chamado($1,$2,$3,$4) as id',
          [args.p_operacao_id,args.p_categoria,args.p_urgencia,args.p_bairro]));
        if(++fase===1)return route.abort('failed');
        return route.fulfill({json:row.id});
      }
      assert.equal(url.origin,origem);
      if(habilitado && url.pathname==='/config.js') return route.fulfill({contentType:'text/javascript',body:
        `window.TRAMPOFACIL_SUPABASE=Object.freeze({ambiente:'homologacao',url:'${api}',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true,centralCadastroIdempotente:true,centralAcompanhamento:true});`});
      const nome=url.pathname==='/'?'index.html':url.pathname.slice(1);
      if(!/^[a-z0-9-]+\.(js|html)$/.test(nome))return route.fulfill({status:404,body:''});
      try{
        return await route.fulfill({contentType:nome.endsWith('.js')?'text/javascript':'text/html',body:await readFile(new URL('../'+nome,import.meta.url),'utf8')});
      }catch{return route.fulfill({status:404,body:''});}
    }catch(err){erros.push(err.message);return route.fulfill({status:500,body:''});}
  });
  async function abrir(usuario,token){
    await page.goto(origem);
    await page.evaluate(({usuario,token})=>iniciarSessao({usuario,token}),{usuario,token});
    await page.locator('#abrir-central-atendimento').click();
  }
  const form=page.locator('#form-cadastro-central');
  const acompanhamento=page.locator('#acompanhamento-central');
  const botao=nome=>acompanhamento.getByRole('button',{name:nome,exact:true});
  const confirmar=nome=>page.locator('#itens-acompanhamento-central').getByText('Situação: '+nome+' · Urgente',{exact:true}).waitFor();
  await abrir(outraConta,'teste-sem-permissao');
  await page.getByText('Consulta indisponível ou acesso negado.',{exact:true}).waitFor();
  assert.equal(await form.isVisible(),false);
  assert.equal(await acompanhamento.isVisible(),false);
  await abrir(operador,'teste-operador');
  await form.waitFor();
  await form.getByLabel('Serviço do chamado').selectOption('encanador');
  await form.getByLabel('Urgência do chamado').selectOption('urgente');
  await form.getByLabel('Bairro do chamado').fill('Centro');
  await form.evaluate(el=>{el.requestSubmit();el.requestSubmit();});
  await page.getByText('Não foi possível confirmar.',{exact:false}).waitFor();
  assert.equal(envios.length,1);
  assert.equal(await form.getByLabel('Bairro do chamado').isEnabled(),false);
  assert.equal((await db.query('select count(*)::int as n from central_atendimento.chamados')).rows[0].n,1);
  await form.getByRole('button',{name:'Conferir ou reenviar o mesmo chamado'}).click();
  await page.getByText('Chamado registrado. Protocolo:',{exact:false}).waitFor();
  const protocolo=(await page.locator('#status-cadastro-central').textContent()).match(/Protocolo: ([0-9a-f-]{36})\./)?.[1];
  assert.ok(protocolo);
  assert.equal((await db.query('select id from central_atendimento.chamados')).rows[0].id,protocolo);
  assert.deepEqual(envios,[envios[0],envios[0]]);
  assert.equal((await db.query('select count(*)::int as n from central_atendimento.chamados')).rows[0].n,1);
  await page.getByRole('button',{name:'Atualizar fila',exact:true}).click();
  await page.locator('#chamados-central').getByText('Centro',{exact:true}).waitFor();
  await botao('Consultar acompanhamento').click();
  await confirmar('Novo');
  for (const [acao,estado] of [
    ['Iniciar busca de profissional','Aguardando profissional'],
    ['Marcar profissional localizado','Profissional localizado'],
    ['Iniciar atendimento','Em atendimento'],
  ]) {
    await botao(acao).click();
    await confirmar(estado);
  }
  await botao('Concluir chamado').click();
  await acompanhamento.getByText('Nenhum chamado neste grupo.',{exact:false}).waitFor();
  await acompanhamento.getByLabel('Protocolo do chamado').fill(protocolo);
  await botao('Buscar por protocolo').click();
  await page.locator('#resultado-protocolo-central').getByText('Situação: Concluído · Urgente',{exact:true}).waitFor();
  assert.deepEqual(consultas,[protocolo]);
  assert.deepEqual(transicoes.map(x=>[x.p_id,x.p_anterior,x.p_novo]),[
    [protocolo,'novo','aguardando_profissional'],
    [protocolo,'aguardando_profissional','profissional_localizado'],
    [protocolo,'profissional_localizado','em_atendimento'],
    [protocolo,'em_atendimento','concluido'],
  ]);
  const historico=(await db.query('select estado_novo,operador_id from central_atendimento.historico where chamado_id=$1 order by criado_em',[protocolo])).rows;
  assert.deepEqual(historico,transicoes.map(x=>({estado_novo:x.p_novo,operador_id:operador})));
  assert.deepEqual((await db.query('select id,estado from central_atendimento.chamados')).rows,[{id:protocolo,estado:'concluido'}]);
  await page.evaluate(()=>iniciarSessao(undefined));
  assert.equal(await form.isVisible(),false);
  assert.equal(await page.locator('#status-cadastro-central').textContent(),'');
  habilitado=false;
  await abrir(operador,'teste-operador');
  await page.locator('#status-central').getByText('Nenhum chamado nesta página.',{exact:true}).waitFor();
  assert.equal(await form.isVisible(),false);
  assert.equal(await acompanhamento.isVisible(),false);
  assert.deepEqual(erros,[]);
});


test('pacote da prévia inclui o painel, mas não liga as duas funções experimentais',async t=>{
  const pasta=await mkdtemp(join(tmpdir(),'tf-pacote-central-'));
  t.after(()=>rm(pasta,{recursive:true,force:true}));
  const script=fileURLToPath(new URL('../scripts/preparar-interface.mjs',import.meta.url));
  const {stdout}=await promisify(execFile)(process.execPath,[script,pasta]);
  const {files}=JSON.parse(stdout);
  for(const nome of ['painel-central-cadastro.js','painel-central-acompanhamento.js']) {
    assert.ok(files.includes(nome),nome);
    assert.ok((await readFile(join(pasta,nome),'utf8')).length>0);
  }
  assert.equal(files.some(nome=>nome.endsWith('.sql')),false);
  const config=await readFile(join(pasta,'config.js'),'utf8');
  assert.doesNotMatch(config,/centralCadastroIdempotente|centralAcompanhamento/);
});
