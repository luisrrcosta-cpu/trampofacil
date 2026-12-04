'use strict';

let versaoGaleria=0,imagemGaleria,tentativaGaleria;
const galeriasRevisadas=new WeakSet();
function atualizarAcoesGaleria(){elemento('salvar-trabalho').disabled=!imagemGaleria||carregandoPerfil||ocupado||(perfilEmTela?.galeria?.length??0)>=limiteGaleria;}
function limparGaleriaProfissional(){
 versaoGaleria++;imagemGaleria=undefined;tentativaGaleria=undefined;
 elemento('galeria-profissional').hidden=true;elemento('galeria-arquivo').value='';elemento('galeria-legenda').value='';
 elemento('galeria-previa').replaceChildren();elemento('galeria-salva').replaceChildren();elemento('status-galeria-profissional').textContent='';
}
async function figurasGaleria(lista,raiz,{token,atual=()=>true,editar=false,perfil}={}){
 const resultados=await Promise.allSettled(lista.map(async(item,indice)=>{
  const figura=document.createElement('figure'),imagem=document.createElement('div');figura.className='galeria-item';imagem.className='galeria-imagem';
  figura.append(imagem,texto('figcaption',item.legenda));raiz.append(figura);
  const aviso=texto('p','Carregando imagem…');aviso.setAttribute('role','status');figura.append(aviso);
  if(editar){
   const label=texto('label','Descrição do trabalho '+(indice+1));
   const campo=document.createElement('input');campo.type='text';campo.maxLength=120;campo.value=item.legenda;label.append(campo);figura.append(label);
   figura.append(botaoAcao('Salvar descrição do trabalho '+(indice+1),()=>{
    if(perfilEmTela!==perfil)return;
    try{const legenda=legendaGaleria(campo.value);gravarGaleria(perfil.galeria.map(x=>x.foto_path===item.foto_path?{...x,legenda}:x),{mensagem:'Salvar esta descrição? A galeria precisará de nova análise.'});}
    catch(e){elemento('status-galeria-profissional').textContent=e.message;}
   }));
   figura.append(botaoAcao('Remover trabalho '+(indice+1),()=>{
    if(perfilEmTela===perfil)gravarGaleria(perfil.galeria.filter(x=>x.foto_path!==item.foto_path),{limpar:item.foto_path,mensagem:'Remover este trabalho da galeria? O perfil precisará de nova análise.'});
   }));
  }
  try{
   const ok=await baixarFoto(item.foto_path,imagem,'Trabalho '+(indice+1)+': '+item.legenda,{token,atual});
   if(atual())aviso.textContent=ok?'':'Imagem indisponível. Atualize para tentar novamente.';
   return ok&&atual();
  }catch{if(atual())aviso.textContent='Imagem indisponível. Atualize para tentar novamente.';return false;}
 }));
 return resultados.every(r=>r.status==='fulfilled'&&r.value===true);
}
async function carregarAreaGaleria(registro,atual){
 limparGaleriaProfissional();if(!registro.id||!/^[0-9a-f-]{36}$/.test(registro.id))return;
 const lista=registro.galeria??[];if(!galeriaValida(lista,registro.id))throw new Error('Galeria inválida.');
 const versao=versaoGaleria,perfil=perfilEmTela;const vigente=()=>atual()&&versaoGaleria===versao&&perfilEmTela===perfil;
 elemento('galeria-profissional').hidden=false;elemento('galeria-contagem').textContent=lista.length+' de '+limiteGaleria+' trabalhos salvos.';
 await figurasGaleria(lista,elemento('galeria-salva'),{token:sessaoServicos?.token,atual:vigente,editar:true,perfil});
}
function registrarGaleriaCatalogo(card,lista,id,atual){
 if(!galeriaValida(lista,id)||!lista.length)return;
 const detalhes=document.createElement('details');detalhes.className='galeria-catalogo';
 detalhes.append(texto('summary','Trabalhos realizados ('+lista.length+')'));
 const raiz=document.createElement('div');raiz.className='galeria-grade';detalhes.append(raiz);card.append(detalhes);
 let carregando=false,carregada=false;
 detalhes.addEventListener('toggle',async()=>{
  if(!detalhes.open||carregando||carregada||!atual())return;
  carregando=true;raiz.replaceChildren();
  try{carregada=await figurasGaleria(lista,raiz,{atual});}finally{carregando=false;}
 });
}
async function registrarGaleriaRevisao(card,item){
 const lista=item.perfil.galeria??[];if(!lista.length)return;
 const raiz=document.createElement('div');raiz.className='galeria-grade';card.append(texto('h4','Trabalhos enviados para análise'),raiz);
 const estado=texto('p','Carregando trabalhos para análise…');estado.setAttribute('role','status');card.append(estado);
 const sessao=sessaoServicos;const atual=()=>sessaoServicos===sessao&&card.isConnected;
 const ok=await figurasGaleria(lista,raiz,{token:sessao?.token,atual});
 if(!atual())return;
 if(ok){galeriasRevisadas.add(item);estado.textContent='Imagens carregadas para análise. A galeria é uma apresentação do profissional, sem comprovação de autoria pela plataforma.';}
 else estado.textContent='Não foi possível abrir todos os trabalhos. Atualize a fila antes de aprovar.';
}
elemento('galeria-arquivo').addEventListener('change',async evento=>{
 if(ocupado||carregandoPerfil||perfilEmTela?.tipo!=='profissional')return;
 imagemGaleria=undefined;tentativaGaleria=undefined;const arquivo=evento.target.files?.[0];
 if(!arquivo){atualizarAcoesGaleria();return;}
 if(perfilEmTela.galeria.length>=limiteGaleria){evento.target.value='';elemento('status-galeria-profissional').textContent='A galeria já tem seis trabalhos. Remova um antes de adicionar outro.';atualizarAcoesGaleria();return;}
 const perfil=perfilEmTela,sessao=sessaoServicos,versao=++versaoGaleria;
 const atual=()=>perfilEmTela===perfil&&sessaoServicos===sessao&&versaoGaleria===versao;
 carregandoPerfil=true;bloquear(secaoPerfil,true);elemento('status-galeria-profissional').textContent='Preparando imagem do trabalho…';
 try{
  const modulo=await imagemFoto();const blob=await modulo.prepararFoto(arquivo);if(!atual())return;imagemGaleria=blob;
  await mostrarImagemFoto(blob,elemento('galeria-previa'),'Prévia do trabalho escolhido',atual);
  if(atual())elemento('status-galeria-profissional').textContent='Confira a imagem, descreva o trabalho e toque em Adicionar trabalho. Nada foi enviado ainda.';
 }catch{if(atual())elemento('status-galeria-profissional').textContent='Use JPEG ou PNG de até 5 MB e 4096 × 4096 pixels.';}
 finally{if(atual()){carregandoPerfil=false;bloquear(secaoPerfil,false);evento.target.value='';atualizarAcoesFoto();atualizarAcoesGaleria();}}
});
async function gravarGaleria(nova,{adicionar=false,limpar,mensagem='Adicionar este trabalho? A publicação dependerá de nova análise.'}={}){
 const perfil=perfilEmTela,sessao=sessaoServicos;
 if(ocupado||carregandoPerfil||perfil?.tipo!=='profissional'||!perfil.id||perfil.usuario!==sessao?.usuario)return;
 if(perfilTemAlteracoes()){elemento('status-galeria-profissional').textContent='Salve ou descarte as alterações do cadastro antes de mudar a galeria.';return;}
 if(adicionar){
  if(!imagemGaleria||perfil.galeria.length>=limiteGaleria)return;
  let legenda;try{legenda=legendaGaleria(elemento('galeria-legenda').value);}catch(e){elemento('status-galeria-profissional').textContent=e.message;return;}
  if(!tentativaGaleria)tentativaGaleria={caminho:perfil.id+'/'+crypto.randomUUID()+'.jpg',enviada:false};
  nova=[...perfil.galeria,{foto_path:tentativaGaleria.caminho,legenda}];
 }
 if(!galeriaValida(nova,perfil.id,true)){elemento('status-galeria-profissional').textContent='Galeria inválida. Atualize o cadastro antes de tentar novamente.';return;}
 if(!window.confirm(mensagem))return;
 const versao=versaoGaleria;const atual=()=>perfilEmTela===perfil&&sessaoServicos===sessao&&versaoGaleria===versao;
 carregandoPerfil=true;bloquear(secaoPerfil,true);elemento('status-galeria-profissional').textContent='Salvando galeria…';let salvo=false;
 try{
  if(adicionar&&!tentativaGaleria.enviada){
   const r=await controleSessao.requisitar(token=>requisitarStorage('object/'+bucketFotos+'/'+tentativaGaleria.caminho,{metodo:'POST',body:imagemGaleria,tipo:'image/jpeg',token}));
   if(!atual())return;if(r.status===401){exigirNovoLogin('perfil');return;}
   let duplicada=r.status===409;
   if(!r.ok&&!duplicada&&r.status===400){const e=await r.json().catch(()=>null);duplicada=e?.error==='Duplicate'&&String(e?.statusCode)==='409';}
   if(!atual())return;if(!r.ok&&!duplicada)throw new Error();tentativaGaleria.enviada=true;
  }
  const r=await controleSessao.requisitar(token=>enviar('/rest/v1/rpc/atualizar_galeria_profissional',{esperada:perfil.galeria,nova},token));
  if(!atual())return;if(r.status===401){exigirNovoLogin('perfil');return;}
  if(r.ok){const resultado=await r.json();salvo=atual()&&resultado?.usuario_id===perfil.usuario&&galeriaValida(resultado.galeria,perfil.id)&&galeriasCorrespondem(nova,resultado.galeria);}
  else if(r.status===409){
   const consulta=await apiPerfil('profissional',perfil.usuario);if(!consulta.ok)throw new Error();const linhas=await consulta.json();
   salvo=atual()&&Array.isArray(linhas)&&linhas.length===1&&linhas[0]?.usuario_id===perfil.usuario&&galeriasCorrespondem(nova,linhas[0].galeria);
  }
  if(!salvo)throw new Error();if(limpar&&atual())await limparArquivoFoto(limpar,sessao.token);
 }catch{if(atual())elemento('status-galeria-profissional').textContent='Não foi possível confirmar a galeria. Atualize o cadastro e confira antes de repetir.';}
 finally{if(atual()){carregandoPerfil=false;bloquear(secaoPerfil,false);atualizarAcoesFoto();atualizarAcoesGaleria();}}
 if(salvo&&atual()){await carregarPerfil();if(sessaoServicos===sessao)elemento('status-galeria-profissional').textContent='Galeria salva. As alterações dependem de nova análise antes de aparecer na busca.';}
}
elemento('salvar-trabalho').addEventListener('click',()=>gravarGaleria(undefined,{adicionar:true}));
