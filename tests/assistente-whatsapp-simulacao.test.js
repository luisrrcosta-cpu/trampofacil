import assert from 'node:assert/strict';
import test from 'node:test';
import {criarSimuladorConsumo, passoAssistente} from '../scripts/assistente-whatsapp-simulacao.mjs';

test('menu conduz triagem de serviço sem IA e devolve só opções estruturadas', () => {
  assert.deepEqual(passoAssistente(), {etapa:'menu', acao:'mostrar_menu'});
  const categoria = passoAssistente(undefined,'1');
  const prioridade = passoAssistente(categoria,'2');
  assert.deepEqual(passoAssistente(prioridade,'1'),
    {etapa:'humano', acao:'enfileirar_humano', motivo:'triagem', categoria:'encanador', prioridade:'urgente'});
  assert.equal(passoAssistente(prioridade,'2').prioridade,'programado');
});

test('cadastro nas duas funções e acompanhamento vão para humano sem confirmar identidade', () => {
  for (const [entrada,motivo] of [['2','cadastro_cliente'],['3','cadastro_profissional'],['4','acompanhar']]) {
    const saida = passoAssistente(undefined,entrada);
    assert.deepEqual(saida,{etapa:'humano',acao:'enfileirar_humano',motivo});
    assert.deepEqual(passoAssistente(saida,'0'),{etapa:'humano',acao:'aguardar_operador'});
  }
});

test('opção humano funciona durante a triagem e não repassa texto livre nem mídia', () => {
  const etapa = passoAssistente(undefined,'1');
  const texto = 'endereco pessoal@example.test';
  for (const entrada of [texto, {audio:'arquivo'}, 'constructor', 'toString']) {
    assert.deepEqual(passoAssistente(etapa,entrada),{etapa:'categoria',acao:'mostrar_categorias'});
  }
  assert.deepEqual(passoAssistente(etapa,'0'),{etapa:'humano',acao:'enfileirar_humano',motivo:'solicitado'});
});

const reservar = (s,id,fonte,estimativa,tarifaValidada=true) =>
  s.reservar({id,fonte,estimativa,tarifaValidada});

test('teto de R$50 soma reservas da Meta e da IA e bloqueia até um centavo a mais', () => {
  const s = criarSimuladorConsumo();
  assert.equal(s.resumo().limiteCentavos,5000);
  assert.equal(reservar(s,'meta-1','meta',3100).permitido,true);
  assert.equal(reservar(s,'ia-x','ia',1901).permitido,false);
  assert.equal(reservar(s,'ia-1','ia',1900).permitido,true);
  assert.equal(s.resumo().bloqueado,true);
  assert.equal(reservar(s,'meta-2','meta',1).permitido,false);
  assert.equal(passoAssistente(undefined,'0').acao,'enfileirar_humano');
});

test('limite configurável, tarifa ausente e valores inválidos falham fechados', () => {
  const s = criarSimuladorConsumo({limiteCentavos:2500});
  for (const n of [undefined,0,-1,NaN,2.5,'123']) assert.equal(reservar(s,'a','meta',n).permitido,false);
  assert.equal(reservar(s,'b','ia',10,false).permitido,false);
  assert.equal(reservar(s,'c','meta',2501).permitido,false);
  assert.equal(reservar(s,'d','ia',2500).permitido,true);
  assert.equal(reservar(criarSimuladorConsumo({limiteCentavos:0}),'e','ia',1).permitido,false);
});

test('reentrega ou mudança da mesma operação não autoriza segundo consumo', () => {
  const s = criarSimuladorConsumo();
  assert.equal(reservar(s,'evento','meta',100).permitido,true);
  assert.equal(reservar(s,'evento','meta',100).motivo,'operacao_ja_registrada');
  assert.equal(reservar(s,'evento','ia',100).motivo,'operacao_divergente');
  assert.equal(s.resumo().reservado,100);
});

test('conciliação separa custos por provedor e devolve só reserva que não foi usada', () => {
  const s = criarSimuladorConsumo();
  reservar(s,'m1','meta',1600);
  reservar(s,'i1','ia',2200);
  const resumo = s.conciliar('m1',1000);
  assert.deepEqual(resumo.fontes,{meta:{reservado:0,confirmado:1000},ia:{reservado:2200,confirmado:0}});
  assert.equal(resumo.saldoDisponivel,1800);
  assert.deepEqual(s.conciliar('m1',1000),resumo);
  assert.throws(()=>s.conciliar('m1',900),/divergente/);
});

test('se o valor confirmado exceder o reservado, preserva a divergência e bloqueia novos gastos', () => {
  const s = criarSimuladorConsumo();
  reservar(s,'m1','meta',100);
  const resumo = s.conciliar('m1',101);
  assert.equal(resumo.confirmado,101);
  assert.equal(resumo.bloqueado,true);
  assert.equal(reservar(s,'i1','ia',1).permitido,false);
});
