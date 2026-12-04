'use strict';

const camposPerfilPublico='id,nome,cidade,servico,descricao,especialidades,emite_nota_fiscal,foto_path,galeria';
function perfilPublicoValido(p,id){
 try{
  return p&&typeof p==='object'&&!Array.isArray(p)&&p.id===id&&
   /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)&&
   Object.keys(p).sort().join(',')===camposPerfilPublico.split(',').sort().join(',')&&
   ['nome','cidade','servico'].every(k=>typeof p[k]==='string'&&p[k].trim().length>=2&&p[k].length<=120)&&
   (p.descricao===null||typeof p.descricao==='string'&&p.descricao.length<=1000)&&
   Array.isArray(p.especialidades)&&JSON.stringify(validarEspecialidades(p.especialidades,p.servico))===JSON.stringify(p.especialidades)&&
   typeof p.emite_nota_fiscal==='boolean'&&(p.foto_path===null||galeriaCaminhoValido(p.foto_path,id))&&galeriaValida(p.galeria,id);
 }catch{return false;}
}
let versaoPerfilPublico=0,dadosPerfilPublico,idPerfilPublico,notaPerfilPublico=false,origemPerfilPublico;
const secaoPerfilPublico=elemento('perfil-publico');
const conteudoPerfilPublico=elemento('perfil-publico-conteudo');
const statusPerfilPublico=elemento('status-perfil-publico');
const solicitarPerfilPublico=elemento('solicitar-perfil-publico');
function limparPerfilPublico(){
 versaoPerfilPublico++;dadosPerfilPublico=undefined;idPerfilPublico=undefined;notaPerfilPublico=false;origemPerfilPublico=undefined;
 conteudoPerfilPublico.replaceChildren();statusPerfilPublico.textContent='';solicitarPerfilPublico.disabled=true;elemento('nota-perfil-publico').hidden=true;
}
async function lerPerfilPublico(id){
 if(typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))throw new Error('indisponivel');
 const r=await enviar('/rest/v1/catalogo_profissionais?'+new URLSearchParams({id:'eq.'+id,select:camposPerfilPublico,limit:'1'}),undefined,undefined,undefined,'GET');
 if(!r.ok)throw new Error('consulta');const linhas=await r.json();
 if(Array.isArray(linhas)&&linhas.length===0)throw new Error('indisponivel');
 if(!Array.isArray(linhas)||linhas.length!==1||!perfilPublicoValido(linhas[0],id))throw new Error('consulta');
 return linhas[0];
}
function renderizarPerfilPublico(p,atual){
 conteudoPerfilPublico.replaceChildren();
 const topo=document.createElement('div');topo.className='perfil-publico-apresentacao';
 const iniciais=texto('span',p.nome.trim().split(/\s+/u).map(n=>Array.from(n)[0]).slice(0,2).join('').toLocaleUpperCase('pt-BR'));
 iniciais.className='profissional-iniciais';iniciais.setAttribute('aria-hidden','true');
 const textos=document.createElement('div');textos.append(texto('h3',p.nome));
 const servico=texto('p',p.servico);servico.className='perfil-publico-servico';textos.append(servico,texto('p','Atende em: '+p.cidade));
 topo.append(iniciais,textos);conteudoPerfilPublico.append(topo);
 if(p.foto_path)baixarFoto(p.foto_path,iniciais,'Foto de perfil de '+p.nome,{atual,substituir:true}).catch(()=>{});
 if(p.descricao?.trim()){
  const descricao=texto('p',p.descricao);descricao.className='perfil-publico-descricao';conteudoPerfilPublico.append(texto('h3','Apresentação'),descricao);
 }
 if(p.especialidades.length){const lista=document.createElement('ul');for(const nome of p.especialidades)lista.append(texto('li',nome));conteudoPerfilPublico.append(texto('h3','Outros serviços'),lista);}
 if(p.emite_nota_fiscal){const aviso=texto('p','O profissional declara emitir nota fiscal para os serviços anunciados. Confirme as condições no orçamento.');aviso.className='perfil-publico-fiscal';conteudoPerfilPublico.append(aviso);}
 registrarGaleriaCatalogo(conteudoPerfilPublico,p.galeria,p.id,atual);
}
async function abrirPerfilPublico(id,necessitaNota=false,origem){
 if(!integrado||ocupado)return;
 limparPerfilPublico();idPerfilPublico=id;notaPerfilPublico=necessitaNota===true;origemPerfilPublico=origem;
 const versao=versaoPerfilPublico;const atual=()=>versaoPerfilPublico===versao&&!secaoPerfilPublico.hidden;
 mostrar('perfil-publico');statusPerfilPublico.textContent='Carregando perfil profissional…';
 try{
  const p=await lerPerfilPublico(id);if(!atual())return;
  if(notaPerfilPublico&&!p.emite_nota_fiscal)throw new Error('indisponivel');
  dadosPerfilPublico=p;renderizarPerfilPublico(p,atual);elemento('nota-perfil-publico').hidden=!notaPerfilPublico;
  solicitarPerfilPublico.disabled=false;statusPerfilPublico.textContent='Confira a apresentação e os trabalhos antes de solicitar o serviço.';
 }catch(e){if(atual())statusPerfilPublico.textContent=e.message==='indisponivel'
  ? 'Perfil indisponível para esta solicitação. Volte à busca e atualize os resultados.'
  : 'Não foi possível abrir o perfil. Volte à busca e tente novamente.';}
}
elemento('voltar-perfil-publico').addEventListener('click',()=>{
 const origem=origemPerfilPublico;limparPerfilPublico();mostrar('catalogo');
 if(origem?.isConnected&&typeof origem.focus==='function')origem.focus();
});
solicitarPerfilPublico.addEventListener('click',async()=>{
 if(ocupado||!dadosPerfilPublico||solicitarPerfilPublico.disabled)return;
 const id=idPerfilPublico,nota=notaPerfilPublico,versao=versaoPerfilPublico;
 const atual=()=>versaoPerfilPublico===versao&&!secaoPerfilPublico.hidden;
 solicitarPerfilPublico.disabled=true;statusPerfilPublico.textContent='Conferindo disponibilidade do perfil…';
 try{
  const p=await lerPerfilPublico(id);if(!atual())return;
  if(nota&&!p.emite_nota_fiscal){conteudoPerfilPublico.replaceChildren();dadosPerfilPublico=undefined;throw new Error('indisponivel');}
  if(ocupado){statusPerfilPublico.textContent='Aguarde a operação atual antes de solicitar o serviço.';return;}
  selecionarProfissional(p,nota);limparPerfilPublico();
 }catch(e){if(atual()){
  if(e.message==='indisponivel'){dadosPerfilPublico=undefined;conteudoPerfilPublico.replaceChildren();}
  statusPerfilPublico.textContent=e.message==='indisponivel'
   ? 'Perfil indisponível para esta solicitação. Volte à busca e atualize os resultados.'
   : 'Não foi possível confirmar o perfil. Tente novamente antes de solicitar o serviço.';
 }}finally{if(atual())solicitarPerfilPublico.disabled=!dadosPerfilPublico;}
});
window.addEventListener('pagehide',()=>{versaoPerfilPublico++;solicitarPerfilPublico.disabled=true;});
window.addEventListener('pageshow',evento=>{
 if(evento.persisted&&!secaoPerfilPublico.hidden&&idPerfilPublico)abrirPerfilPublico(idPerfilPublico,notaPerfilPublico,origemPerfilPublico);
});
