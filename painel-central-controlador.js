// Controlador isolado; consultar deve ser uma operação autenticada no servidor.
import {limparPainelCentral,renderizarFilaCentral} from './painel-central-render.js';
export function criarControladorCentral(doc,consultar){
 let sessao=null,versao=0;
 const status=()=>doc.getElementById('status-central');
 function trocarSessao(nova){
 ++versao;sessao=nova||null;limparPainelCentral(doc);
 status().textContent=sessao?'Aguardando consulta autorizada.':'Área restrita.';
 }
 async function carregar(){
 const atual=sessao, pedido=++versao;
 limparPainelCentral(doc);
 if(!atual){status().textContent='Área restrita.';return;}
 status().textContent='Consultando...';
 try{
 const dados=await consultar(atual);
 if(pedido!==versao||atual!==sessao)return;
 renderizarFilaCentral(doc,dados);
 }catch{
 if(pedido!==versao||atual!==sessao)return;
 limparPainelCentral(doc);status().textContent='Consulta indisponível ou acesso negado.';
 }
 }
 return Object.freeze({trocarSessao,carregar});
}
