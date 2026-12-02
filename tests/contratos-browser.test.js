import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

test('contrato mostra snapshot e minuta verificados e repete aceite incerto com a mesma chave',async t=>{
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage();page.setDefaultTimeout(5000);
 const cliente='11111111-1111-4111-8111-111111111111',prof='22222222-2222-4222-8222-222222222222',pedidoId='33333333-3333-4333-8333-333333333333',versaoId='44444444-4444-4444-8444-444444444444';
 const minuta='<img src=x onerror=alert(1)> Minuta integral de ensaio técnico, sem vigência jurídica.';
 const snapshot={formato:'trampofacil.contrato-rascunho.v1',solicitacao_id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,versao_minuta:'ensaio-v1',escopo:'Pintura de ambiente interno conforme orçamento.',materiais_descricao:'Materiais fornecidos pelo cliente.',mao_obra_centavos:10000,materiais_centavos:2500,total_centavos:12500,inicio_previsto:'2026-12-03',fim_previsto:'2026-12-05',condicoes:'Condições técnicas de ensaio, ainda sem aprovação jurídica.'};
 const conteudo=JSON.stringify(snapshot),hash=createHash('sha256').update(conteudo).digest('hex'),minutaHash=createHash('sha256').update(minuta).digest('hex');
 const contrato={id:versaoId,solicitacao_id:pedidoId,revisao:1,anterior_id:null,revisao_anterior:null,orcamento_em:'2026-12-01T12:00:00Z',snapshot,conteudo_serializado:conteudo,hash_sha256:hash,minuta_versao:'ensaio-v1',minuta_hash_sha256:minutaHash,minuta_texto_integral:minuta,autor_usuario_id:cliente,criado_em:'2026-12-02T12:00:00Z',aceites:[]};
 let respostas=0,aceites=0,criacoes=0,operacaoOriginal;
 await page.route('https://teste.invalid/**',async route=>{
  const req=route.request(),path=new URL(req.url()).pathname;
  if(req.method()==='GET'){
   if(path==='/contratos-core.js')return route.fulfill({contentType:'text/javascript',body:await readFile(new URL('../contratos-core.js',import.meta.url),'utf8')});
   return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><article id="card"></article></body></html>'});
  }
  assert.equal(req.headers().authorization,'Bearer token-cliente-ficticio');
  assert.equal(req.headers().apikey,'chave-publicavel-ficticia');
  const dados=req.postDataJSON();
  if(path.endsWith('/listar_minutas_contrato_rascunho')){
   assert.deepEqual(dados,{p_solicitacao_id:pedidoId});
   return route.fulfill({json:{minutas:[]}});
  }
  if(path.endsWith('/criar_contrato_rascunho')){criacoes++;return route.fulfill({status:500});}
  if(path.endsWith('/consultar_contratos_rascunho')){
   assert.deepEqual(dados,{p_solicitacao_id:pedidoId,p_versao_id:null,p_limite:50,p_antes_revisao:null});
   respostas++;return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[contrato],tem_mais:false}});
  }
  assert.equal(path,'/rest/v1/rpc/aceitar_contrato_rascunho');
  assert.equal(dados.p_versao_id,versaoId);assert.equal(dados.p_hash_exibido,hash);assert.equal(dados.p_declaracao_confirmada,true);
  aceites++;
  if(aceites===1){operacaoOriginal=dados.p_operacao_id;return route.abort('failed');}
  assert.equal(dados.p_operacao_id,operacaoOriginal,'retry da resposta incerta conserva a chave original');
  contrato.aceites=[{usuario_id:cliente,papel:'cliente',hash_exibido:hash,declaracao_confirmada:true,criado_em:'2026-12-02T12:30:00Z'}];
  return route.fulfill({json:{repetido:false,aceite:{id:'55555555-5555-4555-8555-555555555555',versao_id:versaoId,usuario_id:cliente,papel:'cliente',hash_exibido:hash,declaracao_confirmada:true,criado_em:'2026-12-02T12:30:00Z'}}});
 });
 await page.goto('https://teste.invalid/fixture');
 await page.addScriptTag({content:await readFile(new URL('../sessao.js',import.meta.url),'utf8')});
 await page.evaluate(({cliente,prof,pedidoId})=>{
  window.sessaoServicos={usuario:cliente,token:'token-cliente-ficticio'};window.ocupado=false;
  window.elemento=id=>document.getElementById(id);
  window.texto=(tag,valor)=>{const n=document.createElement(tag);n.textContent=valor;return n;};
  window.botaoAcao=(valor,fn)=>{const b=window.texto('button',valor);b.type='button';b.addEventListener('click',fn);return b;};
  window.papelNaContratacao=(p,u)=>u===p.cliente_usuario_id?'cliente':u===p.profissional_usuario_id?'profissional':undefined;
  window.enviar=(path,body,token)=>fetch('https://teste.invalid'+path,{method:'POST',headers:{apikey:'chave-publicavel-ficticia',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  window.exigirNovoLogin=()=>{throw new Error('Sessão expirada');};
  window.pedido={id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,status:'aceita',valor_centavos:12500,titulo:'Pintura',descricao:'Pintura de ambiente interno'};
  controleSessao.alterar(window.sessaoServicos);
 },{cliente,prof,pedidoId});
 await page.evaluate(()=>{
  const abrir=window.open.bind(window);
  window.open=(...args)=>{const popup=abrir(...args);if(popup)popup.print=()=>{popup.__printChamado=true;};return popup;};
 });
 await page.addScriptTag({content:await readFile(new URL('../contratos.js',import.meta.url),'utf8')});
 await page.evaluate(()=>adicionarContratosPedido(elemento('card'),pedido));
 await page.getByText('Preparar rascunho de contrato',{exact:true}).click();
 await page.getByRole('button',{name:'Verificar minutas confiáveis',exact:true}).click();
 await page.getByText('Nenhuma minuta confiável está habilitada. Nenhuma versão de contrato foi criada.',{exact:true}).waitFor();
 assert.equal(criacoes,0,'sem minuta confiável não existe chamada para criar versão');
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('O registro técnico não confirma, por si só, vigência jurídica.',{exact:false}).waitFor();
 await page.getByText('Serviço: '+snapshot.escopo,{exact:true}).waitFor();
 await page.getByText('Ler texto integral da minuta',{exact:true}).click();
 await page.getByText(minuta,{exact:true}).waitFor();
 assert.equal(await page.locator('img,svg').count(),0);
 const botao=page.getByRole('button',{name:'Confirmar meu aceite',exact:true});
 await botao.click();assert.equal(aceites,0,'sem declaração expressa não envia');
 await page.getByLabel(/Li o texto integral/).check();
 await botao.click();await page.getByText('Não foi possível confirmar o resultado.',{exact:false}).waitFor();assert.equal(aceites,1);
 // Recarrega a tela após resposta incerta e reidrata a mesma sessão autenticada.
 await page.reload();
 await page.addScriptTag({content:await readFile(new URL('../sessao.js',import.meta.url),'utf8')});
 await page.evaluate(({cliente,prof,pedidoId})=>{
  window.sessaoServicos={usuario:cliente,token:'token-cliente-ficticio'};window.ocupado=false;
  window.elemento=id=>document.getElementById(id);
  window.texto=(tag,valor)=>{const n=document.createElement(tag);n.textContent=valor;return n;};
  window.botaoAcao=(valor,fn)=>{const b=window.texto('button',valor);b.type='button';b.addEventListener('click',fn);return b;};
  window.papelNaContratacao=(p,u)=>u===p.cliente_usuario_id?'cliente':u===p.profissional_usuario_id?'profissional':undefined;
  window.enviar=(path,body,token)=>fetch('https://teste.invalid'+path,{method:'POST',headers:{apikey:'chave-publicavel-ficticia',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  window.exigirNovoLogin=()=>{throw new Error('Sessão expirada');};
  window.pedido={id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,status:'aceita',valor_centavos:12500,titulo:'Pintura',descricao:'Pintura de ambiente interno'};
  controleSessao.alterar(window.sessaoServicos);
 },{cliente,prof,pedidoId});
 await page.evaluate(()=>{
  const abrir=window.open.bind(window);
  window.open=(...args)=>{const popup=abrir(...args);if(popup)popup.print=()=>{popup.__printChamado=true;};return popup;};
 });
 await page.addScriptTag({content:await readFile(new URL('../contratos.js',import.meta.url),'utf8')});
 await page.evaluate(()=>adicionarContratosPedido(elemento('card'),pedido));
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('O registro técnico não confirma, por si só, vigência jurídica.',{exact:false}).waitFor();
 await page.getByText('Serviço: '+snapshot.escopo,{exact:true}).waitFor();
 await page.getByText('Ler texto integral da minuta',{exact:true}).click();
 await page.getByText(minuta,{exact:true}).waitFor();
 await page.getByLabel(/Li o texto integral/).check();
 await page.getByRole('button',{name:'Confirmar meu aceite',exact:true}).click();
 await page.getByText('Aceite do cliente registrado em',{exact:false}).waitFor();
 assert.equal(aceites,2);assert.equal(respostas,3);
 assert.equal(await page.getByRole('button',{name:'Confirmar meu aceite',exact:true}).count(),0);
 const downloadPronto=page.waitForEvent('download');
 await page.getByRole('button',{name:'Baixar arquivo de verificação',exact:true}).click();
 const arquivoBaixado=await downloadPronto;
 assert.match(arquivoBaixado.suggestedFilename(),/verificacao\.json$/);
 const fluxoArquivo=await arquivoBaixado.createReadStream();
 let conteudoArquivo='';
 for await (const parte of fluxoArquivo) conteudoArquivo+=parte.toString('utf8');
 const exportacao=JSON.parse(conteudoArquivo);
 assert.equal(exportacao.formato,'trampofacil.verificacao-contrato.v1');
 assert.equal(exportacao.contrato.conteudo_serializado,conteudo);
 assert.equal(exportacao.contrato.hash_snapshot_sha256,hash);
 assert.equal(exportacao.contrato.minuta.texto_integral,minuta);
 assert.equal(exportacao.contrato.minuta.hash_sha256,minutaHash);
 assert.equal(exportacao.contrato.aceites[0].hash_exibido,hash);
 const popupPronto=page.waitForEvent('popup');
 await page.getByRole('button',{name:'Imprimir / salvar em PDF',exact:true}).click();
 const impressao=await popupPronto;
 await impressao.getByRole('heading',{name:'TrampoFácil — cópia para impressão / PDF'}).waitFor();
 assert.equal(await impressao.locator('pre').first().textContent(),conteudo,'o snapshot canônico íntegro acompanha a cópia');
 const textoImpressao=await impressao.locator('body').innerText();
 assert.ok(textoImpressao.includes(hash));
 assert.ok(textoImpressao.includes(minuta));
 assert.ok(textoImpressao.includes('Versão registrada em'));
 assert.ok(textoImpressao.includes('Autor autenticado da versão'));
 assert.ok(textoImpressao.includes(cliente));
 assert.ok(textoImpressao.includes('Registros de aceite') && textoImpressao.includes('Cliente'));
 assert.ok(textoImpressao.includes(cliente) && textoImpressao.includes('Confirmada'));
 assert.equal(await impressao.locator('img,script,iframe').count(),0,'a cópia usa somente conteúdo textual confiável');
 assert.equal(await impressao.evaluate(()=>window.__printChamado),true,'a ação abre o fluxo de impressão para salvar em PDF');
 contrato.autor_usuario_id='66666666-6666-4666-8666-666666666666';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1 · mais recente',{exact:true}).count(),0,
  'a interface rejeita a versão atribuída a uma conta que não é parte do pedido');
 contrato.autor_usuario_id=cliente;
 contrato.criado_em='2026-02-30T12:00:00Z';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1 · mais recente',{exact:true}).count(),0,
  'a interface rejeita data civil inexistente na autoria da versão');
 contrato.criado_em='2026-12-02T12:00:00Z';
 contrato.aceites[0].criado_em='2026-12-02';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1 · mais recente',{exact:true}).count(),0,
  'a interface rejeita timestamp de aceite sem hora e fuso');
 contrato.aceites[0].criado_em='2026-12-02T11:59:59Z';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1 · mais recente',{exact:true}).count(),0,
  'a interface rejeita aceite registrado antes da criação da versão');
 contrato.aceites[0].criado_em='2026-12-02T09:00:00-03:00';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Versão 1 · mais recente',{exact:true}).waitFor();
 assert.equal(await page.getByText('Aceite do cliente registrado em',{exact:false}).count(),1,
  'timestamps em fuso equivalente são aceitos quando cronologicamente válidos');
});

test('consulta pendente não exibe contrato depois da troca de conta e terceiro não recebe ação',async t=>{
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage();page.setDefaultTimeout(5000);
 const cliente='11111111-1111-4111-8111-111111111111',prof='22222222-2222-4222-8222-222222222222',terceiro='66666666-6666-4666-8666-666666666666',pedidoId='33333333-3333-4333-8333-333333333333';
 let iniciou,liberar;const consultando=new Promise(resolve=>iniciou=resolve);let requests=0;
 await page.route('https://teste.invalid/**',async route=>{
  if(route.request().method()==='GET')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><article id="card"></article></body></html>'});
  requests++;iniciou();await new Promise(resolve=>liberar=resolve);
  return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[],tem_mais:false}});
 });
 await page.goto('https://teste.invalid/fixture');
 await page.addScriptTag({content:await readFile(new URL('../sessao.js',import.meta.url),'utf8')});
 await page.evaluate(({cliente,prof,pedidoId})=>{
  window.sessaoServicos={usuario:cliente,token:'token-cliente'};window.ocupado=false;
  window.elemento=id=>document.getElementById(id);
  window.texto=(tag,valor)=>{const n=document.createElement(tag);n.textContent=valor;return n;};
  window.botaoAcao=(valor,fn)=>{const b=window.texto('button',valor);b.type='button';b.addEventListener('click',fn);return b;};
  window.papelNaContratacao=(p,u)=>u===p.cliente_usuario_id?'cliente':u===p.profissional_usuario_id?'profissional':undefined;
  window.enviar=(path,body,token)=>fetch('https://teste.invalid'+path,{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify(body)});
  window.exigirNovoLogin=()=>{};
  window.pedido={id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,status:'aceita'};
  controleSessao.alterar(window.sessaoServicos);
 },{cliente,prof,pedidoId});
 await page.addScriptTag({content:await readFile(new URL('../contratos.js',import.meta.url),'utf8')});
 await page.evaluate(()=>adicionarContratosPedido(elemento('card'),pedido));
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();await consultando;
 await page.evaluate(terceiro=>{
  window.sessaoServicos={usuario:terceiro,token:'token-terceiro'};controleSessao.alterar(window.sessaoServicos);
  limparContratosSessao();elemento('card').replaceChildren();adicionarContratosPedido(elemento('card'),pedido);
 },terceiro);
 liberar();await page.waitForLoadState('networkidle');
 assert.equal(requests,1);assert.equal(await page.getByText('Nenhuma versão de contrato foi registrada para esta solicitação.',{exact:true}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).count(),0);
});

test('criação de rascunho verifica a minuta, valida a soma e reutiliza a chave após resposta incerta',async t=>{
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage();page.setDefaultTimeout(5000);
 const cliente='11111111-1111-4111-8111-111111111111',prof='22222222-2222-4222-8222-222222222222',pedidoId='33333333-3333-4333-8333-333333333333',versaoId='44444444-4444-4444-8444-444444444444';
 const minuta='<img src=x onerror=alert(1)> Minuta fictícia somente para teste automatizado, não é contrato vigente.';
 const minutaHash=createHash('sha256').update(minuta).digest('hex');
 let chamadasCriacao=0,chaveOriginal,contrato;
 await page.route('https://teste.invalid/**',async route=>{
  const req=route.request(),url=new URL(req.url()),path=url.pathname;
  if(req.method()==='GET'){
   if(path==='/contratos-core.js')return route.fulfill({contentType:'text/javascript',body:await readFile(new URL('../contratos-core.js',import.meta.url),'utf8')});
   return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><article id="card"></article></body></html>'});
  }
  assert.equal(req.headers().authorization,'Bearer token-cliente-ficticio');
  assert.equal(req.headers().apikey,'chave-publicavel-ficticia');
  const dados=req.postDataJSON();
  if(path.endsWith('/listar_minutas_contrato_rascunho')){
   assert.deepEqual(dados,{p_solicitacao_id:pedidoId});
   return route.fulfill({json:{minutas:[{versao:'ensaio-browser-v1',texto_integral:minuta,hash_sha256:minutaHash}]}});
  }
  if(path.endsWith('/criar_contrato_rascunho')){
   chamadasCriacao++;
   assert.equal(dados.p_snapshot.formato,'trampofacil.contrato-rascunho.v1');
   assert.equal(dados.p_snapshot.versao_minuta,'ensaio-browser-v1');
   assert.equal(dados.p_snapshot.total_centavos,12500);
   assert.equal(dados.p_snapshot.mao_obra_centavos+dados.p_snapshot.materiais_centavos,12500);
   if(chamadasCriacao===1){chaveOriginal=dados.p_operacao_id;return route.abort('failed');}
   assert.equal(dados.p_operacao_id,chaveOriginal,'repetição da criação mantém a chave idempotente');
   const conteudo=JSON.stringify(dados.p_snapshot);
   const hash=createHash('sha256').update(conteudo).digest('hex');
   contrato={id:versaoId,solicitacao_id:pedidoId,revisao:1,anterior_id:null,revisao_anterior:null,
    orcamento_em:'2026-12-01T12:00:00Z',snapshot:dados.p_snapshot,conteudo_serializado:conteudo,hash_sha256:hash,
    minuta_versao:'ensaio-browser-v1',minuta_hash_sha256:minutaHash,minuta_texto_integral:minuta,
    autor_usuario_id:cliente,criado_em:'2026-12-02T12:00:00Z',aceites:[]};
   return route.fulfill({json:{repetido:true,contrato}});
  }
  if(path.endsWith('/consultar_contratos_rascunho'))
   return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[contrato],tem_mais:false}});
  throw new Error('RPC inesperada: '+path);
 });
 await page.goto('https://teste.invalid/fixture');
 await page.addScriptTag({content:await readFile(new URL('../sessao.js',import.meta.url),'utf8')});
 await page.evaluate(({cliente,prof,pedidoId})=>{
  window.sessaoServicos={usuario:cliente,token:'token-cliente-ficticio'};window.ocupado=false;
  window.elemento=id=>document.getElementById(id);
  window.texto=(tag,valor)=>{const n=document.createElement(tag);n.textContent=valor;return n;};
  window.botaoAcao=(valor,fn)=>{const b=window.texto('button',valor);b.type='button';b.addEventListener('click',fn);return b;};
  window.papelNaContratacao=(p,u)=>u===p.cliente_usuario_id?'cliente':u===p.profissional_usuario_id?'profissional':undefined;
  window.enviar=(path,body,token)=>fetch('https://teste.invalid'+path,{method:'POST',headers:{apikey:'chave-publicavel-ficticia',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  window.exigirNovoLogin=()=>{throw new Error('Sessão expirada');};
  window.pedido={id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,status:'aceita',valor_centavos:12500,titulo:'Pintura',descricao:'Pintura de ambiente interno'};
  controleSessao.alterar(window.sessaoServicos);
 },{cliente,prof,pedidoId});
 await page.addScriptTag({content:await readFile(new URL('../contratos.js',import.meta.url),'utf8')});
 await page.evaluate(()=>adicionarContratosPedido(elemento('card'),pedido));
 await page.getByText('Preparar rascunho de contrato',{exact:true}).click();
 await page.getByRole('button',{name:'Verificar minutas confiáveis',exact:true}).click();
 await page.getByLabel('Minuta confiável').selectOption('ensaio-browser-v1');
 await page.getByText(minuta,{exact:true}).waitFor();
 assert.equal(await page.locator('img').count(),0,'texto da minuta é tratado como texto, não HTML');
 await page.getByLabel('Mão de obra (centavos)').fill('9000');
 await page.getByLabel('Materiais (centavos)').fill('3500');
 await page.getByLabel('Início previsto').fill('2026-12-04');
 await page.getByLabel('Fim previsto').fill('2026-12-05');
 await page.getByLabel('Li a minuta integral e desejo criar somente um rascunho para revisão.').check();
 const criar=page.getByRole('button',{name:'Criar rascunho',exact:true});
 await criar.click();await page.getByText('O rascunho pode ter sido registrado; uma repetição com os mesmos dados reutiliza a chave idempotente.',{exact:true}).waitFor();
 assert.equal(chamadasCriacao,1);
 // Recarrega depois da resposta incerta e recria o mesmo rascunho sem dados persistidos.
 await page.reload();
 await page.addScriptTag({content:await readFile(new URL('../sessao.js',import.meta.url),'utf8')});
 await page.evaluate(({cliente,prof,pedidoId})=>{
  window.sessaoServicos={usuario:cliente,token:'token-cliente-ficticio'};window.ocupado=false;
  window.elemento=id=>document.getElementById(id);
  window.texto=(tag,valor)=>{const n=document.createElement(tag);n.textContent=valor;return n;};
  window.botaoAcao=(valor,fn)=>{const b=window.texto('button',valor);b.type='button';b.addEventListener('click',fn);return b;};
  window.papelNaContratacao=(p,u)=>u===p.cliente_usuario_id?'cliente':u===p.profissional_usuario_id?'profissional':undefined;
  window.enviar=(path,body,token)=>fetch('https://teste.invalid'+path,{method:'POST',headers:{apikey:'chave-publicavel-ficticia',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  window.exigirNovoLogin=()=>{throw new Error('Sessão expirada');};
  window.pedido={id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,status:'aceita',valor_centavos:12500,titulo:'Pintura',descricao:'Pintura de ambiente interno'};
  controleSessao.alterar(window.sessaoServicos);
 },{cliente,prof,pedidoId});
 await page.addScriptTag({content:await readFile(new URL('../contratos.js',import.meta.url),'utf8')});
 await page.evaluate(()=>adicionarContratosPedido(elemento('card'),pedido));
 await page.getByText('Preparar rascunho de contrato',{exact:true}).click();
 await page.getByRole('button',{name:'Verificar minutas confiáveis',exact:true}).click();
 await page.getByLabel('Minuta confiável').selectOption('ensaio-browser-v1');
 await page.getByText(minuta,{exact:true}).waitFor();
 await page.getByLabel('Mão de obra (centavos)').fill('9000');
 await page.getByLabel('Materiais (centavos)').fill('3500');
 await page.getByLabel('Início previsto').fill('2026-12-04');
 await page.getByLabel('Fim previsto').fill('2026-12-05');
 await page.getByLabel('Li a minuta integral e desejo criar somente um rascunho para revisão.').check();
 await page.getByRole('button',{name:'Criar rascunho',exact:true}).click();
 await page.getByText('Versão 1 · mais recente',{exact:true}).waitFor();
 assert.equal(chamadasCriacao,2);
 assert.equal(await page.getByRole('button',{name:'Confirmar meu aceite',exact:true}).count(),1,'criar rascunho não implica aceite');
});

test('histórico contratual pagina em ordem e rejeita revisão repetida ou fora do cursor',async t=>{
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage();page.setDefaultTimeout(5000);
 const cliente='11111111-1111-4111-8111-111111111111',prof='22222222-2222-4222-8222-222222222222',pedidoId='33333333-3333-4333-8333-333333333333';
 const snapshot={formato:'trampofacil.contrato-rascunho.v1',solicitacao_id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,versao_minuta:'ensaio-v1',escopo:'Serviço de teste do histórico contratual.',materiais_descricao:'Materiais fornecidos pelo cliente.',mao_obra_centavos:10000,materiais_centavos:2500,total_centavos:12500,inicio_previsto:'2026-12-03',fim_previsto:'2026-12-05',condicoes:'Condições fictícias para teste da paginação.'};
 const conteudo=JSON.stringify(snapshot),hash=createHash('sha256').update(conteudo).digest('hex');
 const minuta='Minuta fictícia de teste para verificar a paginação do histórico contratual.';
 const minutaHash=createHash('sha256').update(minuta).digest('hex');
 const versao=(id,revisao,anterior_id,revisao_anterior,criado_em)=>({id,solicitacao_id:pedidoId,revisao,anterior_id,revisao_anterior,orcamento_em:'2026-12-01T12:00:00Z',snapshot,conteudo_serializado:conteudo,hash_sha256:hash,minuta_versao:'ensaio-v1',minuta_hash_sha256:minutaHash,minuta_texto_integral:minuta,autor_usuario_id:cliente,criado_em,aceites:[]});
 const idNova='44444444-4444-4444-8444-444444444444',idAntiga='55555555-5555-4555-8555-555555555555',idFalsa='66666666-6666-4666-8666-666666666666';
 const antiga=versao(idAntiga,1,null,null,'2026-12-02T11:00:00Z');
 const nova=versao(idNova,2,idAntiga,1,'2026-12-02T12:00:00Z');
 const falsaMesmoNumero=versao(idFalsa,2,null,null,'2026-12-02T11:30:00Z');
 let modo='normal',cursorRecebido;
 await page.route('https://teste.invalid/**',async route=>{
  const req=route.request(),path=new URL(req.url()).pathname;
  if(req.method()==='GET')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><article id="card"></article></body></html>'});
  const dados=req.postDataJSON();
  assert.equal(req.headers().authorization,'Bearer token-cliente-ficticio');
  if(path!=='/rest/v1/rpc/consultar_contratos_rascunho')throw new Error('RPC inesperada: '+path);
  if(dados.p_antes_revisao===null){
   if(modo==='revisoes-repetidas')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[nova,falsaMesmoNumero],tem_mais:false}});
   return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[nova],tem_mais:true}});
  }
  cursorRecebido=dados.p_antes_revisao;
  if(modo==='fora-do-cursor')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[falsaMesmoNumero],tem_mais:false}});
  return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[antiga],tem_mais:false}});
 });
 await page.goto('https://teste.invalid/fixture');
 await page.addScriptTag({content:await readFile(new URL('../sessao.js',import.meta.url),'utf8')});
 await page.evaluate(({cliente,prof,pedidoId})=>{
  window.sessaoServicos={usuario:cliente,token:'token-cliente-ficticio'};window.ocupado=false;
  window.elemento=id=>document.getElementById(id);
  window.texto=(tag,valor)=>{const n=document.createElement(tag);n.textContent=valor;return n;};
  window.botaoAcao=(valor,fn)=>{const b=window.texto('button',valor);b.type='button';b.addEventListener('click',fn);return b;};
  window.papelNaContratacao=(p,u)=>u===p.cliente_usuario_id?'cliente':u===p.profissional_usuario_id?'profissional':undefined;
  window.enviar=(path,body,token)=>fetch('https://teste.invalid'+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  window.exigirNovoLogin=()=>{throw new Error('Sessão expirada');};
  window.pedido={id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,status:'aceita',valor_centavos:12500,titulo:'Serviço',descricao:'Teste do histórico'};
  controleSessao.alterar(window.sessaoServicos);
 },{cliente,prof,pedidoId});
 await page.addScriptTag({content:await readFile(new URL('../contratos.js',import.meta.url),'utf8')});
 await page.evaluate(()=>adicionarContratosPedido(elemento('card'),pedido));
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Versão 2 · mais recente',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Ver versões anteriores',exact:true}).click();
 await page.getByText('Versão 1',{exact:false}).waitFor();
 assert.equal(cursorRecebido,2,'o cursor usa a menor revisão já exibida');
 assert.equal(await page.getByText('Versão 2 · mais recente',{exact:true}).count(),1);
 assert.equal(await page.getByText('Versão 1',{exact:false}).count(),1);
 modo='fora-do-cursor';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByRole('button',{name:'Ver versões anteriores',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1',{exact:false}).count(),0,'não concatena outra revisão 2 como se fosse anterior');
 modo='revisoes-repetidas';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 2 · mais recente',{exact:true}).count(),0,'página com números de revisão repetidos falha fechada');
});

test('histórico contratual pagina em ordem e rejeita revisão repetida ou fora do cursor',async t=>{
 const browser=await chromium.launch({executablePath:process.env.TRAMPOFACIL_CHROMIUM||'/usr/bin/chromium'});t.after(()=>browser.close());
 const page=await browser.newPage();page.setDefaultTimeout(5000);
 const cliente='11111111-1111-4111-8111-111111111111',prof='22222222-2222-4222-8222-222222222222',pedidoId='33333333-3333-4333-8333-333333333333';
 const snapshot={formato:'trampofacil.contrato-rascunho.v1',solicitacao_id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,versao_minuta:'ensaio-v1',escopo:'Serviço de teste do histórico contratual.',materiais_descricao:'Materiais fornecidos pelo cliente.',mao_obra_centavos:10000,materiais_centavos:2500,total_centavos:12500,inicio_previsto:'2026-12-03',fim_previsto:'2026-12-05',condicoes:'Condições fictícias para teste da paginação.'};
 const conteudo=JSON.stringify(snapshot),hash=createHash('sha256').update(conteudo).digest('hex');
 const minuta='Minuta fictícia de teste para verificar a paginação do histórico contratual.';
 const minutaHash=createHash('sha256').update(minuta).digest('hex');
 const versao=(id,revisao,anterior_id,revisao_anterior,criado_em)=>({id,solicitacao_id:pedidoId,revisao,anterior_id,revisao_anterior,orcamento_em:'2026-12-01T12:00:00Z',snapshot,conteudo_serializado:conteudo,hash_sha256:hash,minuta_versao:'ensaio-v1',minuta_hash_sha256:minutaHash,minuta_texto_integral:minuta,autor_usuario_id:cliente,criado_em,aceites:[]});
 const idNova='44444444-4444-4444-8444-444444444444',idAntiga='55555555-5555-4555-8555-555555555555',idFalsa='66666666-6666-4666-8666-666666666666';
 const antiga=versao(idAntiga,1,null,null,'2026-12-02T11:00:00Z');
 const nova=versao(idNova,2,idAntiga,1,'2026-12-02T12:00:00Z');
 const falsaMesmoNumero=versao(idFalsa,2,idAntiga,1,'2026-12-02T11:30:00Z');
 let modo='normal',cursorRecebido;
 await page.route('https://teste.invalid/**',async route=>{
  const req=route.request(),path=new URL(req.url()).pathname;
  if(req.method()==='GET')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><article id="card"></article></body></html>'});
  const dados=req.postDataJSON();
  assert.equal(req.headers().authorization,'Bearer token-cliente-ficticio');
  if(path!=='/rest/v1/rpc/consultar_contratos_rascunho')throw new Error('RPC inesperada: '+path);
  if(dados.p_antes_revisao===null){
   if(modo==='revisoes-repetidas')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[nova,falsaMesmoNumero],tem_mais:false}});
   if(modo==='pagina-vazia-com-mais')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[],tem_mais:true}});
   if(modo==='terminal-inconsistente')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[falsaMesmoNumero],tem_mais:false}});
   if(modo==='ordem-invertida')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[antiga,nova],tem_mais:false}});
   if(modo==='ligacao-divergente')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[{...nova,anterior_id:idFalsa}],tem_mais:true}});
   return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[nova],tem_mais:true}});
  }
  cursorRecebido=dados.p_antes_revisao;
  if(modo==='fora-do-cursor')return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[falsaMesmoNumero],tem_mais:false}});
  return route.fulfill({json:{solicitacao_id:pedidoId,contratos:[antiga],tem_mais:false}});
 });
 await page.goto('https://teste.invalid/fixture');
 await page.addScriptTag({content:await readFile(new URL('../sessao.js',import.meta.url),'utf8')});
 await page.evaluate(({cliente,prof,pedidoId})=>{
  window.sessaoServicos={usuario:cliente,token:'token-cliente-ficticio'};window.ocupado=false;
  window.elemento=id=>document.getElementById(id);
  window.texto=(tag,valor)=>{const n=document.createElement(tag);n.textContent=valor;return n;};
  window.botaoAcao=(valor,fn)=>{const b=window.texto('button',valor);b.type='button';b.addEventListener('click',fn);return b;};
  window.papelNaContratacao=(p,u)=>u===p.cliente_usuario_id?'cliente':u===p.profissional_usuario_id?'profissional':undefined;
  window.enviar=(path,body,token)=>fetch('https://teste.invalid'+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  window.exigirNovoLogin=()=>{throw new Error('Sessão expirada');};
  window.pedido={id:pedidoId,cliente_usuario_id:cliente,profissional_usuario_id:prof,status:'aceita',valor_centavos:12500,titulo:'Serviço',descricao:'Teste do histórico'};
  controleSessao.alterar(window.sessaoServicos);
 },{cliente,prof,pedidoId});
 await page.addScriptTag({content:await readFile(new URL('../contratos.js',import.meta.url),'utf8')});
 await page.evaluate(()=>adicionarContratosPedido(elemento('card'),pedido));
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Versão 2 · mais recente',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Ver versões anteriores',exact:true}).click();
 await page.getByText('Versão 1',{exact:false}).waitFor();
 assert.equal(cursorRecebido,2,'o cursor usa a menor revisão já exibida');
 assert.equal(await page.getByText('Versão 2 · mais recente',{exact:true}).count(),1);
 assert.equal(await page.getByText('Versão 1',{exact:false}).count(),1);
 modo='fora-do-cursor';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByRole('button',{name:'Ver versões anteriores',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1',{exact:false}).count(),0,'não concatena outra revisão 2 como se fosse anterior');
 modo='revisoes-repetidas';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 2 · mais recente',{exact:true}).count(),0,'página com números de revisão repetidos falha fechada');
 modo='ordem-invertida';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1',{exact:false}).count(),0,'página em ordem crescente é rejeitada');
 modo='pagina-vazia-com-mais';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 2 · mais recente',{exact:true}).count(),0,'tem_mais não aceita página vazia');
 modo='terminal-inconsistente';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 2 · mais recente',{exact:true}).count(),0,'a última página precisa terminar na revisão inicial');
 modo='ligacao-divergente';
 await page.getByRole('button',{name:'Ver contrato e aceites',exact:true}).click();
 await page.getByRole('button',{name:'Ver versões anteriores',exact:true}).click();
 await page.getByText('Não foi possível consultar as versões e os aceites. Tente novamente.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Versão 1',{exact:false}).count(),0,'a ligação entre páginas deve corresponder ao predecessor registrado');
});
