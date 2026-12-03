import test from 'node:test';
import assert from 'node:assert/strict';
import {estadosCentral,podeTransitarCentral} from '../fila-central.js';
test('fluxo normal da central',()=>{
 for(const [a,b] of [['novo','aguardando_profissional'],['aguardando_profissional','profissional_localizado'],['profissional_localizado','em_atendimento'],['em_atendimento','concluido']]) assert.equal(podeTransitarCentral(a,b),true);
});
test('bloqueia saltos, estados desconhecidos e reabertura terminal',()=>{
 assert.equal(podeTransitarCentral('novo','concluido'),false);
 for(const estado of estadosCentral){assert.equal(podeTransitarCentral('concluido',estado),false);assert.equal(podeTransitarCentral('cancelado',estado),false);}
 assert.equal(podeTransitarCentral('__proto__','novo'),false);
 assert.equal(podeTransitarCentral('novo','pago'),false);
});
