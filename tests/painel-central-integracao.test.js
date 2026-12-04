import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const origem='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const api='https://asdszqtpydiowgerxwee.supabase.co';
const linha=bairro=>({id:'11111111-1111-4111-8111-111111111111',categoria:'eletricista',urgencia:'urgente',estado:'novo',bairro,criado_em:'2026-12-04T12:00:00Z'});

test('painel integrado usa sessão compartilhada, limpa acessos negados e descarta respostas de outra conta',{timeout:25000},async t=>{
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(async()=>{liberar?.();await browser.close();});
 const page=await browser.newPage({viewport:{width:375,height:812}});page.setDefaultTimeout(5000);
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 let modo='ok',chamadas=0,liberar,avisar,statusPendente=200;
 await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.origin===api){
   assert.equal(u.pathname,'/rest/v1/rpc/central_consultar_fila');
   chamadas++;const args=req.postDataJSON();assert.equal(args.p_limite,21);assert.ok([0,20].includes(args.p_offset));
   if(modo==='paginar')return route.fulfill({json:Array.from({length:args.p_offset===0?21:3},(_,i)=>({...linha('Fila '+(args.p_offset+i)),id:'00000000-0000-4000-8000-'+String(args.p_offset+i+1).padStart(12,'0')}))});
   assert.match(req.headers().authorization,/^Bearer (conta-a|conta-b)$/);
   if(modo==='aguardar'){
    const fim=new Promise(r=>{liberar=r;});avisar();await fim;
    return route.fulfill({status:statusPendente,json:statusPendente===401?{message:'expirada'}:[linha('Resposta da conta anterior')]});
   }
   if(modo==='expirar')return route.fulfill({status:401,json:{message:'expirada'}});
   if(modo==='negar')return route.fulfill({status:403,json:{message:'Acesso negado'}});
   if(modo==='invalida')return route.fulfill({json:[{...linha('Centro'),telefone:'não-expor'}]});
   return route.fulfill({json:[linha('<img src=x onerror=alert(1)>')]});
  }
  if(u.origin===origem||u.origin==='https://externo.invalid'){
   const nome=u.pathname==='/'?'index.html':u.pathname.slice(1);
   if(!/^[a-z0-9-]+\.(js|html)$/.test(nome))return route.fulfill({status:404,body:''});
   try{return await route.fulfill({contentType:nome.endsWith('.js')?'text/javascript':'text/html',body:await readFile(new URL('../'+nome,import.meta.url),'utf8')});}
   catch{return route.fulfill({status:404,body:''});}
  }
  throw new Error('Tráfego externo inesperado: '+u.origin);
 });
 await page.goto(origem);await page.waitForFunction(()=>typeof carregarFilaCentral==='function');
 await page.evaluate(()=>iniciarSessao({token:'conta-a',usuario:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'}));
 await page.locator('#abrir-central-atendimento').click();
 await page.waitForFunction(()=>document.querySelector('#chamados-central').children.length===1);
 assert.equal(await page.locator('#chamados-central td').nth(2).textContent(),'<img src=x onerror=alert(1)>');
 assert.equal(await page.locator('#chamados-central img').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 modo='negar';await page.locator('#atualizar-fila-central').click();
 await page.waitForFunction(()=>document.querySelector('#status-central').textContent.includes('acesso negado'));
 assert.equal(await page.locator('#chamados-central tr').count(),0);
 assert.equal(await page.locator('#indicadores-central').isVisible(),false);
 assert.equal(await page.locator('#central-atendimento').isVisible(),true);
 assert.equal(await page.locator('#entrar').isVisible(),false);
 modo='invalida';await page.locator('#atualizar-fila-central').click();
 await page.waitForFunction(()=>document.querySelector('#status-central').textContent.includes('acesso negado'));
 assert.equal(await page.locator('#chamados-central tr').count(),0);
 modo='aguardar';const iniciada=new Promise(r=>{avisar=r;});
 await page.locator('#atualizar-fila-central').click();await Promise.race([iniciada,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Consulta pendente não iniciada')),5000))]);
 await page.evaluate(()=>iniciarSessao({token:'conta-b',usuario:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'}));
 liberar();await page.waitForTimeout(100);
 assert.equal(await page.locator('#chamados-central tr').count(),0);
 modo='ok';await page.locator('#atualizar-fila-central').click();
 await page.waitForFunction(()=>document.querySelector('#chamados-central').children.length===1);
 modo='aguardar';statusPendente=401;
 const expiracaoAntiga=new Promise(r=>{avisar=r;});
 await page.locator('#atualizar-fila-central').click();
 await Promise.race([expiracaoAntiga,new Promise((_,reject)=>setTimeout(()=>reject(new Error('401 pendente não iniciado')),5000))]);
 await page.evaluate(()=>iniciarSessao({token:'conta-a',usuario:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'}));
 liberar();await page.waitForTimeout(100);
 assert.equal(await page.locator('#entrar').isVisible(),false);
 assert.equal(await page.evaluate(()=>sessaoServicos.usuario),'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
 modo='expirar';await page.locator('#atualizar-fila-central').click();
 await page.waitForFunction(()=>!document.querySelector('#entrar').hidden);
 assert.match(await page.locator('#status-login').textContent(),/sessão expirou/);
 assert.equal(await page.locator('#chamados-central tr').count(),0);
 assert.equal(await page.evaluate(()=>Boolean(sessaoServicos)),false);
 const aposExpiracao=chamadas;await page.waitForTimeout(100);assert.equal(chamadas,aposExpiracao,'nenhuma repetição automática');
 modo='ok';await page.evaluate(()=>{iniciarSessao({token:'conta-b',usuario:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'});proteger('central-atendimento');});
 await page.waitForFunction(()=>document.querySelector('#chamados-central').children.length===1);
 modo='paginar';await page.locator('#atualizar-fila-central').click();
 await page.waitForFunction(()=>document.querySelector('#chamados-central').children.length===20);
 assert.equal(await page.locator('#total-central').textContent(),'20');
 assert.equal(await page.locator('#pagina-fila-central').textContent(),'Página 1');
 assert.equal(await page.locator('#anterior-fila-central').isEnabled(),false);
 await page.locator('#proxima-fila-central').click();
 await page.waitForFunction(()=>document.querySelector('#chamados-central').children.length===3);
 assert.equal(await page.locator('#pagina-fila-central').textContent(),'Página 2');
 assert.equal(await page.locator('#chamados-central td').nth(2).textContent(),'Fila 20');
 assert.equal(await page.locator('#proxima-fila-central').isEnabled(),false);
 await page.locator('#anterior-fila-central').click();
 await page.waitForFunction(()=>document.querySelector('#chamados-central').children.length===20);
 modo='negar';await page.locator('#proxima-fila-central').click();
 await page.waitForFunction(()=>document.querySelector('#status-central').textContent.includes('acesso negado'));
 assert.equal(await page.locator('#paginacao-central').isVisible(),false);
 assert.equal(await page.locator('#chamados-central tr').count(),0);
 await page.evaluate(()=>iniciarSessao(undefined));
 assert.equal(await page.locator('#chamados-central tr').count(),0);
 const total=chamadas;await page.locator('#atualizar-fila-central').click();assert.equal(chamadas,total);
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
 assert.deepEqual(erros,[]);
 // Origem não permitida não oferece entrada nem consulta mesmo com sessão em memória.
 await page.goto('https://externo.invalid');await page.waitForFunction(()=>typeof carregarFilaCentral==='function');
 await page.evaluate(async()=>{iniciarSessao({token:'conta-a',usuario:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'});await carregarFilaCentral();});
 assert.equal(await page.locator('#abrir-central-atendimento').isVisible(),false);assert.equal(chamadas,total);
});


