import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from 'playwright-core';

test('fotos: prepara JPEG, salva, revisa, exibe e remove sem expor o original ou assinar URLs',async t=>{
 const server=createServer(async(req,res)=>{
  const f=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^[-a-z0-9]+\.(?:js|html|css)$/.test(f)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':'text/html; charset=utf-8');
  if(f==='config.js'){res.end("window.TRAMPOFACIL_SUPABASE={ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',chavePublicavel:'sb_publishable_teste',autenticacaoPronta:true}");return;}
  try{res.end(await readFile(new URL('../'+f,import.meta.url)));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:320,height:900}});page.setDefaultTimeout(7000);page.on('dialog',d=>d.accept());
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const uid='00000000-0000-4000-8000-000000000001',pid='00000000-0000-4000-8000-000000000002',revisor='00000000-0000-4000-8000-000000000004';
 const p={id:pid,usuario_id:uid,nome:'João Teste',telefone:'19999999999',cidade:'São João',servico:'Eletricista',descricao:'Serviço fictício',tipo_prestador:'pessoa_fisica',tipo_atividade:'regular',especialidades:[],publicado:false,pausado:false,emite_nota_fiscal:false,foto_path:null,foto_objeto_id:null};
 const arquivos=new Map(),envios=[],alteracoes=[],limpezas=[],rotas=[];let falharFoto=false,aprovacoes=0;
 await page.route('https://asdszqtpydiowgerxwee.supabase.co/**',async route=>{
  const req=route.request(),url=new URL(req.url());rotas.push(url.pathname);
  if(url.pathname.startsWith('/storage/v1/object/')){
   if(req.method()==='POST'){
    const caminho=url.pathname.split('/fotos-profissionais/')[1];const bytes=req.postDataBuffer();
    assert.equal(req.headers()['content-type'],'image/jpeg');assert.equal(req.headers()['x-upsert'],'false');assert.equal(req.headers().authorization,'Bearer sessao-dono');
    assert.ok(bytes.length>0&&bytes.length<=262144);assert.equal(bytes[0],255);assert.equal(bytes[1],216);assert.ok(!url.pathname.includes('original.png'));
    arquivos.set(caminho,bytes);envios.push(caminho);return route.fulfill({status:400,json:{statusCode:'409',error:'Duplicate',message:'The resource already exists'}});
   }
   if(req.method()==='DELETE'){
    const caminhos=req.postDataJSON().prefixes;limpezas.push(...caminhos);
    for(const c of caminhos){assert.notEqual(c,p.foto_path);arquivos.delete(c);}return route.fulfill({json:[]});
   }
   const caminho=url.pathname.split('/fotos-profissionais/')[1];
   if(falharFoto||!arquivos.has(caminho))return route.fulfill({status:404,json:{}});
   return route.fulfill({contentType:'image/jpeg',body:arquivos.get(caminho)});
  }
  if(url.pathname==='/rest/v1/profissionais'){
   if(req.method()==='PATCH'){
    const dados=req.postDataJSON();alteracoes.push(dados);
    const esperado=url.searchParams.get('foto_path');
    if(esperado!==(p.foto_path?'eq.'+p.foto_path:'is.null'))return route.fulfill({json:[]});
    Object.assign(p,dados,{publicado:false,foto_objeto_id:dados.foto_path?'00000000-0000-4000-8000-000000000010':null});return route.fulfill({json:[{usuario_id:uid,foto_path:p.foto_path}]});
   }
   return route.fulfill({json:[p]});
  }
  if(url.pathname==='/rest/v1/catalogo_profissionais')return route.fulfill({json:p.publicado?[{foto_path:p.foto_path}]:[]});
  if(url.pathname==='/rest/v1/rpc/buscar_profissionais')return route.fulfill({json:[{id:pid,nome:p.nome,cidade:p.cidade,servico:p.servico,descricao:p.descricao}]});
  if(url.pathname==='/rest/v1/rpc/listar_perfis_revisao')return route.fulfill({json:[{usuario_id:uid,solicitado_em:'2026-12-04T12:00:00Z',perfil:{nome:p.nome,cidade:p.cidade,servico:p.servico,descricao:p.descricao,tipo_prestador:p.tipo_prestador,tipo_atividade:p.tipo_atividade,...(p.foto_path?{foto_path:p.foto_path,foto_objeto_id:p.foto_objeto_id}:{})}}]});
  if(url.pathname==='/rest/v1/rpc/aprovar_perfil_administrativo'){aprovacoes++;assert.equal(req.postDataJSON().esperado.foto_path,p.foto_path);p.publicado=true;return route.fulfill({json:1});}
  return route.fulfill({json:[]});
 });
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>typeof carregarAreaFoto==='function');
 await page.evaluate(async usuario=>{iniciarSessao({token:'sessao-dono',usuario});mostrar('perfil');tipoPerfil.value='profissional';await carregarPerfil();},uid);
 const imagem=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1200;c.height=900;const ctx=c.getContext('2d');ctx.fillStyle='#12345b';ctx.fillRect(0,0,1200,900);return c.toDataURL('image/png').split(',')[1];});
 await page.locator('#foto-profissional-arquivo').setInputFiles({name:'original.png',mimeType:'image/png',buffer:Buffer.from(imagem,'base64')});
 await page.getByText('Confira a foto e toque em Salvar foto. Ela ainda não foi enviada.',{exact:true}).waitFor();assert.equal(envios.length,0);
 await page.getByRole('button',{name:'Salvar foto',exact:true}).click();
 await page.getByText('Foto salva. A publicação depende de nova análise.',{exact:true}).waitFor();
 assert.equal(envios.length,1);assert.equal(alteracoes[0].foto_path,envios[0]);assert.equal(p.publicado,false);
 assert.equal(await page.locator('#foto-profissional-previa img').count(),1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 // Não permite aprovar uma foto que não pôde ser aberta.
 falharFoto=true;
 await page.evaluate(async usuario=>{iniciarSessao({token:'sessao-revisor',usuario});mostrar('revisao');await carregarRevisao();},revisor);
 await page.getByText('Não foi possível abrir a foto. Atualize a fila antes de aprovar.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Aprovar publicação de João Teste',exact:true}).click();assert.equal(aprovacoes,0);
 falharFoto=false;await page.locator('#atualizar-revisao').click();
 await page.getByText('Foto enviada para análise. Não comprova identidade.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Aprovar publicação de João Teste',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#status-revisao').textContent.includes('Publicação aprovada'));assert.equal(aprovacoes,1);
 await page.evaluate(async()=>{mostrar('catalogo');await procurar({termo_servico:'',termo_cidade:''},0);});
 await page.locator('#resultados-busca .profissional-foto').waitFor();
 assert.ok((await page.locator('#resultados-busca .profissional-foto').getAttribute('src')).startsWith('blob:'));
 // Com falha de imagem, o cartão continua utilizável pelas iniciais.
 falharFoto=true;await page.evaluate(()=>procurar({termo_servico:'',termo_cidade:''},0));
 await page.locator('#resultados-busca .profissional-iniciais').waitFor();
 assert.equal(await page.getByRole('button',{name:'Solicitar serviço',exact:true}).isEnabled(),true);
 falharFoto=false;
 await page.evaluate(async usuario=>{iniciarSessao({token:'sessao-dono',usuario});mostrar('perfil');tipoPerfil.value='profissional';await carregarPerfil();},uid);
 await page.getByRole('button',{name:'Remover foto',exact:true}).click();
 await page.getByText('Foto retirada do perfil. A publicação depende de nova análise.',{exact:true}).waitFor();
 assert.equal(p.foto_path,null);assert.equal(p.publicado,false);assert.deepEqual(limpezas,[envios[0]]);
 await page.evaluate(()=>iniciarSessao(undefined));assert.equal(await page.locator('#foto-profissional').isVisible(),false);
 assert.equal(await page.evaluate(()=>urlsFotos.size),0);assert.ok(rotas.every(r=>!r.includes('/sign/')));assert.deepEqual(erros,[]);
});
