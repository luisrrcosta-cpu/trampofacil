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
 pendentes[1].resolve([{estado:'novo',bairro:'Vila 7'}]);await b;
 pendentes[0].resolve([{estado:'novo',bairro:'Centro'}]);await a;
 assert.equal(nodes['chamados-central'].children[0].children[2].textContent,'Vila 7');
 const p=c.carregar();c.trocarSessao(null);pendentes[2].resolve([{estado:'novo',bairro:'Vila 7'}]);await p;
 assert.equal(nodes['chamados-central'].children.length,0);
 assert.equal(nodes['fila-central'].hidden,true);
 c.trocarSessao('C');const f=c.carregar();pendentes[3].reject(new Error('403'));await f;
 assert.equal(nodes['indicadores-central'].hidden,true);
 assert.match(nodes['status-central'].textContent,/acesso negado/);
});


function painel(){
 const ids=['chamados-central','indicadores-central','fila-central','paginacao-central','total-central','urgentes-central','aguardando-central','espera-central','status-central','anterior-fila-central','proxima-fila-central','pagina-fila-central'];
 const nodes=Object.fromEntries(ids.map(id=>[id,elemento()]));
 return {nodes,doc:{getElementById:id=>nodes[id],createElement:()=>elemento()}};
}
const linhas=n=>Array.from({length:n},(_,i)=>({estado:'novo',bairro:'Bairro '+i,urgencia:'urgente'}));
test('paginação mostra vinte linhas e indicadores sem incluir sentinela; navegação e limite são explícitos',async()=>{
 const {nodes,doc}=painel(),paginas=[];
 const c=criarControladorCentral(doc,async(s,p)=>{paginas.push(p);return p===1?linhas(3):linhas(21);});
 c.trocarSessao('A');await c.carregar();
 assert.equal(nodes['chamados-central'].children.length,20);assert.equal(nodes['total-central'].textContent,'20');
 assert.equal(nodes['urgentes-central'].textContent,'20');assert.equal(nodes['pagina-fila-central'].textContent,'Página 1');
 assert.equal(nodes['anterior-fila-central'].disabled,true);assert.equal(nodes['proxima-fila-central'].disabled,false);
 await c.proxima();assert.equal(nodes['chamados-central'].children.length,3);
 assert.equal(nodes['pagina-fila-central'].textContent,'Página 2');assert.equal(nodes['proxima-fila-central'].disabled,true);
 await c.proxima();assert.deepEqual(paginas,[0,1]);
 await c.anterior();assert.equal(nodes['pagina-fila-central'].textContent,'Página 1');
 await c.carregar(500);assert.equal(nodes['proxima-fila-central'].disabled,true);assert.match(nodes['status-central'].textContent,/Limite/);
 await c.carregar();assert.equal(paginas.at(-1),0);
});
test('paginação pendente e falhas não restauram dados, botões ou página da conta anterior',async()=>{
 const {nodes,doc}=painel();let resolver,aguardar=false,negar=false;const paginas=[];
 const c=criarControladorCentral(doc,(s,p)=>{paginas.push([s,p]);if(negar)return Promise.reject(new Error('403'));return aguardar?new Promise(r=>resolver=r):Promise.resolve(linhas(21));});
 c.trocarSessao('A');await c.carregar();aguardar=true;
 const antiga=c.proxima();assert.equal(nodes['proxima-fila-central'].disabled,true);assert.equal(nodes['chamados-central'].children.length,0);
 c.trocarSessao('B');resolver(linhas(21));await antiga;
 assert.equal(nodes['chamados-central'].children.length,0);assert.equal(nodes['paginacao-central'].hidden,true);
 aguardar=false;await c.carregar();assert.deepEqual(paginas.at(-1),['B',0]);
 negar=true;await c.proxima();assert.equal(nodes['chamados-central'].children.length,0);assert.equal(nodes['paginacao-central'].hidden,true);
 assert.equal(nodes['anterior-fila-central'].disabled,true);assert.equal(nodes['proxima-fila-central'].disabled,true);
 c.trocarSessao(null);const n=paginas.length;await c.proxima();await c.anterior();assert.equal(paginas.length,n);
});
