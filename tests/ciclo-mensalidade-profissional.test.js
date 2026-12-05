import test from 'node:test';
import assert from 'node:assert/strict';
import {simularAgendaMensalidade30Dias as simular,simularCancelamentoMensalidade30Dias as cancelar} from '../janela-plano-profissional.js';
test('agenda da mensalidade projeta 30 dias completos, sem confundir mês ou pagamento',()=>{
 const primeiraMensalidadeConfirmadaEm='2026-01-31T10:00:00-03:00';
 const inicial=simular({primeiraMensalidadeConfirmadaEm,referenciaServidorEm:'2026-01-31T13:00:00Z'});
 assert.equal(inicial.proximoMarcoEm,'2026-03-02T13:00:00.000Z');assert.equal(inicial.intervalosCompletos,0);
 const antes=simular({primeiraMensalidadeConfirmadaEm,referenciaServidorEm:'2026-03-02T12:59:59.999Z'});
 assert.equal(antes.intervalosCompletos,0);
 const borda=simular({primeiraMensalidadeConfirmadaEm,referenciaServidorEm:'2026-03-02T13:00:00Z'});
 assert.equal(borda.intervalosCompletos,1);assert.equal(borda.marcoAnteriorOuInicialEm,'2026-03-02T13:00:00.000Z');assert.equal(borda.proximoMarcoEm,'2026-04-01T13:00:00.000Z');
 assert.equal(borda.cobrancaHabilitada,false);assert.equal(borda.confirmaRenovacao,false);assert.ok(Object.isFrozen(borda));
 assert.equal(Date.parse(borda.proximoMarcoEm)-Date.parse(borda.marcoAnteriorOuInicialEm),720*60*60*1000);
});
test('agenda de 30 dias conserva instante com offsets, bissexto e várias renovações',()=>{
 const a=simular({primeiraMensalidadeConfirmadaEm:'2024-01-31T00:00:00-03:00',referenciaServidorEm:'2024-03-31T03:00:00Z'});
 assert.equal(a.intervalosCompletos,2);assert.equal(a.proximoMarcoEm,'2024-04-30T03:00:00.000Z');
 assert.deepEqual(a,simular({primeiraMensalidadeConfirmadaEm:'2024-01-31T03:00:00Z',referenciaServidorEm:'2024-03-31T00:00:00-03:00'}));
 // Mesmo cruzando mudança histórica de fuso, a duração escolhida é 720 horas.
 const b=simular({primeiraMensalidadeConfirmadaEm:'2018-10-15T12:00:00-03:00',referenciaServidorEm:'2018-10-15T15:00:00Z'});
 assert.equal(b.proximoMarcoEm,'2018-11-14T15:00:00.000Z');
});
test('agenda rejeita ausência de confirmação de referência, instantes inválidos e ano fora do limite',()=>{
 assert.throws(()=>simular());
 assert.throws(()=>simular({primeiraMensalidadeConfirmadaEm:'2026-01-01T00:00:00',referenciaServidorEm:'2026-01-02T00:00:00Z'}));
 assert.throws(()=>simular({primeiraMensalidadeConfirmadaEm:'2026-01-02T00:00:00Z',referenciaServidorEm:'2026-01-01T00:00:00Z'}));
 assert.throws(()=>simular({primeiraMensalidadeConfirmadaEm:'9999-12-31T00:00:00Z',referenciaServidorEm:'9999-12-31T00:00:00Z'}));
});

test('cancelamento até o instante da renovação conserva período pago e impede a próxima na simulação',()=>{
 const periodoPagoInicioEm='2026-01-31T13:00:00Z',periodoPagoFimEm='2026-03-02T13:00:00Z';
 for(const cancelamentoRecebidoEm of [periodoPagoInicioEm,'2026-03-02T12:59:59.999Z',periodoPagoFimEm]){
  const r=cancelar({periodoPagoInicioEm,periodoPagoFimEm,cancelamentoRecebidoEm});
  assert.equal(r.situacao,'cancelamento_no_prazo');assert.equal(r.impedirProximaRenovacaoNaSimulacao,true);
  assert.equal(r.manterMensalidadeAteEm,'2026-03-02T13:00:00.000Z');assert.equal(r.retornoComissaoEm,r.manterMensalidadeAteEm);
  assert.equal(r.cobrancaHabilitada,false);assert.ok(Object.isFrozen(r));
 }
 const depois=cancelar({periodoPagoInicioEm,periodoPagoFimEm,cancelamentoRecebidoEm:'2026-03-02T13:00:00.001Z'});
 assert.equal(depois.situacao,'apos_limite_exige_conferencia');assert.equal(depois.impedirProximaRenovacaoNaSimulacao,null);assert.equal(depois.retornoComissaoEm,null);assert.equal(depois.cobrancaHabilitada,false);
});
test('cancelamento não aceita período presumido, duração diferente de 30 dias ou data anterior',()=>{
 assert.throws(()=>cancelar());
 assert.throws(()=>cancelar({periodoPagoInicioEm:'2026-01-31T13:00:00Z',periodoPagoFimEm:'2026-02-28T13:00:00Z',cancelamentoRecebidoEm:'2026-02-10T13:00:00Z'}));
 assert.throws(()=>cancelar({periodoPagoInicioEm:'2026-01-31T13:00:00Z',periodoPagoFimEm:'2026-03-02T13:00:00Z',cancelamentoRecebidoEm:'2026-01-31T12:59:59Z'}));
 assert.throws(()=>cancelar({periodoPagoInicioEm:'2026-01-31T13:00:00Z',periodoPagoFimEm:'2026-03-02T13:00:00Z',cancelamentoRecebidoEm:'2026-02-10T13:00:00'}));
});
