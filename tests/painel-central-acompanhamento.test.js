import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { chromium } from 'playwright-core';
import { operador,sessaoOperador,outraConta,outraSessao,prepararBanco } from './fixtures/central-db.js';

const origem='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const api='https://asdszqtpydiowgerxwee.supabase.co';
const consulta='select * from public.central_consultar_acompanhamento($1,$2,$3)';
const transicao='select public.central_transitar_chamado($1,$2,$3)';
const protocolo='select * from public.central_consultar_protocolo($1)';
async function montar(t) {
  const db=new PGlite();
  t.after(()=>db.close());
  await prepararBanco(db);
  await db.exec(await readFile(new URL('../supabase/homologacao/central-acompanhamento-candidato.sql',import.meta.url),'utf8'));
  await db.exec(await readFile(new URL('../supabase/homologacao/central-protocolo-candidato.sql',import.meta.url),'utf8'));
  const como=(usuario,sessao,fn,extra={})=>db.transaction(async tx=>{
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({
      sub:usuario,session_id:sessao,role:'authenticated',is_anonymous:false,exp:Math.floor(Date.now()/1000)+600,...extra,
    })]);
    return fn(tx);
  });
  const executar=(sql,args=[],extra)=>como(operador,sessaoOperador,tx=>tx.query(sql,args),extra);
  return {db,como,executar};
}

test('consulta adicional mantém autorização, agrupa situações e não muda a fila padrão',async t=>{
  const {como,executar}=await montar(t);
  await assert.rejects(como(outraConta,outraSessao,tx=>tx.query(consulta,['abertos',20,0])),{code:'42501'});
  await assert.rejects(executar(consulta,['abertos',20,0],{exp:0}),{code:'42501'});
  await assert.rejects(executar(consulta,['tudo',20,0]),{code:'22023'});
  await assert.rejects(executar(consulta,['abertos',101,0]),{code:'22023'});
  assert.deepEqual((await executar(consulta,['encerrados',20,0])).rows,[]);
  const {rows:[{id}]}=await executar("select public.central_criar_chamado('chaveiro','programado','Centro') as id");
  await executar(transicao,[id,'novo','aguardando_profissional']);
  await executar(transicao,[id,'aguardando_profissional','profissional_localizado']);
  assert.equal((await executar(consulta,['abertos',20,0])).rows[0].estado,'profissional_localizado');
  assert.deepEqual((await executar('select * from public.central_consultar_fila(20,0)')).rows,[]);
  await executar(transicao,[id,'profissional_localizado','cancelado']);
  assert.deepEqual((await executar(consulta,['abertos',20,0])).rows,[]);
  assert.equal((await executar(consulta,['encerrados',20,0])).rows[0].estado,'cancelado');
});

test('protocolo exige operador vigente e consulta somente um identificador, inclusive encerrado',async t=>{
  const {como,executar}=await montar(t);
  const {rows:[{id}]}=await executar("select public.central_criar_chamado('encanador','urgente','Centro') as id");
  await assert.rejects(como(outraConta,outraSessao,tx=>tx.query(protocolo,[id])),{code:'42501'});
  await assert.rejects(executar(protocolo,[id],{exp:0}),{code:'42501'});
  await assert.rejects(executar(protocolo,[null]),{code:'22023'});
  assert.deepEqual((await executar(protocolo,['11111111-1111-4111-8111-111111111111'])).rows,[]);
  const aberto=(await executar(protocolo,[id])).rows;
  assert.equal(aberto.length,1);
  assert.equal(aberto[0].id,id);
  assert.equal(aberto[0].estado,'novo');
  assert.deepEqual(Object.keys(aberto[0]).sort(),['bairro','categoria','criado_em','estado','id','urgencia']);
  await executar(transicao,[id,'novo','cancelado']);
  assert.equal((await executar(protocolo,[id])).rows[0].estado,'cancelado');
});

test('painel acompanha até a conclusão, recupera estado desatualizado e não reenvia alteração incerta',{timeout:35000},async t=>{
  const {db,executar}=await montar(t);
  const {rows:[{id}]}=await executar("select public.central_criar_chamado('encanador','urgente','Centro') as id");
  const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  page.setDefaultTimeout(6500);
  const escritas=[],falhas=[],buscas=[];
  let habilitado=true, erroBusca=false, esperaBusca, avisarBusca;
  page.on('pageerror',e=>falhas.push(e.message));
  await page.route('**/*',async route=>{
    try{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===api){
        assert.equal(req.method(),'POST');
        const args=req.postDataJSON();
        if(req.headers().authorization!=='Bearer teste-operador')return route.fulfill({status:403,json:{}});
        if(url.pathname==='/rest/v1/rpc/central_consultar_fila'){
          return route.fulfill({json:(await executar('select * from public.central_consultar_fila($1,$2)',[args.p_limite,args.p_offset])).rows});
        }
        if(url.pathname==='/rest/v1/rpc/central_consultar_acompanhamento'){
          assert.equal(args.p_limite,21);
          return route.fulfill({json:(await executar(consulta,[args.p_grupo,args.p_limite,args.p_offset])).rows});
        }
        if(url.pathname==='/rest/v1/rpc/central_consultar_protocolo'){
          assert.deepEqual(Object.keys(args),['p_id']);
          buscas.push(args.p_id);
          if(erroBusca)return route.fulfill({status:503,json:{}});
          if(esperaBusca){avisarBusca();await esperaBusca;}
          return route.fulfill({json:(await executar(protocolo,[args.p_id])).rows});
        }
        assert.equal(url.pathname,'/rest/v1/rpc/central_transitar_chamado');
        assert.deepEqual(Object.keys(args).sort(),['p_anterior','p_id','p_novo']);
        escritas.push(args);
        try{await executar(transicao,[args.p_id,args.p_anterior,args.p_novo]);}
        catch(e){assert.match(e.message,/estado divergente/);return route.fulfill({status:409,json:{}});}
        if(args.p_novo==='concluido')return route.abort('failed');
        return route.fulfill({status:204,body:''});
      }
      assert.equal(url.origin,origem);
      if(url.pathname==='/config.js')return route.fulfill({contentType:'text/javascript',body:
        `window.TRAMPOFACIL_SUPABASE={ambiente:'homologacao',url:'${api}',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true,centralAcompanhamento:${habilitado}};`});
      const nome=url.pathname==='/'?'index.html':url.pathname.slice(1);
      if(!/^[a-z0-9-]+\.(js|html)$/.test(nome))return route.fulfill({status:404,body:''});
      try{return await route.fulfill({contentType:nome.endsWith('.js')?'text/javascript':'text/html',
        body:await readFile(new URL('../'+nome,import.meta.url),'utf8')});}
      catch{return route.fulfill({status:404,body:''});}
    }catch(e){falhas.push(e.message);return route.fulfill({status:500,body:''});}
  });
  async function abrir(usuario,token){
    await page.goto(origem);
    await page.evaluate(({usuario,token})=>iniciarSessao({usuario,token}),{usuario,token});
    await page.locator('#abrir-central-atendimento').click();
  }
  const painel=page.locator('#acompanhamento-central');
  const botao=nome=>painel.getByRole('button',{name:nome,exact:true});
  const acaoLista=nome=>painel.locator('#itens-acompanhamento-central').getByRole('button',{name:nome,exact:true});
  const situacao=nome=>painel.locator('#itens-acompanhamento-central').getByText('Situação: '+nome+' · Urgente',{exact:true}).waitFor();
  await abrir(outraConta,'sem-acesso');
  await page.getByText('Consulta indisponível ou acesso negado.',{exact:true}).waitFor();
  assert.equal(await painel.isVisible(),false);
  await abrir(operador,'teste-operador');
  const campoBusca=painel.getByLabel('Protocolo do chamado');
  const textoBusca=page.locator('#status-protocolo-central');
  const resultadoBusca=page.locator('#resultado-protocolo-central');
  async function buscar(valor,estado){
    await campoBusca.fill(valor);
    await botao('Buscar por protocolo').click();
    await textoBusca.getByText(estado,{exact:true}).waitFor();
  }
  await buscar('123','Informe o protocolo completo do chamado.');
  assert.deepEqual(buscas,[]);
  await buscar(id.toUpperCase(),'Chamado encontrado.');
  assert.match(await resultadoBusca.textContent(),/Situação: Novo/);
  assert.deepEqual(await resultadoBusca.getByRole('button').allTextContents(),['Iniciar busca de profissional','Cancelar chamado']);
  assert.deepEqual(buscas,[id]);
  await botao('Consultar acompanhamento').click();
  await situacao('Novo');
  await executar(transicao,[id,'novo','aguardando_profissional']);
  await acaoLista('Iniciar busca de profissional').click(); // O servidor já avançou.
  await situacao('Aguardando profissional');
  assert.match(await page.locator('#status-acompanhamento-central').textContent(),/Não foi possível confirmar/);
  assert.equal(escritas.length,1);

  await botao('Marcar profissional localizado').click();
  await situacao('Profissional localizado');
  await botao('Iniciar atendimento').click();
  await situacao('Em atendimento');
  await botao('Concluir chamado').click(); // Grava e perde a resposta.
  await painel.getByText('Nenhum chamado neste grupo.',{exact:false}).waitFor();
  assert.equal(escritas.length,4);
  await painel.getByLabel('Grupo de chamados').selectOption('encerrados');
  await situacao('Concluído');
  assert.equal(await botao('Cancelar chamado').count(),0);
  assert.equal(escritas.length,4);
  await buscar(id,'Chamado encontrado.');
  assert.match(await resultadoBusca.textContent(),/Situação: Concluído/);
  assert.equal(await resultadoBusca.getByRole('button').count(),0);
  await buscar('11111111-1111-4111-8111-111111111111','Nenhum chamado para esse protocolo.');
  assert.equal(await resultadoBusca.locator('article').count(),0);
  erroBusca=true;
  await buscar(id,'Não foi possível consultar este protocolo.');
  assert.equal(await resultadoBusca.locator('article').count(),0);
  erroBusca=false;
  let liberarBusca;
  esperaBusca=new Promise(resolve=>{liberarBusca=resolve;});
  t.after(()=>liberarBusca());
  const iniciouBusca=new Promise(resolve=>{avisarBusca=resolve;});
  await botao('Buscar por protocolo').click();
  await iniciouBusca;
  await page.evaluate(()=>iniciarSessao(undefined));
  const terminouBusca=page.waitForResponse(r=>r.url().endsWith('/central_consultar_protocolo'));
  liberarBusca();
  await terminouBusca;
  assert.equal(await campoBusca.inputValue(),'');
  assert.equal(await resultadoBusca.locator('article').count(),0);
  const {rows}=await db.query('select estado_novo from central_atendimento.historico where chamado_id=$1 order by criado_em',[id]);
  assert.deepEqual(rows.map(x=>x.estado_novo),['aguardando_profissional','profissional_localizado','em_atendimento','concluido']);
  await page.evaluate(()=>iniciarSessao(undefined));
  assert.equal(await painel.isVisible(),false);
  assert.equal(await page.locator('#itens-acompanhamento-central article').count(),0);
  habilitado=false;
  await abrir(operador,'teste-operador');
  await page.locator('#status-central').getByText(/Nenhum chamado/).waitFor();
  assert.equal(await painel.isVisible(),false);
  assert.deepEqual(falhas,[]);
});
