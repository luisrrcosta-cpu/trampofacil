import test from 'node:test';
import assert from 'node:assert/strict';
import {renderizarFilaCentral,limparPainelCentral} from '../painel-central-render.js';
function elemento(){return {hidden:true,textContent:'',children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]}}}
test('painel apresenta texto literal e limpa dados ao perder acesso',()=>{
 const ids=['chamados-central','indicadores-central','fila-central','paginacao-central','total-central','urgentes-central','aguardando-central','espera-central','status-central'];
 const nodes=Object.fromEntries(ids.map(id=>[id,elemento()]));
 const doc={getElementById:id=>nodes[id],createElement:()=>elemento()};
 const bairro='<img src=x onerror=alert(1)>';
 renderizarFilaCentral(doc,[{estado:'novo',urgencia:'urgente',categoria:'eletricista',bairro,criado_em:'2026-12-03T11:30:00Z'}],Date.parse('2026-12-03T12:00:00Z'));
 assert.equal(nodes['chamados-central'].children[0].children[2].textContent,bairro);
 assert.equal(nodes['espera-central'].textContent,'30 min');
 assert.equal(nodes['fila-central'].hidden,false);
 limparPainelCentral(doc);
 assert.equal(nodes['chamados-central'].children.length,0);
 assert.equal(nodes['fila-central'].hidden,true);
 assert.equal(nodes['indicadores-central'].hidden,true);
 assert.equal(nodes['total-central'].textContent,'—');
 renderizarFilaCentral(doc,[]);
 assert.equal(nodes['fila-central'].hidden,true);
 assert.equal(nodes['total-central'].textContent,'0');
});
