import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from 'playwright-core';

test('navegação móvel: login, espaço visível, rascunhos e conversas limitadas ao pedido e usuário',async t=>{
 const server=createServer(async(req,res)=>{
  const f=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^[-a-z0-9]+\.(?:js|html|css)$/.test(f)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':'text/html; charset=utf-8');
  if(f==='config.js'){res.end("window.TRAMPOFACIL_SUPABASE={ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true}");return;}
  try{res.end(await readFile(new URL('../'+f,import.meta.url)));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:320,height:700}});page.setDefaultTimeout(7000);
 const erros=[],dialogos=[],escritas=[];let aceitar=false,perfis=0,pedidosGet=0;
 page.on('pageerror',e=>erros.push(e.message));page.on('dialog',async d=>{dialogos.push(d.message());if(aceitar)await d.accept();else await d.dismiss();});
 const uid='00000000-0000-4000-8000-000000000001',outro='00000000-0000-4000-8000-000000000002',pid='00000000-0000-4000-8000-000000000010';
 const pedido={id:'00000000-0000-4000-8000-000000000003',cliente_usuario_id:outro,profissional_usuario_id:uid,titulo:'Serviço de teste',descricao:'Descrição fictícia para teste.',status:'proposta',valor_centavos:12000,atualizado_em:'2026-12-04T12:00:00Z'};
 const profissional={id:pid,usuario_id:uid,nome:'Titular teste',telefone:'19999999999',cidade:'São João',servico:'Pintor',descricao:'Apresentação fictícia',tipo_prestador:'pessoa_fisica',tipo_atividade:'regular',especialidades:[],publicado:false,pausado:false,emite_nota_fiscal:false,foto_path:null,foto_objeto_id:null,galeria:[]};
 await page.route('https://asdszqtpydiowgerxwee.supabase.co/**',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(req.method()!=='GET'){escritas.push(u.pathname);return route.fulfill({status:500,json:{}});}
  if(u.pathname==='/rest/v1/clientes'){perfis++;return route.fulfill({json:[{usuario_id:uid,nome:'Titular teste',email:'teste@example.invalid',telefone:'19999999999',cidade:'São João'}]});}
  if(u.pathname==='/rest/v1/profissionais'){perfis++;return route.fulfill({json:[profissional]});}
  if(u.pathname==='/rest/v1/solicitacoes'){pedidosGet++;assert.ok(req.headers().authorization);return route.fulfill({json:[pedido]});}
  return route.fulfill({json:[]});
 });
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>typeof navegarPrincipal==='function');
 const nav=page.getByRole('navigation',{name:'Navegação principal'}),tab=n=>nav.getByRole('button',{name:n,exact:true});
 assert.equal(await nav.isVisible(),true);assert.equal(await tab('Início').getAttribute('aria-current'),'true');
 for(const width of [320,390,768]){await page.setViewportSize({width,height:700});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
 await page.setViewportSize({width:320,height:700});
 assert.ok((await nav.locator('button').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().height))).every(h=>h>=44));
 await page.evaluate(()=>{for(const s of document.querySelectorAll('#navegacao-principal span'))s.style.fontSize='28px';});
 await page.waitForFunction(()=>parseFloat(getComputedStyle(document.body).paddingBottom)>=document.querySelector('#navegacao-principal').getBoundingClientRect().height);
 await page.evaluate(()=>{for(const s of document.querySelectorAll('#navegacao-principal span'))s.style.fontSize='';});
 await page.locator('footer a').scrollIntoViewIfNeeded();
 assert.equal(await page.evaluate(()=>document.querySelector('footer a').getBoundingClientRect().bottom<=document.querySelector('#navegacao-principal').getBoundingClientRect().top),true);
 await page.emulateMedia({media:'print'});assert.equal(await nav.isVisible(),false);await page.emulateMedia({media:'screen'});
 await tab('Perfil').click();await page.locator('#entrar').waitFor({state:'visible'});assert.equal(await nav.isVisible(),false);assert.equal(perfis,0);
 await page.evaluate(usuario=>{iniciarSessao({token:'sessao-a',usuario});mostrar('inicio');},uid);
 await tab('Perfil').click();await page.locator('#form-perfil').waitFor({state:'visible'});await page.waitForFunction(()=>!ocupado);
 await page.locator('#form-perfil [name="nome"]').fill('Nome ainda não salvo');
 await tab('Início').click();assert.equal(await page.locator('#perfil').isVisible(),true);assert.equal(await page.locator('#form-perfil [name="nome"]').inputValue(),'Nome ainda não salvo');
 aceitar=true;await tab('Início').click();assert.equal(await page.locator('#inicio').isVisible(),true);assert.ok(dialogos.at(-1).includes('alterações não salvas'));
 await tab('Perfil').click();await page.locator('#form-perfil').waitFor({state:'visible'});await page.waitForFunction(()=>!ocupado);
 await page.locator('#tipo-perfil').selectOption('profissional');await page.locator('#foto-profissional').waitFor({state:'visible'});await page.waitForFunction(()=>!ocupado);
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=100;c.height=100;c.getContext('2d').fillRect(0,0,100,100);return c.toDataURL('image/png').split(',')[1];});
 await page.locator('#foto-profissional-arquivo').setInputFiles({name:'teste.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.getByText('Confira a foto e toque em Salvar foto. Ela ainda não foi enviada.',{exact:true}).waitFor();
 aceitar=false;await tab('Início').click();assert.equal(await page.locator('#foto-profissional-previa img').count(),1);
 aceitar=true;await tab('Início').click();assert.equal(await page.evaluate(()=>fotoEscolhida===undefined),true);
 await tab('Pedidos').click();await page.locator('#lista-solicitacoes article').waitFor();await page.waitForFunction(()=>!ocupado);
 const valor=page.locator('#lista-solicitacoes [data-valor-inicial-proposta]');await valor.fill('135.00');const antes=pedidosGet;
 await tab('Mensagens').click();assert.equal(pedidosGet,antes);assert.equal(await valor.inputValue(),'135.00');assert.equal(await page.locator('#ajuda-navegacao-mensagens').isVisible(),true);
 aceitar=false;await tab('Início').click();assert.equal(await page.locator('#solicitacoes').isVisible(),true);assert.equal(await valor.inputValue(),'135.00');
 aceitar=true;await tab('Início').click();assert.ok(dialogos.at(-1).includes('valor de proposta'));
 await tab('Mensagens').click();await page.locator('#lista-solicitacoes article').waitFor();await page.waitForFunction(()=>!ocupado);
 await page.getByRole('button',{name:'Ver histórico e mensagens',exact:true}).click();await page.locator('#form-mensagem').waitFor({state:'visible'});await page.waitForFunction(()=>!ocupado);
 await page.locator('#form-mensagem [name="texto"]').fill('Rascunho exclusivo do usuário A');await tab('Início').click();
 assert.equal(await page.evaluate(()=>rascunhoConversa.corpo),'Rascunho exclusivo do usuário A');
 await tab('Mensagens').click();await page.locator('#lista-solicitacoes article').waitFor();await page.waitForFunction(()=>!ocupado);
 await page.getByRole('button',{name:'Ver histórico e mensagens',exact:true}).click();await page.locator('#form-mensagem').waitFor({state:'visible'});await page.waitForFunction(()=>!ocupado);
 assert.equal(await page.locator('#form-mensagem [name="texto"]').inputValue(),'Rascunho exclusivo do usuário A');
 await tab('Início').click();await page.evaluate(usuario=>{iniciarSessao({token:'sessao-b',usuario});mostrar('inicio');},outro);
 await tab('Mensagens').click();await page.locator('#lista-solicitacoes article').waitFor();await page.waitForFunction(()=>!ocupado);
 await page.getByRole('button',{name:'Ver histórico e mensagens',exact:true}).click();await page.locator('#form-mensagem').waitFor({state:'visible'});await page.waitForFunction(()=>!ocupado);
 assert.equal(await page.locator('#form-mensagem [name="texto"]').inputValue(),'');assert.deepEqual(escritas,[]);assert.deepEqual(erros,[]);
});
