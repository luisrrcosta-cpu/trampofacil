import assert from 'node:assert/strict';
import { once } from 'node:events';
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
  const arquivos = new Set();
  for (const caminho of ['/', '/comparar-planos.html']) {
    const resposta = await fetch(base + caminho);
    assert.equal(resposta.status, 200);
    assert.match(resposta.headers.get('content-type'), /text\/html/);
    assert.match(resposta.headers.get('content-security-policy'), /connect-src 'none'/);
    const html = await resposta.text();
    for (const [, ref] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      const url = new URL(ref, resposta.url);
      if (url.origin === base && !url.hash) arquivos.add(url.href);
    }
  }
  const js = await fetch(base + '/comparar-planos-ui.js');
  for (const [, ref] of (await js.text()).matchAll(/from ['"](\.\/[^'"]+)['"]/g)) {
    arquivos.add(new URL(ref, js.url).href);
  }
  assert.ok(arquivos.size > 20);
  for (const url of arquivos) {
    const resposta = await fetch(url, { method: 'HEAD' });
    assert.equal(resposta.status, 200, url);
    assert.equal(await resposta.text(), '');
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
