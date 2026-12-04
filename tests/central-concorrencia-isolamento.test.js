import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const script=new URL('../scripts/testar-concorrencia-central-pg.mjs',import.meta.url);
for(const [nome,url] of [
 ['configuração ausente',''],
 ['banco hospedado','postgres://teste:teste@projeto.supabase.co/trampofacil_central_test'],
 ['banco local incorreto','postgres://teste:teste@127.0.0.1/postgres'],
 ['parâmetros de conexão','postgres://teste:teste@127.0.0.1/trampofacil_central_test?host=outro'],
 ['fragmento','postgres://teste:teste@localhost/trampofacil_central_test#outro'],
])test('concorrência central recusa '+nome+' antes de conectar',()=>{
 const r=spawnSync(process.execPath,[script.pathname],{encoding:'utf8',env:{...process.env,TRAMPOFACIL_CENTRAL_TEST_URL:url},timeout:5000});
 assert.equal(r.status,1);assert.match(r.stderr,/Somente banco descartável da central em loopback/);
 assert.doesNotMatch(r.stderr,/ERR_MODULE_NOT_FOUND|ECONNREFUSED/);
});
