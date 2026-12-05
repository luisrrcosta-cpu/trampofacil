import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { chromium } from 'playwright-core';
import { operador,sessaoOperador,outraConta,prepararBanco } from './fixtures/central-db.js';

const origem = 'https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const api = 'https://asdszqtpydiowgerxwee.supabase.co';

test('cadastro no painel reaproveita a chave após perder resposta de gravação confirmada no banco', {timeout:30000}, async t=>{
  const db = new PGlite();
  t.after(()=>db.close());
  await prepararBanco(db);
  await db.exec(await readFile(new URL('../supabase/homologacao/central-cadastro-idempotente-candidato.sql',import.meta.url),'utf8'));
  const browser = await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const envios=[], erros=[];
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
        assert.equal(url.pathname,'/rest/v1/rpc/central_registrar_chamado');
        assert.equal(req.headers().authorization,'Bearer teste-operador');
        assert.deepEqual(Object.keys(args).sort(),['p_bairro','p_categoria','p_operacao_id','p_urgencia']);
        envios.push(args);
        const {rows:[row]}=await naSessao(tx=>tx.query('select public.central_registrar_chamado($1,$2,$3,$4) as id',
          [args.p_operacao_id,args.p_categoria,args.p_urgencia,args.p_bairro]));
        if(++fase===1)return route.abort('failed');
        return route.fulfill({json:row.id});
      }
      assert.equal(url.origin,origem);
      if(url.pathname==='/config.js') return route.fulfill({contentType:'text/javascript',body:
        `window.TRAMPOFACIL_SUPABASE=Object.freeze({ambiente:'homologacao',url:'${api}',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true,centralCadastroIdempotente:${habilitado}});`});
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
  await abrir(outraConta,'teste-sem-permissao');
  await page.getByText('Consulta indisponível ou acesso negado.',{exact:true}).waitFor();
  assert.equal(await form.isVisible(),false);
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
  assert.deepEqual(envios,[envios[0],envios[0]]);
  assert.equal((await db.query('select count(*)::int as n from central_atendimento.chamados')).rows[0].n,1);
  await page.getByRole('button',{name:'Atualizar fila',exact:true}).click();
  await page.locator('#chamados-central').getByText('Centro',{exact:true}).waitFor();
  await page.evaluate(()=>iniciarSessao(undefined));
  assert.equal(await form.isVisible(),false);
  assert.equal(await page.locator('#status-cadastro-central').textContent(),'');
  habilitado=false;
  await abrir(operador,'teste-operador');
  await page.locator('#chamados-central').getByText('Centro',{exact:true}).waitFor();
  assert.equal(await form.isVisible(),false);
  assert.deepEqual(erros,[]);
});
