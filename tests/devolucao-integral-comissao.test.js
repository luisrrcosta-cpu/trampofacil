import test from 'node:test';
import assert from 'node:assert/strict';
import {simularComissaoDevolucaoIntegral as simular,simularComissaoMaoObraOriginal} from '../comissao-mao-obra-original.js';
const dados=(extras={})=>({maoObraCentavos:20000,materiaisCentavos:10000,descontoMaoObraCentavos:0,totalPagoClienteCentavos:30000,totalDevolvidoClienteCentavos:30000,cancelamentoConfirmado:true,devolucaoIntegralConfirmada:true,comissaoJaPaga:true,...extras});
test('devolução integral confirmada zera comissão e sinaliza restituição já paga sem executar estorno',()=>{
 const entrada=dados(),r=simular(entrada);
 assert.equal(r.comissaoCentavos,0);assert.equal(r.restituicaoComissaoPagaNecessaria,true);assert.equal(r.valorRestituicaoComissaoExigeConferencia,true);
 assert.equal(r.valorRestituicaoComissaoCentavos,null);assert.equal(r.estornoExecutado,false);assert.equal(r.cobrancaHabilitada,false);assert.equal(r.simulacao,true);assert.ok(Object.isFrozen(r));
 assert.equal(entrada.totalPagoClienteCentavos,30000);
 const naoPaga=simular(dados({comissaoJaPaga:false}));assert.equal(naoPaga.restituicaoComissaoPagaNecessaria,false);assert.equal(naoPaga.comissaoCentavos,0);
});
test('devolver só mão de obra não confirma total do cliente quando há materiais',()=>{
 assert.throws(()=>simular(dados({totalDevolvidoClienteCentavos:20000})),/parcial/);
 assert.throws(()=>simular(dados({totalPagoClienteCentavos:20000,totalDevolvidoClienteCentavos:20000})),/total integral/);
 assert.throws(()=>simular(dados({totalDevolvidoClienteCentavos:30001})),/excedente/);
});
test('devolução integral considera desconto no total pago sem deduzir restituição de comissão por conta própria',()=>{
 const r=simular(dados({descontoMaoObraCentavos:2000,totalPagoClienteCentavos:28000,totalDevolvidoClienteCentavos:28000}));
 assert.equal(r.comissaoCentavos,0);assert.equal(r.valorRestituicaoComissaoCentavos,null);
 const fracao=simular(dados({maoObraCentavos:101,materiaisCentavos:0,totalPagoClienteCentavos:101,totalDevolvidoClienteCentavos:101}));
 assert.equal(fracao.comissaoCentavos,0);assert.equal(fracao.cobrancaHabilitada,false);
});
test('devolução integral exige confirmações booleanas e rejeita casos sem evidência explícita',()=>{
 for(const campo of ['cancelamentoConfirmado','devolucaoIntegralConfirmada']){
  assert.throws(()=>simular(dados({[campo]:false})),/confirmados/);
  for(const valor of [1,'true',null,undefined])assert.throws(()=>simular(dados({[campo]:valor})),/Confirmação inválida/);
 }
 assert.throws(()=>simular(dados({comissaoJaPaga:'sim'})),/Confirmação inválida/);
 assert.throws(()=>simular({...dados(),estornoMaoObraCentavos:20000}));
 for(const campo of Object.keys(dados())){const incompleto=dados();delete incompleto[campo];assert.throws(()=>simular(incompleto));}
 // O cálculo legado sem provas integrais continua recusando estorno.
 assert.throws(()=>simularComissaoMaoObraOriginal({maoObraCentavos:20000,materiaisCentavos:0,descontoMaoObraCentavos:0,estornoMaoObraCentavos:20000}));
});
test('devolução integral recusa centavos inválidos, zero, estouro e cenários não modelados',()=>{
 for(const campo of ['maoObraCentavos','materiaisCentavos','descontoMaoObraCentavos','totalPagoClienteCentavos','totalDevolvidoClienteCentavos']){
  for(const valor of [-1,1.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1,'100',null])assert.throws(()=>simular(dados({[campo]:valor})));
 }
 assert.throws(()=>simular(dados({descontoMaoObraCentavos:20001})),/Desconto superior/);
 assert.throws(()=>simular(dados({maoObraCentavos:0,materiaisCentavos:0,totalPagoClienteCentavos:0,totalDevolvidoClienteCentavos:0})),/total integral/);
 assert.throws(()=>simular(dados({maoObraCentavos:Number.MAX_SAFE_INTEGER,materiaisCentavos:1,totalPagoClienteCentavos:Number.MAX_SAFE_INTEGER,totalDevolvidoClienteCentavos:Number.MAX_SAFE_INTEGER})),/total integral/);
 for(const entrada of [null,undefined,[],{}])assert.throws(()=>simular(entrada));
});
