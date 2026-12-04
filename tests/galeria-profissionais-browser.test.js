import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {chromium} from 'playwright-core';

test('galeria móvel: reenvio idempotente, revisão integral, consulta sob demanda, descrição como texto e remoção',async t=>{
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
 const p={id:pid,usuario_id:uid,nome:'Profissional teste',telefone:'19999999999',cidade:'São João',servico:'Pintor',descricao:'Trabalhos fictícios',tipo_prestador:'pessoa_fisica',tipo_atividade:'regular',especialidades:[],publicado:false,pausado:false,emite_nota_fiscal:false,foto_path:null,foto_objeto_id:null,galeria:[]};
 const arquivos=new Map(),versoes=new Map(),envios=[],limpezas=[];let perderResposta=true,falharFoto=false,aprovacoes=0,leituras=0,jpegModelo;
 await page.route('https://asdszqtpydiowgerxwee.supabase.co/**',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.pathname.startsWith('/storage/v1/object/')){
   if(req.method()==='POST'){
    const caminho=u.pathname.split('/fotos-profissionais/')[1],bytes=req.postDataBuffer();
    assert.equal(req.headers()['content-type'],'image/jpeg');assert.equal(req.headers().authorization,'Bearer sessao-dono');assert.ok(bytes.length<=262144);assert.equal(bytes[0],255);assert.equal(bytes[1],216);
    arquivos.set(caminho,bytes);versoes.set(caminho,randomUUID());envios.push(caminho);jpegModelo=bytes;return route.fulfill({json:{Key:caminho}});
   }
   if(req.method()==='DELETE'){
    const caminhos=req.postDataJSON().prefixes;
    for(const c of caminhos){assert.ok(!p.galeria.some(x=>x.foto_path===c));arquivos.delete(c);}limpezas.push(...caminhos);return route.fulfill({json:[]});
   }
   leituras++;const caminho=u.pathname.split('/fotos-profissionais/')[1];
   if(falharFoto||!arquivos.has(caminho))return route.fulfill({status:404,json:{}});
   return route.fulfill({contentType:'image/jpeg',body:arquivos.get(caminho)});
  }
  if(u.pathname==='/rest/v1/profissionais')return route.fulfill({json:[p]});
  if(u.pathname==='/rest/v1/rpc/atualizar_galeria_profissional'){
   const dados=req.postDataJSON();
   if(JSON.stringify(dados.esperada)!==JSON.stringify(p.galeria))return route.fulfill({status:409,json:{code:'PT409'}});
   assert.ok(dados.nova.length<=6);p.galeria=dados.nova.map(x=>({foto_path:x.foto_path,foto_objeto_id:versoes.get(x.foto_path),legenda:x.legenda}));p.publicado=false;
   if(perderResposta){perderResposta=false;return route.fulfill({status:503,json:{}});}
   return route.fulfill({json:{usuario_id:uid,galeria:p.galeria}});
  }
  if(u.pathname==='/rest/v1/catalogo_profissionais')return route.fulfill({json:p.publicado?[{foto_path:null,galeria:p.galeria}]:[]});
  if(u.pathname==='/rest/v1/rpc/buscar_profissionais')return route.fulfill({json:[{id:pid,nome:p.nome,cidade:p.cidade,servico:p.servico,descricao:p.descricao}]});
  if(u.pathname==='/rest/v1/rpc/listar_perfis_revisao')return route.fulfill({json:p.publicado?[]:[{usuario_id:uid,solicitado_em:'2026-12-04T12:00:00Z',perfil:{nome:p.nome,cidade:p.cidade,servico:p.servico,descricao:p.descricao,tipo_prestador:p.tipo_prestador,tipo_atividade:p.tipo_atividade,...(p.galeria.length?{galeria:p.galeria}:{})}}]});
  if(u.pathname==='/rest/v1/rpc/aprovar_perfil_administrativo'){aprovacoes++;assert.deepEqual(req.postDataJSON().esperado.galeria,p.galeria);p.publicado=true;return route.fulfill({json:1});}
  return route.fulfill({json:[]});
 });
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>typeof gravarGaleria==='function');
 const dono=()=>page.evaluate(async usuario=>{iniciarSessao({token:'sessao-dono',usuario});mostrar('perfil');tipoPerfil.value='profissional';await carregarPerfil();},uid);
 await dono();
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=800;c.height=600;c.getContext('2d').fillRect(0,0,800,600);return c.toDataURL('image/png').split(',')[1];});
 const arquivo={name:'trabalho-original.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')};
 await page.locator('#galeria-arquivo').setInputFiles(arquivo);
 await page.getByText('Confira a imagem, descreva o trabalho e toque em Adicionar trabalho. Nada foi enviado ainda.',{exact:true}).waitFor();assert.equal(envios.length,0);
 const descricao='<img src=x onerror=window.__galeriaXss=1>';
 await page.locator('#galeria-legenda').fill(descricao);await page.getByRole('button',{name:'Adicionar trabalho',exact:true}).click();
 await page.getByText('Não foi possível confirmar a galeria. Atualize o cadastro e confira antes de repetir.',{exact:true}).waitFor();assert.equal(envios.length,1);
 await page.getByRole('button',{name:'Adicionar trabalho',exact:true}).click();
 await page.getByText('Galeria salva. As alterações dependem de nova análise antes de aparecer na busca.',{exact:true}).waitFor();assert.equal(envios.length,1);
 assert.equal(await page.locator('#galeria-salva figcaption').textContent(),descricao);assert.equal(await page.locator('#galeria-salva img[onerror]').count(),0);
 falharFoto=true;
 await page.evaluate(async usuario=>{iniciarSessao({token:'sessao-revisor',usuario});mostrar('revisao');await carregarRevisao();},revisor);
 await page.getByText('Não foi possível abrir todos os trabalhos. Atualize a fila antes de aprovar.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Aprovar publicação de Profissional teste',exact:true}).click();assert.equal(aprovacoes,0);
 falharFoto=false;await page.locator('#atualizar-revisao').click();
 await page.getByText('Imagens carregadas para análise. A galeria é uma apresentação do profissional, sem comprovação de autoria pela plataforma.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Aprovar publicação de Profissional teste',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#status-revisao').textContent.includes('Publicação aprovada'));assert.equal(aprovacoes,1);
 const antes=leituras;
 await page.evaluate(async()=>{mostrar('catalogo');await procurar({termo_servico:'',termo_cidade:''},0);});
 await page.getByText('Trabalhos realizados (1)',{exact:true}).waitFor();assert.equal(leituras,antes);assert.equal(await page.locator('.galeria-catalogo img').count(),0);
 await page.getByText('Trabalhos realizados (1)',{exact:true}).click();await page.locator('.galeria-catalogo img').waitFor();
 assert.equal(await page.locator('.galeria-catalogo figcaption').textContent(),descricao);assert.equal(await page.evaluate(()=>window.__galeriaXss??0),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await dono();await page.getByLabel('Descrição do trabalho 1',{exact:true}).fill('Pintura concluída');await page.getByRole('button',{name:'Salvar descrição do trabalho 1',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#galeria-salva figcaption')?.textContent==='Pintura concluída');assert.equal(p.publicado,false);assert.equal(envios.length,1);
 await page.getByRole('button',{name:'Remover trabalho 1',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#galeria-contagem').textContent==='0 de 6 trabalhos salvos.');assert.deepEqual(p.galeria,[]);assert.deepEqual(limpezas,[envios[0]]);
 p.galeria=Array.from({length:6},(_,i)=>{const path=pid+'/'+randomUUID()+'.jpg',versao=randomUUID();arquivos.set(path,jpegModelo);versoes.set(path,versao);return{foto_path:path,foto_objeto_id:versao,legenda:'Trabalho '+(i+1)};});
 await page.evaluate(()=>carregarPerfil());await page.getByText('6 de 6 trabalhos salvos.',{exact:true}).waitFor();
 await page.locator('#galeria-arquivo').setInputFiles(arquivo);
 await page.getByText('A galeria já tem seis trabalhos. Remova um antes de adicionar outro.',{exact:true}).waitFor();assert.equal(envios.length,1);
 assert.equal(await page.getByRole('button',{name:'Adicionar trabalho',exact:true}).isDisabled(),true);
 await page.evaluate(()=>iniciarSessao(undefined));assert.equal(await page.locator('#galeria-profissional').isVisible(),false);assert.equal(await page.evaluate(()=>urlsFotos.size),0);assert.deepEqual(erros,[]);
});
