import test from 'node:test';
import assert from 'node:assert/strict';
import {criarControladorCentral} from '../painel-central-controlador.js';
function elemento(){return {hidden:true,textContent:'',children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]}}}
test('controlador descarta respostas antigas e limpa painel em falhas',async()=>{
 const ids=['chamados-central','indicadores-central','fila-central','paginacao-central','total-central','urgentes-central','aguardando-central','espera-central','status-central'];
 const nodes=Object.fromEntries(ids.map(id=>[id,elemento()]));
 const doc={getElementById:id=>nodes[id],createElement:()=>elemento()};
 const pendentes=[];
 const c=criarControladorCentral(doc,s=>new Promise((resolve,reject)=>pendentes.push({s,resolve,reject})));
 await c.carregar();assert.equal(pendentes.length,0);
 c.trocarSessao('A');const a=c.carregar();
 c.trocarSessao('B');const b=c.carregar();
 pendentes[1].resolve([{estado:'novo',bairro:'B'}]);await b;
 pendentes[0].resolve([{estado:'novo',bairro:'A'}]);await a;
 assert.equal(nodes['chamados-central'].children[0].children[2].textContent,'B');
 const p=c.carregar();c.trocarSessao(null);pendentes[2].resolve([{estado:'novo',bairro:'B'}]);await p;
 assert.equal(nodes['chamados-central'].children.length,0);
 assert.equal(nodes['fila-central'].hidden,true);
 c.trocarSessao('C');const f=c.carregar();pendentes[3].reject(new Error('403'));await f;
 assert.equal(nodes['indicadores-central'].hidden,true);
 assert.match(nodes['status-central'].textContent,/acesso negado/);
});
