'use strict';
let controladorFilaCentral;
let modulosFilaCentral;
let cadastroManualCentral;
let acompanhamentoCentral;
let versaoFilaCentral=0;
function origemFilaCentralPermitida(){
 return location.origin==='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site' && integrado &&
 config?.ambiente==='homologacao' && config.url==='https://asdszqtpydiowgerxwee.supabase.co' && autenticacaoPronta;
}
function trocarSessaoFilaCentral(sessao){
 ++versaoFilaCentral;
 cadastroManualCentral?.trocarSessao(sessao);
 acompanhamentoCentral?.trocarSessao(sessao);
 if(controladorFilaCentral)controladorFilaCentral.trocarSessao(sessao);
 else elemento('status-central').textContent=sessao?'Aguardando consulta autorizada.':'Área restrita.';
}
async function carregarFilaCentral(){
 if(!origemFilaCentralPermitida())return;
 const atual=sessaoServicos,versao=versaoFilaCentral;
 if(!atual){trocarSessaoFilaCentral(null);return;}
 try{
  modulosFilaCentral??=Promise.all([import('./painel-central-cliente.js'),import('./painel-central-controlador.js')]);
  const [[cliente,controlador],cadastro,acompanhamento]=await Promise.all([
   modulosFilaCentral,
   config.centralCadastroIdempotente===true ? import('./painel-central-cadastro.js') : undefined,
   config.centralAcompanhamento===true ? import('./painel-central-acompanhamento.js') : undefined,
  ]);
  if(versao!==versaoFilaCentral||atual!==sessaoServicos)return;
  if(!controladorFilaCentral){
   if(cadastro){
    cadastroManualCentral=cadastro.conectarCadastroCentral(document,controleSessao,config,()=>location.origin);
    cadastroManualCentral.trocarSessao(atual);
   }
   if(acompanhamento){
    acompanhamentoCentral=acompanhamento.conectarAcompanhamentoCentral(document,controleSessao,config,()=>location.origin);
    acompanhamentoCentral.trocarSessao(atual);
    cadastroManualCentral?.definirAberturaProtocolo(acompanhamentoCentral.abrirProtocolo);
   }
   const consultar=cliente.criarClienteFilaCentral(controleSessao,config,()=>location.origin);
   let versaoAutorizacaoCadastro=0;
   controladorFilaCentral=controlador.criarControladorCentral(document,async (sessao,pagina)=>{
    const versaoConsulta=++versaoAutorizacaoCadastro;
    cadastroManualCentral?.autorizarFila(sessao,false);
    acompanhamentoCentral?.autorizarFila(sessao,false);
    try{
     const resultado=await consultar(pagina);
     if(versaoConsulta===versaoAutorizacaoCadastro){
      cadastroManualCentral?.autorizarFila(sessao,true);
      acompanhamentoCentral?.autorizarFila(sessao,true);
     }
     return resultado;
    }
    catch(erro){
     // Uma resposta antiga não pode encerrar a sessão de outra conta.
     if(erro.status===401 && sessao===sessaoServicos)exigirNovoLogin('central-atendimento');
     throw erro;
    }
   });
   controladorFilaCentral.trocarSessao(atual);
  }
  await controladorFilaCentral.carregar();
 }catch{
  if(versao!==versaoFilaCentral||atual!==sessaoServicos)return;
  if(controladorFilaCentral)controladorFilaCentral.trocarSessao(atual);
  elemento('status-central').textContent='Consulta indisponível ou acesso negado.';
 }
}
elemento('abrir-central-atendimento').hidden=!origemFilaCentralPermitida();
elemento('abrir-central-atendimento').addEventListener('click',()=>{
 if(origemFilaCentralPermitida())proteger('central-atendimento');
});
elemento('atualizar-fila-central').addEventListener('click',carregarFilaCentral);
elemento('anterior-fila-central').addEventListener('click',()=>controladorFilaCentral?.anterior());
elemento('proxima-fila-central').addEventListener('click',()=>controladorFilaCentral?.proxima());
window.addEventListener('pagehide',()=>trocarSessaoFilaCentral(null));
// Voltar pelo histórico não restaura a fila administrativa de uma página em cache.
window.addEventListener('pageshow',evento=>{if(evento.persisted)trocarSessaoFilaCentral(sessaoServicos);});
trocarSessaoFilaCentral(sessaoServicos);


