// Modelo offline de um orçamento fictício, sem integração com checkout.
const MEIOS_ONLINE = new Set(['pix', 'debito', 'credito']);
const MAX_CENTAVOS = 100_000_000;

function inteiroCentavos(valor, minimo) {
  return Number.isSafeInteger(valor) && valor >= minimo && valor <= MAX_CENTAVOS;
}

function temSomenteCampos(obj, campos) {
  return obj !== null && typeof obj === 'object' && !Array.isArray(obj) &&
    Reflect.ownKeys(obj).length === campos.length &&
    campos.every(campo => Object.hasOwn(obj, campo));
}

export function simularConciliacaoMista(entrada) {
  if (!temSomenteCampos(entrada, ['orcamentoCentavos', 'dinheiroCentavos', 'online'])) {
    throw new TypeError('Informe apenas orçamento, parte em dinheiro e parte online fictícios.');
  }
  const { orcamentoCentavos, dinheiroCentavos, online } = entrada;
  if (!temSomenteCampos(online, ['meio', 'valorCentavos']) || !MEIOS_ONLINE.has(online.meio)) {
    throw new TypeError('Escolha Pix, débito ou crédito para a parte online fictícia.');
  }
  if (!inteiroCentavos(orcamentoCentavos, 100) ||
      !inteiroCentavos(dinheiroCentavos, 1) ||
      !inteiroCentavos(online.valorCentavos, 1)) {
    throw new RangeError('Informe valores positivos em centavos inteiros; o orçamento mínimo é R$ 1,00.');
  }
  const diferencaCentavos = dinheiroCentavos + online.valorCentavos - orcamentoCentavos;
  return Object.freeze({
    situacao: diferencaCentavos === 0 ? 'confere' : diferencaCentavos < 0 ? 'falta_valor' : 'excede_valor',
    faltaCentavos: Math.max(0, -diferencaCentavos),
    excessoCentavos: Math.max(0, diferencaCentavos),
    somenteSimulacao: true,
  });
}
