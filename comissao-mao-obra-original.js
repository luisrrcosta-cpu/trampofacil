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
