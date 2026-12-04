// A consulta e cada página continuam autorizadas no servidor.
import {limparPainelCentral,renderizarFilaCentral} from './painel-central-render.js';
export function criarControladorCentral(doc,consultar){
 let sessao=null,versao=0,paginaAtual=0,temProxima=false,pronta=false;
 const status=()=>doc.getElementById('status-central');
 function navegacao(){
  const anterior=doc.getElementById('anterior-fila-central'),proxima=doc.getElementById('proxima-fila-central');
  if(anterior)anterior.disabled=!pronta||paginaAtual===0;
  if(proxima)proxima.disabled=!pronta||!temProxima;
  const rotulo=doc.getElementById('pagina-fila-central');
  if(rotulo)rotulo.textContent=pronta?'Página '+(paginaAtual+1):'';
  doc.getElementById('paginacao-central').hidden=!pronta||(!temProxima&&paginaAtual===0);
 }
 function trocarSessao(nova){
  ++versao;sessao=nova||null;paginaAtual=0;temProxima=false;pronta=false;
  limparPainelCentral(doc);navegacao();
  status().textContent=sessao?'Aguardando consulta autorizada.':'Área restrita.';
 }
 async function carregar(pagina=0){
  if(!Number.isSafeInteger(pagina)||pagina<0||pagina>500)return;
  const atual=sessao,pedido=++versao;
  pronta=false;temProxima=false;limparPainelCentral(doc);navegacao();
  if(!atual){status().textContent='Área restrita.';return;}
  status().textContent='Consultando...';
  try{
   const dados=await consultar(atual,pagina);
   if(pedido!==versao||atual!==sessao)return;
   if(!Array.isArray(dados)||dados.length>21)throw new Error('Resposta inválida');
   renderizarFilaCentral(doc,dados.slice(0,20));
   paginaAtual=pagina;temProxima=dados.length===21&&pagina<500;pronta=true;navegacao();
   if(pagina===500&&dados.length===21)status().textContent+=' Limite de navegação atingido; atualize a fila para reiniciar.';
  }catch{
   if(pedido!==versao||atual!==sessao)return;
   pronta=false;temProxima=false;limparPainelCentral(doc);navegacao();
   status().textContent='Consulta indisponível ou acesso negado.';
  }
 }
 async function anterior(){if(pronta&&paginaAtual>0)await carregar(paginaAtual-1);}
 async function proxima(){if(pronta&&temProxima)await carregar(paginaAtual+1);}
 return Object.freeze({trocarSessao,carregar,anterior,proxima});
}
