import test from 'node:test';
import assert from 'node:assert/strict';
import {estadosCentral,podeTransitarCentral,ordenarFilaCentral} from '../fila-central.js';
test('fluxo normal da central',()=>{
 for(const [a,b] of [['novo','aguardando_profissional'],['aguardando_profissional','profissional_localizado'],['profissional_localizado','em_atendimento'],['em_atendimento','concluido']]) assert.equal(podeTransitarCentral(a,b),true);
});
test('bloqueia saltos, estados desconhecidos e reabertura terminal',()=>{
 assert.equal(podeTransitarCentral('novo','concluido'),false);
 for(const estado of estadosCentral){assert.equal(podeTransitarCentral('concluido',estado),false);assert.equal(podeTransitarCentral('cancelado',estado),false);}
 assert.equal(podeTransitarCentral('__proto__','novo'),false);
 assert.equal(podeTransitarCentral('novo','pago'),false);
});

test('fila prioriza urgentes e preserva ordem cronológica sem mutação',()=>{
 const chamados=[{id:1,estado:'novo',urgencia:'programado',criado_em:'2026-12-01T10:00:00Z'},{id:2,estado:'novo',urgencia:'urgente',criado_em:'2026-12-03T10:00:00Z'},{id:3,estado:'aguardando_profissional',urgencia:'urgente',criado_em:'2026-12-02T10:00:00Z'},{id:4,estado:'concluido',urgencia:'urgente',criado_em:'2026-12-01T10:00:00Z'}];
 assert.deepEqual(ordenarFilaCentral(chamados).map(c=>c.id),[3,2,1]);assert.deepEqual(chamados.map(c=>c.id),[1,2,3,4]);
});
