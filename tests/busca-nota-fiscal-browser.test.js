import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from 'playwright-core';

test('nota fiscal: filtro automático, paginação, falha segura e exigência no pedido móvel',async t=>{
 const server=createServer(async(req,res)=>{
  const arquivo=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^(?:[-a-z0-9]+\.(?:js|html|css)|assets\/logo-interface\.webp)$/.test(arquivo)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',arquivo.endsWith('.js')?'application/javascript':arquivo.endsWith('.webp')?'image/webp':'text/html; charset=utf-8');
  if(arquivo==='config.js'){res.end("window.TRAMPOFACIL_SUPABASE={ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true}");return;}
  try{res.end(await readFile(new URL('../'+arquivo,import.meta.url)));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:320,height:900}});page.setDefaultTimeout(5000);
 const erros=[];page.on('pageerror',e=>erros.push(e.message));page.on('dialog',d=>d.accept());
 const uid='11111111-1111-4111-8111-111111111111';
 const p={usuario_id:uid,nome:'Profissional teste',telefone:'19999999999',cidade:'São João',servico:'Pedreiro',descricao:'Atendimento de teste',tipo_prestador:'pessoa_fisica',tipo_atividade:'regular',publicado:false,pausado:false,especialidades:['Pintor','Encanador']};

 const gravacoes=[],buscas=[];let falhar=false;
 const item=n=>({id:'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),nome:'Profissional '+n,cidade:'São João',servico:'Pedreiro',descricao:'Atendimento de teste'});
 await page.route('https://asdszqtpydiowgerxwee.supabase.co/**',async route=>{
  const req=route.request();
  if(req.url().includes('/rpc/buscar_profissionais')){
   const nota=req.url().endsWith('buscar_profissionais_com_nota'),dados=req.postDataJSON();buscas.push({nota,...dados});
   if(nota&&falhar)return route.fulfill({status:404,json:{message:'indisponível'}});
   return route.fulfill({json:nota?(dados.pagina===0?Array.from({length:20},(_,i)=>item(i+1)):[item(21)]):[item(99)]});
  }
  if(req.url().includes('/rest/v1/solicitacoes')&&req.method()==='POST'){
   const dados=req.postDataJSON();gravacoes.push(dados);return route.fulfill({json:[{id:dados.id}]});
  }
  if(req.url().includes('/rest/v1/profissionais?')){
   if(req.method()==='PATCH'){const dados=req.postDataJSON();gravacoes.push(dados);Object.assign(p,dados);return route.fulfill({json:[{usuario_id:uid,publicado:false,pausado:false}]});}
   return route.fulfill({json:[p]});
  }
  return route.fulfill({json:[]});
 });
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>typeof carregarPerfil==='function');
 await page.evaluate(()=>mostrar('catalogo'));
 await page.locator('#form-busca [name="servico"]').fill('Pedreiro');
 await page.locator('#form-busca [name="cidade"]').fill('São João');
 await page.getByRole('checkbox',{name:'Necessito de nota fiscal',exact:true}).check();
 await page.waitForFunction(()=>document.querySelectorAll('#resultados-busca article').length===20);
 assert.equal(buscas[0].nota,true);assert.equal(buscas[0].termo_servico,'Pedreiro');
 await page.getByRole('button',{name:'Ver mais',exact:true}).click();
 await page.waitForFunction(()=>document.querySelectorAll('#resultados-busca article').length===21);
 assert.equal(buscas[1].nota,true);assert.equal(buscas[1].pagina,1);
 await page.evaluate(usuario=>iniciarSessao({token:'sessao-teste',usuario}),uid);
 await page.locator('#form-busca button[type="submit"]').click();
 await page.waitForFunction(()=>document.querySelectorAll('#resultados-busca article').length===20);
 await page.locator('#resultados-busca article').first().getByRole('button',{name:'Solicitar serviço'}).click();
 assert.equal(await page.locator('#exigencia-nota-pedido').isVisible(),true);
 await page.locator('#form-solicitacao [name="titulo"]').fill('Reparo de teste');
 await page.locator('#form-solicitacao [name="descricao"]').fill('Reparo de parede da sala.');
 await page.getByRole('button',{name:'Enviar solicitação',exact:true}).click();
 await page.waitForFunction(()=>!document.querySelector('#solicitacoes').hidden);
 assert.match(gravacoes[0].descricao,/^Necessito de nota fiscal para este serviço/);
 assert.match(gravacoes[0].descricao,/Reparo de parede da sala/);
 await page.evaluate(()=>mostrar('catalogo'));falhar=true;
 await page.locator('#form-busca button[type="submit"]').click();
 await page.getByText('A busca falhou. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.locator('#resultados-busca article').count(),0);
 assert.ok(buscas.every(b=>b.nota));
 await page.getByRole('checkbox',{name:'Necessito de nota fiscal',exact:true}).uncheck();
 await page.waitForFunction(()=>document.querySelectorAll('#resultados-busca article').length===1);
 assert.equal(buscas.at(-1).nota,false);
 await page.locator('#resultados-busca article').first().getByRole('button',{name:'Solicitar serviço'}).click();
 assert.equal(await page.locator('#exigencia-nota-pedido').isVisible(),false);
 await page.evaluate(async()=>{mostrar('perfil');tipoPerfil.value='profissional';await carregarPerfil();});
 const declaracao=page.locator('#form-perfil [name="emite_nota_fiscal"]');
 await declaracao.check();
 await page.locator('#form-perfil button[type="submit"]').click();
 await page.getByText('Seu cadastro foi atualizado.',{exact:true}).waitFor();
 assert.equal(gravacoes.at(-1).emite_nota_fiscal,true);
 await declaracao.uncheck();
 await page.locator('#form-perfil button[type="submit"]').click();
 await page.waitForFunction(()=>document.querySelector('#status-perfil').textContent==='Seu cadastro foi atualizado.');
 assert.equal(gravacoes.at(-1).emite_nota_fiscal,false);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(erros,[]);
});
