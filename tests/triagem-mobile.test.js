import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { criarPreviaLocal } from '../scripts/previa-local.mjs';

test('a prévia local entrega a triagem móvel e exige uma escolha de urgência', async t => {
  const servidor = criarPreviaLocal().listen(0,'127.0.0.1');
  await once(servidor,'listening');
  t.after(() => { servidor.close(); servidor.closeAllConnections(); });
  const origem = 'http://127.0.0.1:' + servidor.address().port;
  const pagina = await fetch(origem+'/triagem-central.html');
  assert.equal(pagina.status,200);
  assert.match(pagina.headers.get('content-security-policy'),/connect-src 'none'/);
  const html = await pagina.text();
  assert.match(html,/<meta name="viewport" content="width=device-width,initial-scale=1">/);
  assert.match(html,/<select id="urgencia" required[^>]*>\s*<option value="" selected disabled>/);
  assert.match(html,/<option value="programado">Pode ser agendado<\/option>/);
  assert.match(html,/<option value="urgente">Preciso o quanto antes<\/option>/);
  assert.match(html,/<p id="resultado" role="status" aria-atomic="true">/);
  assert.match(html,/<a id="link-whatsapp"[^>]* hidden[^>]*>/);
  const caminho = html.match(/<link rel="stylesheet" href="\.([^"]+)">/)?.[1];
  assert.equal(caminho,'/triagem-central.css');
  const css = await fetch(origem+caminho);
  assert.equal(css.status,200);
  assert.match(css.headers.get('content-type'),/^text\/css/);
  assert.match(await css.text(),/min-height: 44px/);
  const tentativa = await fetch(origem+'/triagem-central.html',{method:'POST'});
  assert.equal(tentativa.status,405);
  await tentativa.text();
});

test('a folha de estilos nova entra no pacote estático', async () => {
  const pacote=await readFile(new URL('../scripts/preparar-interface.mjs',import.meta.url),'utf8');
  assert.match(pacote,/'triagem-central\.css'/);
});
