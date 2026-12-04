import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from 'playwright-core';

test('visual aprovado mantém nomes acessíveis, controles utilizáveis e conteúdo sem corte no celular',async t=>{
 const server=createServer(async(req,res)=>{
  const file=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^[-a-z0-9]+\.(js|html|css)$/.test(file)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html; charset=utf-8');
  if(file==='config.js'){res.end("window.TRAMPOFACIL_SUPABASE={ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true}");return;}
  try{res.end(await readFile(new URL('../'+file,import.meta.url)));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:320,height:900}});page.setDefaultTimeout(5000);
 const errors=[],csp=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(/Refused to apply inline style|violates.*style-src/i.test(m.text()))csp.push(m.text());});
 await page.route('https://asdszqtpydiowgerxwee.supabase.co/**',route=>route.fulfill({json:[{id:'00000000-0000-4000-8000-000000000001',nome:'Profissional de apresentação extensa',cidade:'São João da Boa Vista',servico:'Eletricista',descricao:'Manutenção e instalações residenciais.'}]}));
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>typeof procurar==='function');
 assert.equal(await page.locator('#catalogo').isVisible(),false);
 const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
 for(const width of [320,390,768,1024]){
  await page.setViewportSize({width,height:900});
  assert.equal(await overflow(),true,'início sem rolagem horizontal em '+width);
 }
 await page.setViewportSize({width:320,height:900});
 await page.getByRole('button',{name:'Buscar profissionais',exact:true}).click();
 const atalho=page.locator('#buscas-populares').getByRole('button',{name:'Eletricista',exact:true});
 assert.equal(await atalho.locator('svg[aria-hidden="true"]').count(),1);
 await atalho.focus();assert.equal(await atalho.evaluate(el=>document.activeElement===el),true);
 await page.keyboard.press('Enter');
 await page.locator('#resultados-busca article').waitFor();
 const checkbox=page.getByRole('checkbox',{name:'Necessito de nota fiscal',exact:true});
 await checkbox.check();await page.waitForFunction(()=>!document.querySelector('#form-busca [type="submit"]').disabled);
 assert.equal(await checkbox.isChecked(),true);
 const sizes=await page.locator('#buscas-populares button').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().height));
 assert.ok(sizes.every(height=>height>=44));
 for(const width of [320,390,768]){
  await page.setViewportSize({width,height:900});assert.equal(await overflow(),true,'busca sem corte em '+width);
 }
 await page.setViewportSize({width:320,height:900});
 await page.evaluate(()=>{document.body.style.fontSize='200%';});
 assert.equal(await overflow(),true,'texto ampliado não corta a busca');
 assert.equal(await page.locator('#inicio').isVisible(),false);
 assert.deepEqual(errors,[]);assert.deepEqual(csp,[]);
});
