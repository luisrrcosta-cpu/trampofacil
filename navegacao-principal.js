'use strict';

let modoNavegacaoMensagens=false;
const barraNavegacao=elemento('navegacao-principal');
const ajudaNavegacaoMensagens=elemento('ajuda-navegacao-mensagens');
const paginasComNavegacao=new Set(['inicio','catalogo','perfil-publico','como-funciona','solicitacoes','conversa','perfil']);
function paginaNavegacaoAtual(){return document.querySelector('main section:not([hidden])')?.id;}
function ajustarEspacoNavegacao(){
 document.documentElement.style.setProperty('--altura-navegacao',(barraNavegacao.hidden?0:Math.ceil(barraNavegacao.getBoundingClientRect().height))+'px');
}
function atualizarNavegacaoPrincipal(){
 const pagina=paginaNavegacaoAtual();
 const visivel=integrado&&paginasComNavegacao.has(pagina);
 barraNavegacao.hidden=!visivel;document.body.classList.toggle('com-navegacao-principal',visivel);
 if(pagina==='conversa')modoNavegacaoMensagens=true;
 const ativo=pagina==='perfil'?'perfil':pagina==='conversa'?'mensagens':pagina==='solicitacoes'?(modoNavegacaoMensagens?'mensagens':'pedidos'):'inicio';
 for(const botao of barraNavegacao.querySelectorAll('button[data-navegacao]')){
  botao.disabled=ocupado;
  if(visivel&&botao.dataset.navegacao===ativo)botao.setAttribute('aria-current','true');else botao.removeAttribute('aria-current');
 }
 ajudaNavegacaoMensagens.hidden=pagina!=='solicitacoes'||!modoNavegacaoMensagens;
 if(!ajudaNavegacaoMensagens.hidden)ajudaNavegacaoMensagens.textContent=listaPedidos.childElementCount
  ? 'Escolha uma solicitação e toque em “Ver histórico e mensagens”. Cada conversa fica vinculada ao próprio pedido.'
  : 'As mensagens ficam dentro de cada solicitação. Quando você tiver um pedido, abra o histórico e as mensagens por ele.';
 ajustarEspacoNavegacao();
}
function cadastroTemRascunhoNavegacao(){
 if(typeof perfilTemAlteracoes==='function'&&perfilTemAlteracoes())return true;
 if(perfilEmTela?.tipo!=='profissional')return false;
 if(typeof fotoEscolhida!=='undefined'&&fotoEscolhida||typeof imagemGaleria!=='undefined'&&imagemGaleria)return true;
 if(elemento('galeria-legenda').value.trim())return true;
 return Array.from(elemento('galeria-salva').querySelectorAll('input')).some((campo,i)=>campo.value!==(perfilEmTela.galeria?.[i]?.legenda??''));
}
function navegarPrincipal(destino){
 if(!integrado||ocupado||!['inicio','pedidos','mensagens','perfil'].includes(destino))return;
 const pagina=paginaNavegacaoAtual();
 if(!paginasComNavegacao.has(pagina))return;
 if(destino==='inicio'&&pagina==='inicio'||destino==='perfil'&&pagina==='perfil')return;
 if(pagina==='solicitacoes'&&['pedidos','mensagens'].includes(destino)){
  modoNavegacaoMensagens=destino==='mensagens';atualizarNavegacaoPrincipal();
  if(modoNavegacaoMensagens)ajudaNavegacaoMensagens.scrollIntoView({block:'nearest'});
  return;
 }
 if(pagina==='solicitacoes'&&typeof confirmarSaidaPropostas==='function'&&!confirmarSaidaPropostas())return;
 if(pagina==='perfil'&&cadastroTemRascunhoNavegacao()){
  if(!window.confirm('Sair do cadastro e descartar as alterações não salvas, incluindo imagens e descrições de trabalhos?'))return;
  limparPerfil();
 }
 if(pagina==='perfil-publico'&&typeof limparPerfilPublico==='function')limparPerfilPublico();
 let pedidoRetorno;
 if(pagina==='conversa')pedidoRetorno=guardarRascunhoConversaNavegacao();
 modoNavegacaoMensagens=destino==='mensagens';
 if(destino==='inicio'){mostrar('inicio');return;}
 if(destino==='perfil'){proteger('perfil');return;}
 if(pagina==='conversa'&&pedidoRetorno){retornarParaSolicitacoes(pedidoRetorno);return;}
 proteger('solicitacoes');
}
if(typeof ResizeObserver==='function')new ResizeObserver(ajustarEspacoNavegacao).observe(barraNavegacao);
for(const botao of barraNavegacao.querySelectorAll('button[data-navegacao]'))botao.addEventListener('click',()=>navegarPrincipal(botao.dataset.navegacao));
atualizarNavegacaoPrincipal();
