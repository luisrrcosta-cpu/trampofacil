import test from 'node:test';
import assert from 'node:assert/strict';
import {simularJanelaPlanoProfissional as simular} from '../janela-plano-profissional.js';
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
