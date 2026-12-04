// Comparação comercial isolada. Não determina plano, elegibilidade ou cobrança.
// Todos os parâmetros são explícitos; não há preço ou comissão padrão em uso.
export function compararModelosProfissionais(parametros){
 if(!parametros || typeof parametros!=='object' || Array.isArray(parametros))
  throw new TypeError('Informe os parâmetros da simulação');
 const {baseComissionavelCentavos,mensalidadeCentavos,comissaoPontosBase}=parametros;
 for(const [nome,valor] of Object.entries({baseComissionavelCentavos,mensalidadeCentavos,comissaoPontosBase})){
  if(!Number.isSafeInteger(valor)||valor<0)throw new RangeError('Valor inválido: '+nome);
 }
 if(comissaoPontosBase>10000)throw new RangeError('Comissão acima de 100%');
 // Arredondamento comercial de meio centavo para cima, aplicado ao agregado.
 // BigInt evita perda de precisão na multiplicação de valores inteiros grandes.
 const comissaoCentavos=Number((BigInt(baseComissionavelCentavos)*BigInt(comissaoPontosBase)+5000n)/10000n);
 const diferencaCentavos=comissaoCentavos-mensalidadeCentavos;
 return Object.freeze({
  simulacao:true,cobrancaHabilitada:false,
  comissaoCentavos,mensalidadeCentavos,diferencaCentavos,
  menorCusto:diferencaCentavos>0?'assinatura':diferencaCentavos<0?'comissao':'iguais',
 });
}


// Entrada decimal da simulação: sem expoentes, símbolos ou separadores de milhar.
export function lerValorSimulado(texto){
 if(typeof texto!=='string'||texto.length>32)throw new TypeError('Informe um valor decimal');
 const s=texto.trim().replace(',','.');
 if(!/^\d+(?:\.\d{1,2})?$/.test(s))throw new RangeError('Use números com até duas casas decimais, sem separador de milhar');
 const [inteiro,fracao='']=s.split('.');
 const valor=BigInt(inteiro)*100n+BigInt(fracao.padEnd(2,'0'));
 if(valor>BigInt(Number.MAX_SAFE_INTEGER))throw new RangeError('Valor acima do limite da simulação');
 return Number(valor);
}
