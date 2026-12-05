import test from 'node:test';
import assert from 'node:assert/strict';
import {simularComissaoMaoObraOriginal as simular} from '../comissao-mao-obra-original.js';
const entrada=(extras={})=>({maoObraCentavos:20000,materiaisCentavos:10000,descontoMaoObraCentavos:2000,estornoMaoObraCentavos:0,...extras});
test('comissão da mão de obra original: desconto não reduz os 10% e materiais ficam fora',()=>{
 const dados=entrada(),r=simular(dados);
 assert.equal(r.baseComissionavelCentavos,20000);assert.equal(r.comissaoCentavos,2000);
 assert.equal(r.materiaisExcluidosCentavos,10000);assert.equal(r.descontoMaoObraCentavos,2000);
 assert.equal(r.cobrancaHabilitada,false);assert.equal(r.simulacao,true);assert.ok(Object.isFrozen(r));
 assert.equal(dados.descontoMaoObraCentavos,2000);
 assert.equal(simular(entrada({materiaisCentavos:999999,descontoMaoObraCentavos:0})).comissaoCentavos,2000);
});
test('comissão não presume regra de arredondamento por serviço',()=>{
 const r=simular(entrada({maoObraCentavos:101,descontoMaoObraCentavos:0}));
 assert.equal(r.comissaoCentavos,null);assert.equal(r.arredondamentoPendente,true);
 assert.equal(r.fracaoCentavoNumerador,1);assert.equal(r.fracaoCentavoDenominador,10);
 const grande=simular(entrada({maoObraCentavos:Number.MAX_SAFE_INTEGER,descontoMaoObraCentavos:0}));
 assert.equal(grande.comissaoCentavos,null);assert.equal(grande.fracaoCentavoNumerador,1);assert.equal(grande.cobrancaHabilitada,false);
 assert.equal(simular(entrada({maoObraCentavos:0,descontoMaoObraCentavos:0})).comissaoCentavos,0);
});
test('comissão recusa devoluções enquanto regra comercial está pendente',()=>{
 for(const estornoMaoObraCentavos of [1,2000,20000])assert.throws(()=>simular(entrada({estornoMaoObraCentavos})),/devolução pendente/);
});
test('comissão exige centavos inteiros explícitos, descontos coerentes e estrutura fechada',()=>{
 for(const invalido of [undefined,null,[],{},'200'])assert.throws(()=>simular(invalido));
 for(const campo of Object.keys(entrada())){
  for(const valor of [-1,1.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1,'100',null])assert.throws(()=>simular(entrada({[campo]:valor})));
  const incompleto=entrada();delete incompleto[campo];assert.throws(()=>simular(incompleto));
 }
 assert.throws(()=>simular(entrada({descontoMaoObraCentavos:20001})),/Desconto superior/);
 assert.throws(()=>simular({...entrada(),plano:'mensalidade'}));
});
