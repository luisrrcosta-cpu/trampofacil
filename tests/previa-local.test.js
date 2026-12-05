import assert from 'node:assert/strict';
import { once } from 'node:events';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import http from 'node:http';
import { test } from 'node:test';
import { criarPreviaLocal } from '../scripts/previa-local.mjs';

async function iniciar(t) {
  const servidor = criarPreviaLocal().listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  t.after(() => { servidor.close(); servidor.closeAllConnections(); });
  return 'http://127.0.0.1:' + servidor.address().port;
}

test('prévia local entrega o aplicativo e os arquivos que suas páginas referenciam', async t => {
  const base = await iniciar(t);
  const vistos = new Set();
  const caminhos = ['/', '/comparar-planos.html','/triagem-central.html','/triagem-empresarial.html','/verificar-contrato.html'];
  const somenteConectado = new Set(['/painel-central-cliente.js','/painel-central-controlador.js',
    '/painel-central-cadastro.js','/painel-central-acompanhamento.js']);
  for (let i=0; i<caminhos.length; i++) {
    const url = new URL(caminhos[i],base);
    if (url.origin!==base || url.hash || vistos.has(url.pathname)) continue;
    vistos.add(url.pathname);
    const resposta=await fetch(url);
    assert.equal(resposta.status,200,url.pathname);
    assert.match(resposta.headers.get('content-security-policy'),/connect-src 'none'/);
    if (url.pathname.endsWith('.webp')) {
      const img=Buffer.from(await resposta.arrayBuffer());
      assert.equal(img.subarray(8,12).toString(),'WEBP');
      if (url.pathname==='/assets/logo-interface.webp') assert.ok(img.length<=64*1024,'a logo da interface deve ser leve');
      continue;
    }
    const conteudo=await resposta.text();
    if (url.pathname==='/' || url.pathname.endsWith('.html')) {
      assert.match(resposta.headers.get('content-type'),/text\/html/);
      for (const [,ref] of conteudo.matchAll(/\b(?:src|href)="([^"]+)"/g)) caminhos.push(new URL(ref,url).href);
    } else if (url.pathname.endsWith('.js')) {
      assert.match(resposta.headers.get('content-type'),/text\/javascript/);
      for (const [,ref] of conteudo.matchAll(/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"](\.\/[^'"]+)['"]/g)) {
        const importado=new URL(ref,url);
        if (url.pathname==='/painel-central-integracao.js' && somenteConectado.has(importado.pathname)) continue;
        caminhos.push(importado.href);
      }
    } else {
      assert.match(resposta.headers.get('content-type'),/text\/css/);
    }
  }
  for (const esperado of ['/contratos-core.js','/foto-imagem.js','/contratos-verificacao.js','/triagem-empresarial.js','/assets/logo-interface.webp']) {
    assert.ok(vistos.has(esperado),esperado);
  }
  assert.ok(vistos.size > 30);
  for (const caminho of somenteConectado) {
    const resposta=await fetch(base+caminho,{method:'HEAD'});
    assert.equal(resposta.status,404,caminho);
    assert.equal(await resposta.text(),'');
  }
});

test('prévia local nunca fornece a configuração conectada e só aceita leitura', async t => {
  const base = await iniciar(t);
  const config = await fetch(base + '/config.js?teste=1');
  assert.equal(config.status, 200);
  assert.equal(await config.text(), 'window.TRAMPOFACIL_SUPABASE = null;\n');
  for (const caminho of ['/.git/config', '/package.json', '/docs/STATUS-ATUAL-TRAMPOFACIL.md']) {
    assert.equal((await fetch(base + caminho)).status, 404, caminho);
  }
  const escrita = await fetch(base + '/config.js', { method: 'POST' });
  assert.equal(escrita.status, 405);
  assert.equal(escrita.headers.get('allow'), 'GET, HEAD');
});

test('prévia local recusa um endereço de host diferente do loopback configurado', async t => {
  const base = await iniciar(t);
  const status = await new Promise((resolve, reject) => {
    http.get(base + '/', { headers: { Host: 'outro.example' } }, res => {
      res.resume();
      resolve(res.statusCode);
    }).on('error', reject);
  });
  assert.equal(status, 421);
});

test('pacote estático inclui os módulos de contrato e foto carregados sob demanda', async t => {
  const destino=await mkdtemp(join(tmpdir(),'trampofacil-interface-'));
  t.after(()=>rm(destino,{recursive:true,force:true}));
  const script=fileURLToPath(new URL('../scripts/preparar-interface.mjs',import.meta.url));
  const {stdout}=await promisify(execFile)(process.execPath,[script,destino]);
  const manifesto=JSON.parse(stdout);
  for (const arquivo of ['verificar-contrato.html','contratos-verificacao.js','contratos-core.js','foto-imagem.js','triagem-empresarial.js','assets/logo-interface.webp']) {
    assert.ok(manifesto.files.includes(arquivo),arquivo);
    const original=await readFile(new URL('../'+arquivo,import.meta.url));
    const empacotado=await readFile(join(destino,arquivo));
    assert.deepEqual(empacotado,original,arquivo);
  }
});
