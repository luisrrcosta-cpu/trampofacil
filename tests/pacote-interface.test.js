import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {mkdir, mkdtemp, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';

const script = fileURLToPath(new URL('../scripts/preparar-interface.mjs', import.meta.url));
const gerar = pasta => promisify(execFile)(process.execPath, [script, pasta]);

async function listar(pasta, prefixo = '') {
  const arquivos = [];
  for (const item of await readdir(pasta, {withFileTypes: true})) {
    const caminho = prefixo + item.name;
    if (item.isDirectory()) arquivos.push(...await listar(join(pasta, item.name), caminho + '/'));
    else arquivos.push(caminho);
  }
  return arquivos;
}

test('pacote novo contém só os arquivos declarados da interface', async t => {
  const raiz = await mkdtemp(join(tmpdir(), 'tf-pacote-interface-'));
  t.after(() => rm(raiz, {recursive: true, force: true}));
  const pasta = join(raiz, 'previa');
  const {files} = JSON.parse((await gerar(pasta)).stdout);
  assert.equal(new Set(files).size, files.length);
  assert.deepEqual((await listar(pasta)).sort(), files.sort());
  for (const nome of ['index.html', 'painel-central.html', 'assets/logo-interface.webp']) {
    assert.ok(files.includes(nome), nome);
  }
  for (const nome of files) {
    assert.doesNotMatch(nome, /(?:^|\/)(?:tests|scripts|docs|server|supabase)\/|[.]sql$/);
  }
  assert.equal(files.some(nome => nome.includes('conciliacao-mista')), false);
  assert.doesNotMatch(await readFile(join(pasta, 'config.js'), 'utf8'), /centralCadastroIdempotente|centralAcompanhamento/);
});

test('saída com sobras é recusada sem alterar nem apagar o que já existe', async t => {
  const pasta = await mkdtemp(join(tmpdir(), 'tf-previa-ocupada-'));
  t.after(() => rm(pasta, {recursive: true, force: true}));
  await mkdir(join(pasta, 'rascunhos'));
  await writeFile(join(pasta, 'rascunhos', 'notas.txt'), 'rascunho anterior');
  await assert.rejects(gerar(pasta), /pasta de saída nova ou vazia/);
  assert.deepEqual(await listar(pasta), ['rascunhos/notas.txt']);
  assert.equal(await readFile(join(pasta, 'rascunhos', 'notas.txt'), 'utf8'), 'rascunho anterior');
});

test('pasta criada antecipadamente, mas vazia, ainda pode ser usada', async t => {
  const pasta = await mkdtemp(join(tmpdir(), 'tf-previa-vazia-'));
  t.after(() => rm(pasta, {recursive: true, force: true}));
  await gerar(pasta);
  assert.ok((await listar(pasta)).includes('index.html'));
});
