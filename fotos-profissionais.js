'use strict';

const bucketFotos='fotos-profissionais';
let versaoFotos=0, fotoEscolhida, tentativaFoto;
const urlsFotos=new Set();
const fotosRevisadas=new WeakSet();
let moduloImagem;
const imagemFoto=()=>moduloImagem??=import('./foto-imagem.js').catch(erro=>{moduloImagem=undefined;throw erro;});
function fotoCaminhoValido(caminho,id){
 return typeof caminho==='string'&&caminho.length===77&&/^[0-9a-f-]{36}\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jpg$/.test(caminho)&&(!id||caminho.startsWith(id+'/'));
}
function revogarFoto(item){URL.revokeObjectURL(item.url);urlsFotos.delete(item);}
new MutationObserver(()=>{for(const item of urlsFotos)if(item.elemento&&!item.elemento.isConnected)revogarFoto(item);}).observe(document.body,{childList:true,subtree:true});
function atualizarAcoesFoto(){elemento('salvar-foto-profissional').disabled=!fotoEscolhida||carregandoPerfil||ocupado;}
function limparFotoProfissional(){
 versaoFotos++;fotoEscolhida=undefined;tentativaFoto=undefined;
 const area=elemento('foto-profissional');area.hidden=true;
 elemento('foto-profissional-arquivo').value='';elemento('foto-profissional-previa').replaceChildren();elemento('status-foto-profissional').textContent='';
}
function limparFotosSessao(){if(typeof limparGaleriaProfissional==='function')limparGaleriaProfissional();limparFotoProfissional();for(const item of urlsFotos)revogarFoto(item);}
window.addEventListener('pagehide',limparFotosSessao);
async function requisitarStorage(caminho,{metodo='GET',body,tipo='application/json',token}={}){
 if(!integrado)throw new Error('Integração indisponível.');
 const headers={apikey:config.chavePublicavel};
 if(token)headers.Authorization='Bearer '+token;
 if(body!==undefined)headers['Content-Type']=tipo;
 if(metodo==='POST'){headers['x-upsert']='false';headers['cache-control']='max-age=0';}
 return fetch(config.url+'/storage/v1/'+caminho,{method:metodo,headers,body,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
}
async function mostrarImagemFoto(blob,ancora,alt,atual=()=>true,substituir=false){
 const img=document.createElement('img');img.alt=alt;img.width=64;img.height=64;img.className='profissional-foto';img.decoding='async';
 const item={url:URL.createObjectURL(blob),elemento:null};urlsFotos.add(item);img.src=item.url;
 try{
  await img.decode();
  if(!atual()||!ancora.isConnected||!urlsFotos.has(item))return false;
  if(substituir)ancora.replaceWith(img);else ancora.replaceChildren(img);
  item.elemento=img;return true;
 }finally{if(!item.elemento)revogarFoto(item);}
}
async function baixarFoto(caminho,ancora,alt,{token,atual,substituir}={}){
 if(!fotoCaminhoValido(caminho))return false;
 const r=await requisitarStorage('object/authenticated/'+bucketFotos+'/'+caminho,{token});
 if(!r.ok||r.headers.get('Content-Type')?.split(';')[0]!=='image/jpeg')return false;
 const limite=262144;
 if(Number(r.headers.get('Content-Length'))>limite)return false;
 const blob=await r.blob();if(blob.size>limite)return false;
 const imagem=await imagemFoto();const normalizada=await imagem.prepararFoto(blob,512);
 return mostrarImagemFoto(normalizada,ancora,alt,atual,substituir);
}
async function registrarFotoCatalogo(card,id){
 const versao=versaoFotos;const atual=()=>versaoFotos===versao&&card.isConnected;
 try{
  const r=await enviar('/rest/v1/catalogo_profissionais?'+new URLSearchParams({id:'eq.'+id,select:'foto_path,galeria',limit:'1'}),undefined,undefined,undefined,'GET');
  if(!r.ok||!atual())return;
  const linhas=await r.json();if(!atual()||!Array.isArray(linhas)||linhas.length!==1)return;
  if(typeof registrarGaleriaCatalogo==='function')registrarGaleriaCatalogo(card,linhas[0]?.galeria??[],id,atual);
  if(!fotoCaminhoValido(linhas[0]?.foto_path,id))return;
  const ancora=card.querySelector('.profissional-iniciais');
  if(ancora)await baixarFoto(linhas[0].foto_path,ancora,'Foto de perfil de '+card.querySelector('h3').textContent,{atual,substituir:true});
 }catch{/* A apresentação por iniciais permanece disponível. */}
}
async function registrarFotoRevisao(card,item){
 if(!item.perfil.foto_path)return;
 const previa=document.createElement('div');card.append(previa);
 const estado=texto('p','Carregando foto para análise…');card.append(estado);
 const sessao=sessaoServicos;const atual=()=>sessaoServicos===sessao&&card.isConnected;
 try{
  const ok=await baixarFoto(item.perfil.foto_path,previa,'Foto enviada por '+item.perfil.nome,{token:sessao?.token,atual});
  if(!atual())return;
  if(ok){fotosRevisadas.add(item);estado.textContent='Foto enviada para análise. Não comprova identidade.';}
  else estado.textContent='Não foi possível abrir a foto. Atualize a fila antes de aprovar.';
 }catch{if(atual())estado.textContent='Não foi possível abrir a foto. Atualize a fila antes de aprovar.';}
}
async function carregarAreaFoto(registro,atual){
 limparFotoProfissional();
 if(!registro.id||!/^[0-9a-f-]{36}$/.test(registro.id))return;
 const versao=versaoFotos;const vigente=()=>atual()&&versaoFotos===versao;
 elemento('foto-profissional').hidden=false;
 elemento('remover-foto-profissional').hidden=!registro.foto_path;
 elemento('salvar-foto-profissional').disabled=true;
 if(!registro.foto_path)return;
 try{const ok=await baixarFoto(registro.foto_path,elemento('foto-profissional-previa'),'Sua foto de perfil',{token:sessaoServicos?.token,atual:vigente});
  if(vigente()&&!ok)elemento('status-foto-profissional').textContent='Foto salva, mas a prévia não pôde ser carregada.';
 }catch{if(vigente())elemento('status-foto-profissional').textContent='Não foi possível carregar a foto salva.';}
}
elemento('foto-profissional-arquivo').addEventListener('change',async evento=>{
 if(ocupado||carregandoPerfil||perfilEmTela?.tipo!=='profissional')return;
 const arquivo=evento.target.files?.[0];fotoEscolhida=undefined;tentativaFoto=undefined;
 if(!arquivo)return;
 const perfil=perfilEmTela,versao=++versaoFotos,sessao=sessaoServicos;
 const atual=()=>perfilEmTela===perfil&&sessaoServicos===sessao&&versaoFotos===versao;
 carregandoPerfil=true;bloquear(secaoPerfil,true);elemento('status-foto-profissional').textContent='Preparando foto…';
 try{
  const imagem=await imagemFoto();const foto=await imagem.prepararFoto(arquivo);
  if(!atual())return;fotoEscolhida=foto;
  await mostrarImagemFoto(foto,elemento('foto-profissional-previa'),'Prévia da foto escolhida',atual);
  if(atual())elemento('status-foto-profissional').textContent='Confira a foto e toque em Salvar foto. Ela ainda não foi enviada.';
 }catch{if(atual())elemento('status-foto-profissional').textContent='Use uma foto JPEG ou PNG de até 5 MB e 4096 × 4096 pixels.';}
 finally{if(atual()){carregandoPerfil=false;bloquear(secaoPerfil,false);evento.target.value='';elemento('salvar-foto-profissional').disabled=!fotoEscolhida;}}
});
async function limparArquivoFoto(caminho,token){
 if(!fotoCaminhoValido(caminho))return;
 try{await requisitarStorage('object/'+bucketFotos,{metodo:'DELETE',token,body:JSON.stringify({prefixes:[caminho]})});}catch{/* Falha de limpeza não autoriza apagar outro caminho ou repetir a gravação. */}
}
async function alterarFotoProfissional(remover=false){
 const perfil=perfilEmTela,sessao=sessaoServicos;
 if(ocupado||carregandoPerfil||perfil?.tipo!=='profissional'||!perfil.id||perfil.usuario!==sessao?.usuario||(!remover&&!fotoEscolhida))return;
 if(perfilTemAlteracoes()){elemento('status-foto-profissional').textContent='Salve ou descarte as alterações do cadastro antes de mudar a foto.';return;}
 if(remover&&!perfil.foto_path)return;
 if(!window.confirm(remover?'Remover sua foto do perfil? O perfil precisará de nova análise.':'Salvar esta foto no seu perfil? Use somente sua própria foto. A publicação dependerá de nova análise.'))return;
 const versao=versaoFotos;const atual=()=>perfilEmTela===perfil&&sessaoServicos===sessao&&versaoFotos===versao;
 const antigo=perfil.foto_path??null;
 if(!remover&&!tentativaFoto)tentativaFoto={caminho:perfil.id+'/'+crypto.randomUUID()+'.jpg',enviada:false};
 const caminho=remover?null:tentativaFoto.caminho;
 carregandoPerfil=true;bloquear(secaoPerfil,true);elemento('status-foto-profissional').textContent=remover?'Removendo foto…':'Salvando foto…';
 let salvo=false;
 try{
  if(!remover&&!tentativaFoto.enviada){
   const r=await controleSessao.requisitar(token=>requisitarStorage('object/'+bucketFotos+'/'+caminho,{metodo:'POST',body:fotoEscolhida,tipo:'image/jpeg',token}));
   if(!atual())return;if(r.status===401){exigirNovoLogin('perfil');return;}
   let duplicada=r.status===409;
   if(!r.ok&&!duplicada&&r.status===400){const erro=await r.json().catch(()=>null);duplicada=erro?.error==='Duplicate'&&String(erro?.statusCode)==='409';}
   if(!atual())return;if(!r.ok&&!duplicada)throw new Error();tentativaFoto.enviada=true;
  }
  const filtros=new URLSearchParams({usuario_id:'eq.'+perfil.usuario,foto_path:antigo===null?'is.null':'eq.'+antigo,foto_objeto_id:perfil.foto_objeto_id?'eq.'+perfil.foto_objeto_id:'is.null',select:'usuario_id,foto_path'});
  const r=await controleSessao.requisitar(token=>enviar('/rest/v1/profissionais?'+filtros,{foto_path:caminho},token,'return=representation','PATCH'));
  if(!atual())return;if(r.status===401){exigirNovoLogin('perfil');return;}if(!r.ok)throw new Error();
  const linhas=await r.json();if(!atual())return;
  salvo=Array.isArray(linhas)&&linhas.length===1&&linhas[0]?.usuario_id===perfil.usuario&&linhas[0].foto_path===caminho;
  if(!salvo){
   const consulta=await apiPerfil('profissional',perfil.usuario);if(!consulta.ok)throw new Error();const salvas=await consulta.json();
   if(!atual())return;salvo=Array.isArray(salvas)&&salvas.length===1&&salvas[0]?.usuario_id===perfil.usuario&&salvas[0].foto_path===caminho;
  }
  if(!salvo)throw new Error();
  if(antigo&&antigo!==caminho&&atual())await limparArquivoFoto(antigo,sessao.token);
 }catch{if(atual())elemento('status-foto-profissional').textContent='Não foi possível confirmar a mudança da foto. Atualize seu cadastro para conferir antes de repetir.';}
 finally{if(atual()){carregandoPerfil=false;bloquear(secaoPerfil,false);elemento('salvar-foto-profissional').disabled=!fotoEscolhida;}}
 if(salvo&&atual()){
  await carregarPerfil();
  if(sessaoServicos===sessao)elemento('status-foto-profissional').textContent=remover?'Foto retirada do perfil. A publicação depende de nova análise.':'Foto salva. A publicação depende de nova análise.';
 }
}
elemento('salvar-foto-profissional').addEventListener('click',()=>alterarFotoProfissional());
elemento('remover-foto-profissional').addEventListener('click',()=>alterarFotoProfissional(true));

