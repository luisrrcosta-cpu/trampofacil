import {bairroSeguroParaExibicao} from './triagem-central.js';
const origem = 'https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const api = 'https://asdszqtpydiowgerxwee.supabase.co';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const categorias = Object.freeze({eletricista:'Eletricista',encanador:'Encanador',chaveiro:'Chaveiro','manutencao-residencial':'Manutenção residencial'});
const estados = Object.freeze({novo:'Novo',aguardando_profissional:'Aguardando profissional',profissional_localizado:'Profissional localizado',em_atendimento:'Em atendimento',concluido:'Concluído',cancelado:'Cancelado'});
const avancos = Object.freeze({
  novo:[['aguardando_profissional','Iniciar busca de profissional']],
  aguardando_profissional:[['profissional_localizado','Marcar profissional localizado']],
  profissional_localizado:[['em_atendimento','Iniciar atendimento'],['aguardando_profissional','Voltar para a busca']],
  em_atendimento:[['concluido','Concluir chamado']],
});

export function conectarAcompanhamentoCentral(doc,controleSessao,config,obterOrigem,fetcher=fetch,confirmar=msg=>window.confirm(msg)) {
  const el=id=>doc.getElementById(id);
  const secao=el('acompanhamento-central'), seletor=el('grupo-acompanhamento-central');
  const lista=el('itens-acompanhamento-central'), status=el('status-acompanhamento-central');
  const anterior=el('anterior-acompanhamento-central'), proxima=el('proxima-acompanhamento-central');
  const consultar=el('atualizar-acompanhamento-central');
  const formBusca=el('form-protocolo-central');
  const campoProtocolo=formBusca.elements.namedItem('protocolo');
  const limparBusca=el('limpar-protocolo-central');
  const buscaStatus=el('status-protocolo-central'), buscaResultado=el('resultado-protocolo-central');
  let versaoBusca=0;
  let sessao, liberado=false, emCurso=false, versao=0, pagina=0, temMais=false, grupo='abertos';
  const permitido=()=>config?.centralAcompanhamento===true && config.ambiente==='homologacao'
    && config.url===api && config.autenticacaoPronta===true && obterOrigem()===origem
    && typeof config.chavePublicavel==='string' && /^sb_publishable_[A-Za-z0-9_-]{1,450}$/.test(config.chavePublicavel);
  const podeUsar=()=>!!sessao && liberado && permitido();

  function atualizar() {
    secao.hidden=!podeUsar();
    seletor.disabled=consultar.disabled=emCurso;
    anterior.disabled=emCurso || pagina===0;
    proxima.disabled=emCurso || !temMais;
    el('pagina-acompanhamento-central').textContent=lista.childElementCount ? 'Página '+(pagina+1) : '';
  }
  function limpar() { lista.replaceChildren(); temMais=false; atualizar(); }
  function trocarSessao(nova) {
    ++versao;
    sessao=nova;
    liberado=false;
    emCurso=false;
    pagina=0;
    seletor.value=grupo='abertos';
    status.textContent='';
    limparProtocolo(true);
    limpar();
  }
  function autorizarFila(atual, autorizada) {
    if (atual!==sessao || autorizada===liberado) return;
    liberado=autorizada;
    if (!liberado) {
      ++versao;
      emCurso=false;
      pagina=0;
      status.textContent='';
      limparProtocolo(true);
      limpar();
    } else atualizar();
  }
  const rpc=(nome,dados)=>controleSessao.requisitar(token=>fetcher(api+'/rest/v1/rpc/'+nome,{
    method:'POST', headers:{apikey:config.chavePublicavel,Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify(dados), credentials:'omit', redirect:'error', cache:'no-store', signal:AbortSignal.timeout(15000),
  }));

  function dadosValidos(dados,filtro) {
    if (!Array.isArray(dados) || dados.length>21) return false;
    const vistos=new Set();
    return dados.every(c=>{
      if (!c || Object.keys(c).sort().join(',')!=='bairro,categoria,criado_em,estado,id,urgencia'
        || typeof c.id!=='string' || !uuid.test(c.id) || vistos.has(c.id)
        || !Object.hasOwn(categorias,c.categoria) || !['urgente','programado'].includes(c.urgencia)
        || !(filtro==='protocolo' ? Object.hasOwn(estados,c.estado)
          : filtro==='abertos' ? Object.hasOwn(avancos,c.estado) : ['concluido','cancelado'].includes(c.estado))
        || typeof c.bairro!=='string' || c.bairro.trim().length<2 || c.bairro.length>80 || /[\u0000-\u001f\u007f-\u009f]/u.test(c.bairro)
        || typeof c.criado_em!=='string' || !Number.isFinite(Date.parse(c.criado_em))) return false;
      vistos.add(c.id);
      return true;
    });
  }
  function texto(tag,conteudo) {
    const node=doc.createElement(tag);node.textContent=conteudo;return node;
  }
  function montarCard(c, origemAcoes) {
    const card=doc.createElement('article');
    card.append(texto('h4',categorias[c.categoria]+' · '+bairroSeguroParaExibicao(c.bairro)),
      texto('p','Situação: '+estados[c.estado]+' · '+(c.urgencia==='urgente'?'Urgente':'Programado')),
      texto('p','Protocolo: '+c.id));
    if (origemAcoes && Object.hasOwn(avancos,c.estado)) {
      for (const [proximo,rotulo] of [...avancos[c.estado],['cancelado','Cancelar chamado']]) {
        const botao=texto('button',rotulo);
        botao.type='button';
        botao.addEventListener('click',()=>transitar(c,proximo,origemAcoes));
        card.append(botao);
      }
    }
    return card;
  }
  function exibir(dados) {
    for (const c of dados.slice(0,20)) lista.append(montarCard(c,grupo==='abertos'?'lista':null));
  }
  async function carregar(indice=0,aviso='') {
    if (!podeUsar() || emCurso || !Number.isInteger(indice) || indice<0 || indice>500) return;
    const chamada=++versao, filtro=grupo;
    emCurso=true;
    limpar();
    status.textContent='Carregando chamados…';
    try {
      const r=await rpc('central_consultar_acompanhamento',{p_grupo:filtro,p_limite:21,p_offset:indice*20});
      if(!r.ok)throw new Error('Consulta recusada');
      const dados=await r.json();
      if (chamada!==versao || !podeUsar()) return;
      if (!dadosValidos(dados,filtro)) throw new Error('Resposta inválida');
      pagina=indice;
      temMais=dados.length===21 && indice<500;
      exibir(dados);
      status.textContent=[aviso,dados.length?'':'Nenhum chamado neste grupo.'].filter(Boolean).join(' ');
    } catch {
      if (chamada===versao && podeUsar()) {
        pagina=0;
        status.textContent=[aviso,'Não foi possível consultar. Atualize o acompanhamento.'].filter(Boolean).join(' ');
      }
    } finally {
      if(chamada===versao){emCurso=false;atualizar();}
    }
  }
  async function transitar(c,proximo,origemAcoes) {
    const pelaBusca=origemAcoes==='protocolo';
    if (!podeUsar() || emCurso || (!pelaBusca && grupo!=='abertos')) return;
    if (pelaBusca && campoProtocolo.value.trim().toLowerCase()!==c.id) return;
    if (proximo==='cancelado' && !confirmar('Cancelar este chamado? Isso não envia mensagem nem gera estorno.')) return;
    const chamada=++versao;
    emCurso=true;
    limpar();
    limparProtocolo();
    const revisaoBusca=versaoBusca;
    status.textContent='Atualizando situação…';
    if (pelaBusca) buscaStatus.textContent='Atualizando situação…';
    let aviso='Situação atualizada.';
    try {
      const r=await rpc('central_transitar_chamado',{p_id:c.id,p_anterior:c.estado,p_novo:proximo});
      if (!r.ok) throw new Error('Alteração não confirmada');
    } catch {
      aviso='Não foi possível confirmar a alteração. Confira a situação antes de tentar novamente.';
    }
    if (chamada!==versao || !podeUsar()) return;
    emCurso=false;
    const reabrir=pelaBusca && revisaoBusca===versaoBusca && campoProtocolo.value.trim().toLowerCase()===c.id;
    await Promise.all([carregar(0,aviso), reabrir ? buscarProtocolo(true,aviso) : undefined]);
  }
  function limparProtocolo(apagar=false) {
    ++versaoBusca;
    if (apagar) formBusca.reset();
    formBusca.querySelector('button[type=submit]').disabled=false;
    buscaStatus.textContent='';
    buscaResultado.replaceChildren();
  }
  formBusca.addEventListener('input',()=>limparProtocolo());
  limparBusca.addEventListener('click',()=>limparProtocolo(true));
  formBusca.addEventListener('submit',evento=>{
    evento.preventDefault();
    return buscarProtocolo();
  });
  function abrirProtocolo(protocolo) {
    if (!podeUsar() || typeof protocolo !== 'string' || !uuid.test(protocolo)) return;
    const valor=protocolo.toLowerCase();
    const emBusca=formBusca.querySelector('button[type=submit]').disabled;
    const igual=campoProtocolo.value.trim().toLowerCase()===valor;
    campoProtocolo.value=valor;
    campoProtocolo.focus();
    if (emBusca && igual) return;
    return buscarProtocolo(true);
  }
  async function buscarProtocolo(substituir=false,aviso='') {
    if (!podeUsar() || (!substituir && formBusca.querySelector('button[type=submit]').disabled)) return;
    limparProtocolo();
    const protocolo=campoProtocolo.value.trim().toLowerCase();
    if (!uuid.test(protocolo)) {
      buscaStatus.textContent='Informe o protocolo completo do chamado.';
      return;
    }
    const chamada=versaoBusca;
    formBusca.querySelector('button[type=submit]').disabled=true;
    buscaStatus.textContent='Buscando protocolo…';
    try {
      const r=await rpc('central_consultar_protocolo',{p_id:protocolo});
      if (!r.ok) throw new Error('Consulta recusada');
      const dados=await r.json();
      if (chamada!==versaoBusca || !podeUsar()) return;
      if (!dadosValidos(dados,'protocolo') || dados.length>1 || (dados.length===1 && dados[0].id!==protocolo)) {
        throw new Error('Resposta inválida');
      }
      if (dados.length) buscaResultado.append(montarCard(dados[0],'protocolo'));
      buscaStatus.textContent=[aviso,dados.length ? 'Chamado encontrado.' : 'Nenhum chamado para esse protocolo.'].filter(Boolean).join(' ');
    } catch {
      if (chamada===versaoBusca && podeUsar()) buscaStatus.textContent=[aviso,'Não foi possível consultar este protocolo.'].filter(Boolean).join(' ');
    } finally {
      if (chamada===versaoBusca) formBusca.querySelector('button[type=submit]').disabled=false;
    }
  }
  seletor.addEventListener('change',()=>{
    if (emCurso) return;
    grupo=seletor.value==='encerrados'?'encerrados':'abertos';
    carregar();
  });
  consultar.addEventListener('click',()=>carregar());
  anterior.addEventListener('click',()=>carregar(pagina-1));
  proxima.addEventListener('click',()=>carregar(pagina+1));
  trocarSessao(undefined);
  return Object.freeze({trocarSessao,autorizarFila,abrirProtocolo});
}
