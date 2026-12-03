import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../triagem-central.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../triagem-central-ui.js',import.meta.url),'utf8');
test('formulário bloqueia envio externo e carrega módulo local',()=>{
 assert.match(html,/form-action 'none'/);
 assert.match(html,/default-src 'none'/);
 assert.match(html,/src="\.\/triagem-central-ui\.js"/);
 assert.match(js,/event\.preventDefault\(\)/);
});
test('interface usa texto e não HTML dinâmico nem persistência',()=>{
 assert.match(js,/resultado\.textContent/);
 assert.doesNotMatch(js,/innerHTML|localStorage|sessionStorage|fetch\s*\(/);
 assert.match(html,/Encaminhamento pelo WhatsApp ainda indisponível/);
});
