import {compararModelosProfissionais,lerValorSimulado} from './simulacao-planos-profissionais.js';
const form=document.getElementById('comparar-planos');
const resultado=document.getElementById('resultado-planos'),erro=document.getElementById('erro-planos');
const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
function dinheiro(centavos){
 const valor=BigInt(centavos),fracao=String(valor%100n).padStart(2,'0');
 return moeda.formatToParts(valor/100n).map(p=>p.type==='fraction'?fracao:p.value).join('');
}
function limpar(){
 resultado.hidden=true;erro.textContent='';
 for(const id of ['custo-comissao','custo-assinatura','comparacao-planos'])document.getElementById(id).textContent='';
}
form.addEventListener('input',limpar);form.addEventListener('reset',limpar);
form.addEventListener('submit',evento=>{
 evento.preventDefault();limpar();
 try{
  const r=compararModelosProfissionais({
   baseComissionavelCentavos:lerValorSimulado(form.elements.base.value),
   mensalidadeCentavos:lerValorSimulado(form.elements.mensalidade.value),
   comissaoPontosBase:lerValorSimulado(form.elements.taxa.value),
  });
  document.getElementById('custo-comissao').textContent=dinheiro(r.comissaoCentavos);
  document.getElementById('custo-assinatura').textContent=dinheiro(r.mensalidadeCentavos);
  document.getElementById('comparacao-planos').textContent=r.menorCusto==='iguais'
   ?'Os dois modelos têm o mesmo custo neste cenário.'
   :'Neste cenário, '+(r.menorCusto==='assinatura'?'a assinatura':'a comissão')+' custa '+dinheiro(Math.abs(r.diferencaCentavos))+' menos no mês.';
  resultado.hidden=false;
 }catch{
  erro.textContent='Confira os valores: números sem separador de milhar, até duas casas decimais e comissão entre 0% e 100%.';
 }
});
window.addEventListener('pagehide',()=>{form.reset();limpar();});

const previaEscolha=document.getElementById('previa-escolha-planos');
const resultadoEscolha=document.getElementById('resultado-escolha-planos');
function limparEscolha(){resultadoEscolha.textContent='Nenhum modelo selecionado nesta prévia.';}
previaEscolha.addEventListener('change',()=>{
 const escolhido=previaEscolha.querySelector('input[name="modelo"]:checked')?.value;
 resultadoEscolha.textContent=escolhido==='comissao'
  ?'Prévia: continuar nos 10%. A base da comissão ainda será definida. Nenhuma mudança ou cobrança foi realizada.'
  :escolhido==='mensalidade'
   ?'Prévia: R$ 49,90 mensais em substituição à comissão. Início previsto imediatamente após a confirmação da primeira mensalidade; condições completas ainda pendentes. Nenhuma assinatura foi ativada.'
   :'Nenhum modelo selecionado nesta prévia.';
});
previaEscolha.addEventListener('reset',limparEscolha);
previaEscolha.addEventListener('submit',evento=>evento.preventDefault());
window.addEventListener('pagehide',()=>{previaEscolha.reset();limparEscolha();});
window.addEventListener('pageshow',evento=>{if(evento.persisted){previaEscolha.reset();limparEscolha();}});
