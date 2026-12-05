import assert from 'node:assert/strict';
import test from 'node:test';
import {simularConciliacaoMista as simular} from '../scripts/simular-conciliacao-mista.mjs';

const caso = (orcamentoCentavos, dinheiroCentavos, valorCentavos, meio = 'pix') =>
  ({orcamentoCentavos, dinheiroCentavos, online: {meio, valorCentavos}});

test('dinheiro mais Pix, débito ou crédito conferem com o orçamento fictício', () => {
  for (const meio of ['pix', 'debito', 'credito']) {
    assert.deepEqual(simular(caso(20000, 5000, 15000, meio)),
      {situacao: 'confere', faltaCentavos: 0, excessoCentavos: 0, somenteSimulacao: true});
  }
});

test('distingue um centavo faltante de um centavo excedente', () => {
  assert.deepEqual(simular(caso(20000, 5000, 14999)),
    {situacao: 'falta_valor', faltaCentavos: 1, excessoCentavos: 0, somenteSimulacao: true});
  assert.deepEqual(simular(caso(20000, 5000, 15001)),
    {situacao: 'excede_valor', faltaCentavos: 0, excessoCentavos: 1, somenteSimulacao: true});
});

test('soma centavos exatamente nos limites de orçamento do simulador', () => {
  assert.equal(simular(caso(100, 1, 99)).situacao, 'confere');
  assert.equal(simular(caso(100000000, 1, 99999999)).situacao, 'confere');
  assert.equal(simular(caso(100000000, 100000000, 100000000)).excessoCentavos, 100000000);
});

test('não aceita valor zero, negativo, decimal, texto, enorme ou orçamento abaixo do mínimo', () => {
  for (const valor of [0, -1, 0.5, '15000', NaN, Infinity, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => simular(caso(20000, valor, 15000)), RangeError);
    assert.throws(() => simular(caso(20000, 5000, valor)), RangeError);
  }
  assert.throws(() => simular(caso(99, 1, 98)), RangeError);
  assert.throws(() => simular(caso(100000001, 1, 100000000)), RangeError);
});

test('rejeita dados extras e não confunde parcelamento ou repasse com formas de pagamento', () => {
  const c = caso(20000, 5000, 15000);
  assert.throws(() => simular({ ...c, split: {profissionalCentavos: 18000} }), TypeError);
  assert.throws(() => simular({ ...c, online: {...c.online, parcelas: 3} }), TypeError);
  assert.throws(() => simular({ ...c, online: {...c.online, token: 'campo-invalido'} }), TypeError);
  assert.throws(() => simular(caso(20000, 5000, 15000, 'dinheiro')), TypeError);
  assert.throws(() => simular(null), TypeError);
});
