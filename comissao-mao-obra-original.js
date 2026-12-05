// Preparação comercial isolada: não escolhe plano, não processa pagamentos ou estornos.
export function simularComissaoMaoObraOriginal(entrada){
 const campos=['maoObraCentavos','materiaisCentavos','descontoMaoObraCentavos','estornoMaoObraCentavos'];
 if(!entrada||typeof entrada!=='object'||Array.isArray(entrada)||Object.keys(entrada).sort().join(',')!==[...campos].sort().join(','))throw new TypeError('Informe todos os valores explícitos da simulação.');
 for(const campo of campos)if(!Number.isSafeInteger(entrada[campo])||entrada[campo]<0)throw new RangeError('Valor inválido: '+campo);
 const {maoObraCentavos,materiaisCentavos,descontoMaoObraCentavos,estornoMaoObraCentavos}=entrada;
 if(descontoMaoObraCentavos>maoObraCentavos)throw new RangeError('Desconto superior à mão de obra.');
 if(estornoMaoObraCentavos!==0)throw new RangeError('Regra de devolução pendente; não calcular comissão de serviço estornado.');
 const base=BigInt(maoObraCentavos),inteiros=base/10n,resto=base%10n;
 // 10% da base em centavos = base / 10. Não inventar regra para fração de centavo.
 return Object.freeze({
  simulacao:true,cobrancaHabilitada:false,baseComissionavelCentavos:maoObraCentavos,
  materiaisExcluidosCentavos:materiaisCentavos,descontoMaoObraCentavos,
  comissaoCentavos:resto===0n?Number(inteiros):null,
  fracaoCentavoNumerador:Number(resto),fracaoCentavoDenominador:10,
  arredondamentoPendente:resto!==0n,
 });
}

// Exceção isolada; flags e valores só representam dados de teste.
// Na futura integração, confirmação e valores deverão vir de evidências do servidor/provedor.
export function simularComissaoDevolucaoIntegral(entrada){
 const valores=['maoObraCentavos','materiaisCentavos','descontoMaoObraCentavos','totalPagoClienteCentavos','totalDevolvidoClienteCentavos'];
 const confirmacoes=['cancelamentoConfirmado','devolucaoIntegralConfirmada','comissaoJaPaga'];
 const campos=[...valores,...confirmacoes];
 if(!entrada||typeof entrada!=='object'||Array.isArray(entrada)||Object.keys(entrada).sort().join(',')!==[...campos].sort().join(','))throw new TypeError('Informe valores e confirmações explícitos da devolução integral.');
 for(const campo of valores)if(!Number.isSafeInteger(entrada[campo])||entrada[campo]<0)throw new RangeError('Valor inválido: '+campo);
 for(const campo of confirmacoes)if(typeof entrada[campo]!=='boolean')throw new TypeError('Confirmação inválida: '+campo);
 if(!entrada.cancelamentoConfirmado||!entrada.devolucaoIntegralConfirmada)throw new RangeError('Cancelamento e devolução integral confirmados são obrigatórios.');
 if(entrada.descontoMaoObraCentavos>entrada.maoObraCentavos)throw new RangeError('Desconto superior à mão de obra.');
 // Este cenário fechado não modela parcelas, taxas extras ou desconto em materiais.
 const totalCenario=BigInt(entrada.maoObraCentavos)-BigInt(entrada.descontoMaoObraCentavos)+BigInt(entrada.materiaisCentavos);
 if(totalCenario>BigInt(Number.MAX_SAFE_INTEGER)||totalCenario<=0n||totalCenario!==BigInt(entrada.totalPagoClienteCentavos))throw new RangeError('Pagamento não corresponde ao total integral do cenário.');
 if(entrada.totalDevolvidoClienteCentavos!==entrada.totalPagoClienteCentavos)throw new RangeError('Devolução parcial ou excedente não é devolução integral.');
 return Object.freeze({
  simulacao:true,cobrancaHabilitada:false,estornoExecutado:false,
  comissaoCentavos:0,restituicaoComissaoPagaNecessaria:entrada.comissaoJaPaga,
  valorRestituicaoComissaoCentavos:null,
  valorRestituicaoComissaoExigeConferencia:entrada.comissaoJaPaga,
 });
}
