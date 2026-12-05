import test from 'node:test';
import assert from 'node:assert/strict';
import {simularJanelaPlanoProfissional as simular,simularJanelaInstantesPlanoProfissional as simularInstantes} from '../janela-plano-profissional.js';
test('janela de plano: seis meses de calendário, borda e ausência de cobrança',()=>{
 for(const [cadastro,inicio] of [['2026-01-10','2026-07-10'],['2026-08-31','2027-02-28'],['2023-08-31','2024-02-29'],['2024-08-31','2025-02-28'],['2026-03-31','2026-09-30'],['2026-12-05','2027-06-05'],['2000-02-29','2000-08-29']]){
  const r=simular({dataCadastroProfissional:cadastro,dataReferencia:inicio});
  assert.equal(r.inicioEscolha,inicio);assert.equal(r.atingiuSeisMesesNaSimulacao,true);assert.equal(r.cobrancaHabilitada,false);assert.ok(Object.isFrozen(r));
  assert.equal(simular({dataCadastroProfissional:cadastro,dataReferencia:cadastro}).atingiuSeisMesesNaSimulacao,false);
 }
 assert.equal(simular({dataCadastroProfissional:'2026-01-10',dataReferencia:'2026-07-09'}).atingiuSeisMesesNaSimulacao,false);
 assert.equal(simular({dataCadastroProfissional:'2026-01-10',dataReferencia:'2026-07-11'}).atingiuSeisMesesNaSimulacao,true);
});
test('janela de plano rejeita datas ausentes, normalizadas, impossíveis e referência anterior',()=>{
 for(const invalida of [undefined,null,0,{},'','2026-1-10','2026-02-29','1900-02-29','2026-04-31','2026-00-01','2026-13-01','0000-01-01','2026-01-10T00:00:00Z',' 2026-01-10']){
  assert.throws(()=>simular({dataCadastroProfissional:invalida,dataReferencia:'2027-01-01'}));
  assert.throws(()=>simular({dataCadastroProfissional:'2026-01-01',dataReferencia:invalida}));
 }
 assert.throws(()=>simular());assert.throws(()=>simular({dataCadastroProfissional:'2026-01-10',dataReferencia:'2026-01-09'}));
 assert.throws(()=>simular({dataCadastroProfissional:'9999-07-01',dataReferencia:'9999-07-01'}));
 assert.equal(simular({dataCadastroProfissional:'0001-01-01',dataReferencia:'0001-07-01'}).inicioEscolha,'0001-07-01');
});

test('janela por instantes: libera na meia-noite de Brasília, sem esperar horário do cadastro',()=>{
 const cadastroProfissionalEm='2026-01-10T18:45:00-03:00';
 const antes=simularInstantes({cadastroProfissionalEm,referenciaServidorEm:'2026-07-10T02:59:59.999Z'});
 assert.equal(antes.inicioEscolha,'2026-07-10');assert.equal(antes.atingiuSeisMesesNaSimulacao,false);
 const noDia=simularInstantes({cadastroProfissionalEm,referenciaServidorEm:'2026-07-10T03:00:00Z'});
 assert.equal(noDia.atingiuSeisMesesNaSimulacao,true);assert.equal(noDia.horarioLiberacao,'00:00');assert.equal(noDia.fuso,'America/Sao_Paulo');assert.equal(noDia.cobrancaHabilitada,false);assert.ok(Object.isFrozen(noDia));
 assert.deepEqual(noDia,simularInstantes({cadastroProfissionalEm,referenciaServidorEm:'2026-07-10T00:00:00-03:00'}));
});
test('janela por instantes: data do cadastro é a de Brasília e mantém ajuste de fim de mês',()=>{
 const r=simularInstantes({cadastroProfissionalEm:'2026-09-01T01:00:00Z',referenciaServidorEm:'2027-02-28T03:00:00Z'});
 assert.equal(r.dataCadastroProfissional,'2026-08-31');assert.equal(r.inicioEscolha,'2027-02-28');assert.equal(r.atingiuSeisMesesNaSimulacao,true);
 const b=simularInstantes({cadastroProfissionalEm:'2023-09-01T01:00:00Z',referenciaServidorEm:'2024-02-29T02:59:59Z'});
 assert.equal(b.inicioEscolha,'2024-02-29');assert.equal(b.atingiuSeisMesesNaSimulacao,false);
});
test('janela por instantes: rejeita horário sem fuso, datas normalizadas e referência anterior',()=>{
 for(const invalido of [null,undefined,{},'2026-01-10','2026-01-10T10:00:00','2026-02-30T10:00:00Z','2026-01-10T24:00:00Z','2026-01-10T10:60:00Z','2026-01-10T10:00:60Z','2026-01-10T10:00:00+15:00','2026-01-10T10:00:00+14:01']){
  assert.throws(()=>simularInstantes({cadastroProfissionalEm:invalido,referenciaServidorEm:'2027-01-01T00:00:00Z'}));
  assert.throws(()=>simularInstantes({cadastroProfissionalEm:'2026-01-01T00:00:00Z',referenciaServidorEm:invalido}));
 }
 assert.throws(()=>simularInstantes({cadastroProfissionalEm:'2026-01-10T10:00:00Z',referenciaServidorEm:'2026-01-10T09:59:59Z'}));
});
