import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from 'playwright-core';

test('perfil público: dados limitados, volta à busca, respostas antigas e pedido explícito com nota fiscal',async t=>{
 const server=createServer(async(req,res)=>{
  const f=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^[-a-z0-9]+\.(?:js|html|css)$/.test(f)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':'text/html; charset=utf-8');
  if(f==='config.js'){res.end("window.TRAMPOFACIL_SUPABASE={ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true}");return;}
  try{res.end(await readFile(new URL('../'+f,import.meta.url)));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:320,height:900}});page.setDefaultTimeout(7000);const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const pid='00000000-0000-4000-8000-000000000002',uid='00000000-0000-4000-8000-000000000001';
 const p={id:pid,nome:'Nome <img src=x onerror=window.__perfilXss=1>',cidade:'São João da Boa Vista',servico:'Eletricista',descricao:'Apresentação <script>window.__perfilXss=2</script>',especialidades:['Pintor'],emite_nota_fiscal:true,foto_path:pid+'/00000000-0000-4000-8000-000000000010.jpg',galeria:[{foto_path:pid+'/00000000-0000-4000-8000-000000000011.jpg',foto_objeto_id:'00000000-0000-4000-8000-000000000012',legenda:'Instalação de teste'}]};
 let modo='ok',jpeg,sinalizar,liberar;const pedidos=[],selecoes=[];
 await page.route('https://asdszqtpydiowgerxwee.supabase.co/**',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.pathname.startsWith('/storage/v1/object/authenticated/'))return route.fulfill({contentType:'image/jpeg',body:jpeg});
  if(u.pathname==='/rest/v1/rpc/buscar_profissionais'||u.pathname==='/rest/v1/rpc/buscar_profissionais_com_nota')return route.fulfill({json:[{id:pid,nome:p.nome,cidade:p.cidade,servico:p.servico,descricao:p.descricao}]});
  if(u.pathname==='/rest/v1/catalogo_profissionais'){
   assert.equal(req.method(),'GET');assert.equal(req.headers().authorization,undefined);
   if(!u.searchParams.get('select').includes('nome'))return route.fulfill({json:[{foto_path:p.foto_path,galeria:p.galeria}]});
   selecoes.push(u.searchParams.get('select'));
   assert.equal(u.searchParams.get('id'),'eq.'+pid);
   if(modo==='delay'){sinalizar();await new Promise(r=>{liberar=r;});}
   if(modo==='paused')return route.fulfill({json:[]});
   if(modo==='private')return route.fulfill({json:[{...p,telefone:'SEGREDO_PRIVADO'}]});
   return route.fulfill({json:[p]});
  }
  if(u.pathname==='/rest/v1/solicitacoes'&&req.method()==='POST'){const dados=req.postDataJSON();pedidos.push(dados);return route.fulfill({json:[{id:dados.id}]});}
  return route.fulfill({json:[]});
 });
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>typeof abrirPerfilPublico==='function');
 jpeg=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;c.getContext('2d').fillRect(0,0,300,200);return c.toDataURL('image/jpeg').split(',')[1];}),'base64');
 await page.getByRole('button',{name:'Buscar profissionais',exact:true}).click();
 await page.locator('#form-busca [name="servico"]').fill('Eletricista');await page.locator('#form-busca [name="cidade"]').fill('São João');
 await page.getByRole('checkbox',{name:'Necessito de nota fiscal',exact:true}).check();await page.locator('#resultados-busca article').waitFor();
 const abrir=()=>page.getByRole('button',{name:'Ver perfil',exact:true}).click();
 await abrir();await page.locator('#perfil-publico-conteudo h3').first().waitFor();
 assert.equal(await page.locator('#perfil-publico-conteudo h3').first().textContent(),p.nome);
 assert.equal(await page.locator('#perfil-publico-conteudo script,#perfil-publico-conteudo img[onerror]').count(),0);assert.equal(await page.evaluate(()=>window.__perfilXss??0),0);
 await page.locator('#perfil-publico .galeria-catalogo summary').click();await page.locator('#perfil-publico .galeria-catalogo img').waitFor();assert.equal(pedidos.length,0);
 for(const width of [320,390,768]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
 await page.setViewportSize({width:320,height:900});await page.locator('#voltar-perfil-publico').click();
 assert.equal(await page.locator('#form-busca [name="cidade"]').inputValue(),'São João');assert.equal(await page.getByRole('checkbox',{name:'Necessito de nota fiscal',exact:true}).isChecked(),true);
 assert.equal(await page.getByRole('button',{name:'Ver perfil',exact:true}).evaluate(el=>document.activeElement===el),true);
 // Reconsulta no botão de contratação: perfil pausado não inicia um pedido.
 await abrir();await page.locator('#solicitar-perfil-publico').waitFor({state:'visible'});await page.waitForFunction(()=>!document.querySelector('#solicitar-perfil-publico').disabled);
 modo='paused';await page.locator('#solicitar-perfil-publico').click();await page.getByText('Perfil indisponível para esta solicitação. Volte à busca e atualize os resultados.',{exact:true}).waitFor();assert.equal(pedidos.length,0);
 await page.locator('#voltar-perfil-publico').click();modo='private';await abrir();await page.getByText('Não foi possível abrir o perfil. Volte à busca e tente novamente.',{exact:true}).waitFor();
 assert.equal((await page.locator('#perfil-publico').textContent()).includes('SEGREDO_PRIVADO'),false);await page.locator('#voltar-perfil-publico').click();
 modo='delay';const iniciado=new Promise(r=>{sinalizar=r;});await abrir();await iniciado;await page.locator('#voltar-perfil-publico').click();
 const resposta=page.waitForResponse(r=>r.url().includes('/catalogo_profissionais?')&&r.url().includes('nome'));modo='ok';liberar();await resposta;
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('#perfil-publico').isVisible(),false);assert.equal(await page.locator('#perfil-publico-conteudo').textContent(),'');
 await abrir();await page.waitForFunction(()=>!document.querySelector('#solicitar-perfil-publico').disabled);p.emite_nota_fiscal=false;
 await page.locator('#solicitar-perfil-publico').click();await page.getByText('Perfil indisponível para esta solicitação. Volte à busca e atualize os resultados.',{exact:true}).waitFor();assert.equal(pedidos.length,0);
 await page.locator('#voltar-perfil-publico').click();p.emite_nota_fiscal=true;await abrir();await page.waitForFunction(()=>!document.querySelector('#solicitar-perfil-publico').disabled);
 await page.locator('#solicitar-perfil-publico').click();await page.locator('#entrar').waitFor({state:'visible'});assert.equal(pedidos.length,0);
 assert.equal(await page.evaluate(()=>profissionalEscolhido.necessita_nota_fiscal),true);
 await page.evaluate(usuario=>{iniciarSessao({token:'sessao-cliente',usuario});proteger('nova-solicitacao');},uid);
 assert.equal(await page.locator('#exigencia-nota-pedido').isVisible(),true);
 const descricaoPedido=page.locator('#form-solicitacao [name="descricao"]');
 const prefixo='Necessito de nota fiscal para este serviço. Confirmar emissão e condições no orçamento.\n\n';
 assert.equal(await descricaoPedido.getAttribute('maxlength'),String(3000-prefixo.length));
 await page.locator('#form-solicitacao [name="titulo"]').fill('Solicitação de teste');
 await descricaoPedido.fill('a'.repeat(3000-prefixo.length));
 assert.equal(await page.locator('#contador-descricao').textContent(),'3000/3000 caracteres (incluindo a exigência de nota fiscal)');await page.getByRole('button',{name:'Enviar solicitação',exact:true}).click();
 await page.locator('#solicitacoes').waitFor({state:'visible'});assert.equal(pedidos.length,1);assert.match(pedidos[0].descricao,/^Necessito de nota fiscal/);assert.equal(pedidos[0].descricao.length,3000);
 // A lista já pode estar visível enquanto ainda carrega. Espere os controles liberarem.
 await page.waitForFunction(()=>!ocupado);
 // Um novo pedido sem o filtro recupera todo o espaço e não herda a exigência.
 await page.evaluate(p=>selecionarProfissional(p,false),p);
 assert.equal(await descricaoPedido.getAttribute('maxlength'),'3000');
 assert.equal(await descricaoPedido.inputValue(),'');
 assert.equal(await page.locator('#contador-descricao').textContent(),'0/3000 caracteres');
 assert.equal(await page.locator('#exigencia-nota-pedido').isVisible(),false);
 assert.ok(selecoes.every(x=>x==='id,nome,cidade,servico,descricao,especialidades,emite_nota_fiscal,foto_path,galeria'));assert.deepEqual(erros,[]);
});
