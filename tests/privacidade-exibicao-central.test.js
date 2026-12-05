import test from 'node:test';
import assert from 'node:assert/strict';
import {bairroSeguroParaExibicao} from '../triagem-central.js';
import {renderizarFilaCentral} from '../painel-central-render.js';
import {conectarAcompanhamentoCentral} from '../painel-central-acompanhamento.js';

const origem='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const id='a1b2c3d4-1234-4abc-8123-123456789abc';
const bairroComContato='Centro teste@exemplo.invalid';
const registro=Object.freeze({id,categoria:'chaveiro',urgencia:'urgente',estado:'novo',bairro:bairroComContato,criado_em:'2026-12-04T12:00:00Z'});
function prepararDoc() {
  const elementos=new Map(), campo={value:'',focus(){}}, botao={disabled:false};
  const criar=()=>({value:'',textContent:'',children:[],get childElementCount(){return this.children.length;},append(...filhos){this.children.push(...filhos);},replaceChildren(){this.children=[];},addEventListener(){},elements:{namedItem:()=>campo},querySelector:()=>botao,reset(){campo.value='';}});
  return {getElementById(id){if(!elementos.has(id))elementos.set(id,criar());return elementos.get(id);},createElement:criar};
}
test('somente bairros compatíveis com a triagem atual aparecem sem máscara',()=>{
  for(const bairro of ['Centro teste@exemplo.invalid','Rua do Teste, 10','01000-000',null,'']) {
    assert.equal(bairroSeguroParaExibicao(bairro),'Bairro não exibido');
  }
  assert.equal(bairroSeguroParaExibicao(' Vila 7 '),'Vila 7');
});
test('fila preserva o chamado urgente e omite contato no campo bairro',()=>{
  const doc=prepararDoc();
  renderizarFilaCentral(doc,[registro,{...registro,bairro:'Vila 7',urgencia:'programado'}]);
  const linhas=doc.getElementById('chamados-central').children;
  assert.equal(linhas.length,2);
  assert.equal(linhas[0].children[2].textContent,'Bairro não exibido');
  assert.equal(linhas[1].children[2].textContent,'Vila 7');
  assert.equal(doc.getElementById('urgentes-central').textContent,'1');
  assert.equal(registro.bairro,bairroComContato);
});
test('busca por protocolo apresenta a ação de atender sem expor contato antigo',async()=>{
  const doc=prepararDoc(),sessao={};
  const config={centralAcompanhamento:true,ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',autenticacaoPronta:true,chavePublicavel:'sb_publishable_teste'};
  const ctrl=conectarAcompanhamentoCentral(doc,{requisitar:fn=>fn('ficticio')},config,()=>origem,async (_url,opts)=>{
    assert.deepEqual(JSON.parse(opts.body),{p_id:id});
    return {ok:true,json:async()=>[registro]};
  });
  ctrl.trocarSessao(sessao);
  ctrl.autorizarFila(sessao,true);
  await ctrl.abrirProtocolo(id);
  const [card]=doc.getElementById('resultado-protocolo-central').children;
  assert.equal(card.children[0].textContent,'Chaveiro · Bairro não exibido');
  assert.ok(card.children.some(no=>no.textContent==='Iniciar busca de profissional'));
});
