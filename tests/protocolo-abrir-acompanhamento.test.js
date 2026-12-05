import test from 'node:test';
import assert from 'node:assert/strict';
import {conectarAcompanhamentoCentral} from '../painel-central-acompanhamento.js';

const id='12345678-1abc-4def-8123-123456789abc';
const outroId='87654321-1abc-4def-8123-123456789abc';
const origem='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
function preparar(fetcher) {
  const mapa=new Map(), campo={value:'',focus(){this.focado=true;}}, submit={disabled:false};
  function no() { const escutas=new Map();
    return {value:'',textContent:'',children:[], get childElementCount(){return this.children.length;},
      replaceChildren(){this.children=[];}, append(...nos){this.children.push(...nos);},
      addEventListener:(e,f)=>escutas.set(e,f), acionar:e=>escutas.get(e)({preventDefault(){}}),
      elements:{namedItem:()=>campo},querySelector:()=>submit,reset(){campo.value='';}};
  }
  const el=k=>{ if(!mapa.has(k))mapa.set(k,no()); return mapa.get(k); };
  const config={centralAcompanhamento:true,ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',
    autenticacaoPronta:true,chavePublicavel:'sb_publishable_teste'};
  const ctrl=conectarAcompanhamentoCentral({getElementById:el,createElement:no},{requisitar:fn=>fn('ficticio')},config,()=>origem,fetcher);
  const sessao={};
  ctrl.trocarSessao(sessao);
  const autorizar=()=>ctrl.autorizarFila(sessao,true);
  return {ctrl,autorizar,el,campo,submit};
}
const chamado=(protocolo,estado='concluido')=>({id:protocolo,urgencia:'urgente',bairro:'Centro',categoria:'chaveiro',estado,criado_em:'2026-12-05T12:00:00Z'});
const retorno=(protocolo,estado)=>({ok:true,json:async()=>[chamado(protocolo,estado)]});

test('atalho consulta exatamente o código, só após autorização, e encontra chamado encerrado',async()=>{
  const chamadas=[];
  const p=preparar(async (url,opts)=>{chamadas.push([url,JSON.parse(opts.body)]);return retorno(id);});
  await p.ctrl.abrirProtocolo(id);
  p.autorizar();
  await p.ctrl.abrirProtocolo('incompleto');
  assert.deepEqual(chamadas,[]);
  await p.ctrl.abrirProtocolo(id.toUpperCase());
  assert.equal(p.campo.value,id);
  assert.equal(p.campo.focado,true);
  assert.equal(chamadas.length,1);
  assert.ok(chamadas[0][0].endsWith('/central_consultar_protocolo'));
  assert.deepEqual(chamadas[0][1],{p_id:id});
  assert.equal(p.el('status-protocolo-central').textContent,'Chamado encontrado.');
  assert.match(p.el('resultado-protocolo-central').children[0].children[1].textContent,/Concluído/);
});

test('cliques repetidos não duplicam busca e resposta antiga não substitui a atual',async()=>{
  const pendentes=[];
  const p=preparar((url,opts)=>new Promise(resolve=>pendentes.push({resolve,solicitado:JSON.parse(opts.body).p_id})));
  p.autorizar();
  const antiga=p.ctrl.abrirProtocolo(id);
  await p.ctrl.abrirProtocolo(id);
  assert.equal(pendentes.length,1);
  const atual=p.ctrl.abrirProtocolo(outroId);
  assert.deepEqual(pendentes.map(x=>x.solicitado),[id,outroId]);
  pendentes[1].resolve(retorno(outroId,'em_atendimento'));
  await atual;
  pendentes[0].resolve(retorno(id));
  await antiga;
  const cards=p.el('resultado-protocolo-central').children;
  assert.equal(cards.length,1);
  assert.match(cards[0].children[2].textContent,new RegExp(outroId));
  assert.equal(p.submit.disabled,false);
});

test('busca manual continua funcionando depois de abrir pelo atalho',async()=>{
  const p=preparar(async (_url,opts)=>retorno(JSON.parse(opts.body).p_id));
  p.autorizar();
  await p.ctrl.abrirProtocolo(id);
  p.campo.value=outroId;
  p.el('form-protocolo-central').acionar('input');
  await p.el('form-protocolo-central').acionar('submit');
  assert.match(p.el('resultado-protocolo-central').children[0].children[2].textContent,new RegExp(outroId));
  p.ctrl.trocarSessao({});
  assert.equal(p.campo.value,'');
  assert.equal(p.el('resultado-protocolo-central').children.length,0);
});
