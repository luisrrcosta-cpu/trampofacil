import test from 'node:test';
import assert from 'node:assert/strict';
import {compararModelosProfissionais} from '../simulacao-planos-profissionais.js';
const simular=baseComissionavelCentavos=>compararModelosProfissionais({baseComissionavelCentavos,mensalidadeCentavos:4990,comissaoPontosBase:1000});
test('cenário proposto compara 10% e R$ 49,90, incluindo mês sem serviços e ponto de igualdade',()=>{
 for(const [base,comissao,menor] of [[0,0,'comissao'],[30000,3000,'comissao'],[49900,4990,'iguais'],[100000,10000,'assinatura'],[500000,50000,'assinatura']]){
  const r=simular(base);assert.equal(r.comissaoCentavos,comissao);assert.equal(r.mensalidadeCentavos,4990);
  assert.equal(r.diferencaCentavos,comissao-4990);assert.equal(r.menorCusto,menor);
  assert.equal(r.simulacao,true);assert.equal(r.cobrancaHabilitada,false);assert.ok(Object.isFrozen(r));
 }
});
test('centavos e valores grandes mantêm precisão com arredondamento comercial sobre o agregado',()=>{
 assert.equal(simular(4).comissaoCentavos,0);assert.equal(simular(5).comissaoCentavos,1);
 const max=Number.MAX_SAFE_INTEGER;
 assert.equal(compararModelosProfissionais({baseComissionavelCentavos:max,mensalidadeCentavos:0,comissaoPontosBase:10000}).comissaoCentavos,max);
 assert.equal(compararModelosProfissionais({baseComissionavelCentavos:max,mensalidadeCentavos:0,comissaoPontosBase:0}).comissaoCentavos,0);
});
test('parâmetros não têm defaults e valores inválidos não geram estimativa',()=>{
 for(const p of [undefined,null,[],{},'10%'])assert.throws(()=>compararModelosProfissionais(p));
 for(const campo of ['baseComissionavelCentavos','mensalidadeCentavos','comissaoPontosBase']){
  for(const valor of [-1,1.5,'4990',NaN,Infinity,Number.MAX_SAFE_INTEGER+1,null,true,undefined])
   assert.throws(()=>compararModelosProfissionais({baseComissionavelCentavos:100000,mensalidadeCentavos:4990,comissaoPontosBase:1000,[campo]:valor}));
 }
 assert.throws(()=>compararModelosProfissionais({baseComissionavelCentavos:100000,mensalidadeCentavos:4990,comissaoPontosBase:10001}));
});
test('comparar preços não modifica entrada nem decide adesão ou início de assinatura',()=>{
 const p=Object.freeze({baseComissionavelCentavos:100000,mensalidadeCentavos:4990,comissaoPontosBase:1000});
 const r=compararModelosProfissionais(p);assert.equal(p.baseComissionavelCentavos,100000);
 assert.equal('planoAtivo' in r,false);assert.equal('inicioCobranca' in r,false);assert.equal('elegivel' in r,false);
});
