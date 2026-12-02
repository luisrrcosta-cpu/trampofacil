'use strict';

let versaoSessaoContratos = 0;

function limparContratosSessao() {
  versaoSessaoContratos++;
}

function validarCatalogoMinutas(dados) {
  if (!dados || !Array.isArray(dados.minutas) || dados.minutas.length > 100) return false;
  return dados.minutas.every(minuta => minuta &&
    typeof minuta.versao === 'string' && /^[a-z0-9][a-z0-9._-]{0,63}$/.test(minuta.versao) &&
    typeof minuta.texto_integral === 'string' && minuta.texto_integral.trim().length >= 10 &&
    minuta.texto_integral.length <= 65536 && typeof minuta.hash_sha256 === 'string' &&
    /^[0-9a-f]{64}$/.test(minuta.hash_sha256));
}

function formularioCriarContrato({pedido,papel,sessao,painel,estado,lista}) {
  if (!['proposta','aceita'].includes(pedido.status) || !Number.isSafeInteger(pedido.valor_centavos) ||
      pedido.valor_centavos < 100 || pedido.valor_centavos > 100000000) return;
  const detalhes = document.createElement('details');
  detalhes.append(texto('summary','Preparar rascunho de contrato'));
  const carregar = botaoAcao('Verificar minutas confiáveis', async () => {
    carregar.disabled = true;
    estado.status.textContent = 'Consultando o catálogo privado de minutas…';
    const sessaoAtual = versaoSessaoContratos;
    try {
      const resposta = await controleSessao.requisitar(token => enviar('/rest/v1/rpc/listar_minutas_contrato_rascunho', {
        p_solicitacao_id: pedido.id,
      }, token));
      if (sessaoServicos !== sessao || sessaoAtual !== versaoSessaoContratos || !painel.isConnected) return;
      if (resposta.status === 401) {exigirNovoLogin('solicitacoes');return;}
      if (!resposta.ok) throw new Error('Catálogo indisponível');
      const dados = await resposta.json();
      if (!validarCatalogoMinutas(dados)) throw new Error('Catálogo inválido');
      if (!dados.minutas.length) {
        estado.status.textContent = 'Nenhuma minuta confiável está habilitada. Nenhuma versão de contrato foi criada.';
        return;
      }
      const formulario = document.createElement('form');
      const seletor = document.createElement('select');
      seletor.required = true;
      seletor.setAttribute('aria-label','Minuta confiável');
      seletor.append(new Option('Escolha uma minuta cadastrada',''));
      for (const minuta of dados.minutas) seletor.append(new Option('Versão '+minuta.versao,minuta.versao));
      const textoMinuta = document.createElement('pre');
      textoMinuta.setAttribute('aria-label','Texto integral da minuta selecionada');
      seletor.addEventListener('change', async () => {
        const minuta = dados.minutas.find(item => item.versao === seletor.value);
        textoMinuta.textContent = minuta?.texto_integral ?? '';
        if (minuta && await sha256TextoContrato(minuta.texto_integral) !== minuta.hash_sha256) {
          textoMinuta.textContent = 'Falha na verificação da minuta. Não prossiga.';
          enviarContrato.disabled = true;
        } else enviarContrato.disabled = !minuta;
      });
      const campo = (rotulo,tipo,valor='') => {
        const label = texto('label',rotulo);
        const input = document.createElement(tipo === 'textarea' ? 'textarea' : 'input');
        if (tipo !== 'textarea') input.type = tipo;
        input.required = true; input.value = valor; label.append(input);
        return {label,input};
      };
      const escopo = campo('Serviço e escopo','textarea',`${pedido.titulo}\n\n${pedido.descricao}`);
      const materiaisDescricao = campo('Materiais e responsabilidade pelo fornecimento','textarea','Não se aplica.');
      const maoObra = campo('Mão de obra (centavos)','number',String(pedido.valor_centavos));
      maoObra.input.min='0';maoObra.input.max=String(pedido.valor_centavos);maoObra.input.step='1';
      const materiais = campo('Materiais (centavos)','number','0');
      materiais.input.min='0';materiais.input.max=String(pedido.valor_centavos);materiais.input.step='1';
      const inicio = campo('Início previsto','date');
      const fim = campo('Fim previsto','date');
      const condicoes = campo('Condições adicionais','textarea','Condições específicas a serem revisadas pelas partes antes do aceite.');
      const total = texto('p','Total do orçamento: '+new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(pedido.valor_centavos/100));
      const confirmacao = document.createElement('input');confirmacao.type='checkbox';
      const ler = texto('label','Li a minuta integral e desejo criar somente um rascunho para revisão.');
      ler.className='contrato-confirmacao';ler.prepend(confirmacao);
      const erro = texto('p','');erro.setAttribute('role','alert');
      const enviarContrato = texto('button','Criar rascunho');enviarContrato.type='submit';enviarContrato.disabled=true;
      formulario.append(seletor,textoMinuta,escopo.label,materiaisDescricao.label,maoObra.label,materiais.label,inicio.label,fim.label,condicoes.label,total,ler,erro,enviarContrato);
      formulario.addEventListener('submit',evento=>{
        evento.preventDefault();erro.textContent='';
        if (!confirmacao.checked) {erro.textContent='Leia a minuta e marque a confirmação para continuar.';return;}
        criarVersaoContrato({pedido,papel,sessao,painel,estado,lista,dados,seletor,escopo:escopo.input,
          materiaisDescricao:materiaisDescricao.input,maoObra:maoObra.input,materiais:materiais.input,
          inicio:inicio.input,fim:fim.input,condicoes:condicoes.input,botao:enviarContrato,erro});
      });
      detalhes.append(formulario);
      estado.status.textContent='Minuta verificada. Revise os dados e o texto integral; criar o rascunho não registra aceite.';
    } catch {
      if (painel.isConnected && sessaoServicos === sessao && sessaoAtual === versaoSessaoContratos)
        estado.status.textContent='Não foi possível consultar uma minuta confiável. Nenhuma versão foi criada.';
    } finally {carregar.disabled=false;}
  });
  detalhes.append(carregar);
  lista.before(detalhes);
}

async function criarVersaoContrato({pedido,papel,sessao,painel,estado,lista,dados,seletor,escopo,materiaisDescricao,maoObra,materiais,inicio,fim,condicoes,botao,erro}) {
  if (ocupado || estado.carregando || !sessaoServicos || sessaoServicos !== sessao ||
      papelNaContratacao(pedido,sessaoServicos.usuario) !== papel || !['proposta','aceita'].includes(pedido.status)) return;
  estado.carregando=true;botao.disabled=true;estado.status.textContent='Validando e criando rascunho…';
  const sessaoAtual=versaoSessaoContratos;
  try {
    const minuta=dados.minutas.find(item=>item.versao===seletor.value);
    if(!minuta || await sha256TextoContrato(minuta.texto_integral)!==minuta.hash_sha256) throw new Error('Minuta inválida.');
    const {prepararRascunhoContrato,uuidIdempotenciaRascunhoContrato}=await import('./contratos-core.js');
    const entrada={
      solicitacao_id:pedido.id,cliente_usuario_id:pedido.cliente_usuario_id,
      profissional_usuario_id:pedido.profissional_usuario_id,versao_minuta:minuta.versao,
      escopo:escopo.value,materiais_descricao:materiaisDescricao.value,
      mao_obra_centavos:Number(maoObra.value),materiais_centavos:Number(materiais.value),
      total_centavos:pedido.valor_centavos,inicio_previsto:inicio.value,fim_previsto:fim.value,condicoes:condicoes.value,
    };
    const snapshot=prepararRascunhoContrato(entrada);
    const operacaoId=await uuidIdempotenciaRascunhoContrato(sessao.usuario,entrada);
    const resposta=await controleSessao.requisitar(token=>enviar('/rest/v1/rpc/criar_contrato_rascunho',{
      p_operacao_id:operacaoId,p_snapshot:snapshot,
    },token));
    if(sessaoServicos!==sessao||sessaoAtual!==versaoSessaoContratos||!painel.isConnected)return;
    if(resposta.status===401){exigirNovoLogin('solicitacoes');return;}
    if(resposta.status===409)throw new Error('A solicitação mudou. Atualize a lista e tente novamente.');
    if(!resposta.ok)throw new Error('O servidor recusou o rascunho. Atualize a solicitação e tente novamente.');
    const resultado=await resposta.json(),versao=resultado?.contrato;
    if(typeof resultado?.repetido!=='boolean'||!versao||versao.solicitacao_id?.toLowerCase()!==pedido.id.toLowerCase()||
      versao.snapshot?.versao_minuta!==minuta.versao||versao.minuta_hash_sha256!==minuta.hash_sha256||
      !uuidContrato(versao.id)) throw new Error('Resposta do servidor inválida.');
    estado.carregando=false;
    await consultarVersoesContrato({pedido,papel,sessao,painel,estado,lista,botaoConsulta:estado.botaoConsulta});
  } catch(falha) {
    if(painel.isConnected&&sessaoServicos===sessao&&sessaoAtual===versaoSessaoContratos){
      erro.textContent=falha.message||'Não foi possível confirmar o resultado. Repita a mesma operação sem alterar os dados.';
      estado.status.textContent='O rascunho pode ter sido registrado; uma repetição com os mesmos dados reutiliza a chave idempotente.';
    }
  } finally {if(sessaoServicos===sessao&&sessaoAtual===versaoSessaoContratos){estado.carregando=false;if(botao.isConnected)botao.disabled=false;}}
}

function uuidContrato(valor) {
  return typeof valor === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(valor);
}

function sha256TextoContrato(valor) {
  if (!globalThis.crypto?.subtle || typeof TextEncoder !== 'function') return Promise.resolve(null);
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(valor)).then(bytes =>
    Array.from(new Uint8Array(bytes), parte => parte.toString(16).padStart(2,'0')).join(''));
}

function normalizarJsonContrato(valor) {
  if (Array.isArray(valor)) return valor.map(normalizarJsonContrato);
  if (valor && typeof valor === 'object') return Object.fromEntries(
    Object.keys(valor).sort().map(chave => [chave,normalizarJsonContrato(valor[chave])]));
  return valor;
}

function dataContratoValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(valor + 'T00:00:00.000Z');
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0,10) === valor;
}

function instanteContratoValido(valor) {
  if (typeof valor !== 'string' || valor.length > 40) return false;
  const partes = /^(\d{4})-(\d{2})-(\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(valor);
  if (!partes) return false;
  const ano = Number(partes[1]), mes = Number(partes[2]), dia = Number(partes[3]);
  const diasNoMes = mes === 2 ? ((ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0 ? 29 : 28)
    : [4, 6, 9, 11].includes(mes) ? 30 : 31;
  return mes >= 1 && mes <= 12 && dia >= 1 && dia <= diasNoMes && Number.isFinite(Date.parse(valor));
}

function textoContratoValido(valor, minimo = 0) {
  return typeof valor === 'string' && valor.trim().length >= minimo && valor.length <= 20000;
}

async function respostaContratosValida(dados, pedido) {
  if (!dados || typeof dados !== 'object' || typeof dados.solicitacao_id !== 'string' ||
      dados.solicitacao_id.toLowerCase() !== pedido.id.toLowerCase() ||
      !Array.isArray(dados.contratos) || dados.contratos.length > 50 || typeof dados.tem_mais !== 'boolean' ||
      (dados.tem_mais && dados.contratos.length === 0)) return false;
  const ids = new Set();
  let revisaoAnterior = Number.POSITIVE_INFINITY;
  for (const versao of dados.contratos) {
    if (!versao || !uuidContrato(versao.id) || typeof versao.solicitacao_id !== 'string' ||
        versao.solicitacao_id.toLowerCase() !== pedido.id.toLowerCase() ||
        !Number.isSafeInteger(versao.revisao) || versao.revisao < 1 ||
        versao.revisao >= revisaoAnterior || ids.has(versao.id.toLowerCase()) ||
        (versao.revisao === 1
          ? versao.anterior_id !== null || versao.revisao_anterior !== null
          : !uuidContrato(versao.anterior_id) || versao.revisao_anterior !== versao.revisao - 1) ||
        typeof versao.autor_usuario_id !== 'string' ||
        ![pedido.cliente_usuario_id, pedido.profissional_usuario_id].some(usuario =>
          usuario.toLowerCase() === versao.autor_usuario_id.toLowerCase()) ||
        !instanteContratoValido(versao.criado_em) ||
        typeof versao.hash_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(versao.hash_sha256) ||
        typeof versao.minuta_hash_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(versao.minuta_hash_sha256) ||
        typeof versao.minuta_versao !== 'string' || !/^[a-z0-9][a-z0-9._-]{0,63}$/.test(versao.minuta_versao) ||
        !textoContratoValido(versao.conteudo_serializado, 2) ||
        !textoContratoValido(versao.minuta_texto_integral, 10) ||
        !versao.snapshot || typeof versao.snapshot !== 'object' || Array.isArray(versao.snapshot) ||
        versao.snapshot.formato !== 'trampofacil.contrato-rascunho.v1' ||
        typeof versao.snapshot.solicitacao_id !== 'string' ||
        versao.snapshot.solicitacao_id.toLowerCase() !== pedido.id.toLowerCase() ||
        versao.snapshot.cliente_usuario_id?.toLowerCase() !== pedido.cliente_usuario_id.toLowerCase() ||
        versao.snapshot.profissional_usuario_id?.toLowerCase() !== pedido.profissional_usuario_id.toLowerCase() ||
        !textoContratoValido(versao.snapshot.escopo,10) ||
        !textoContratoValido(versao.snapshot.materiais_descricao,1) ||
        !textoContratoValido(versao.snapshot.condicoes,10) ||
        versao.snapshot.versao_minuta !== versao.minuta_versao ||
        !Number.isSafeInteger(versao.snapshot.mao_obra_centavos) || versao.snapshot.mao_obra_centavos < 0 ||
        !Number.isSafeInteger(versao.snapshot.materiais_centavos) || versao.snapshot.materiais_centavos < 0 ||
        !Number.isSafeInteger(versao.snapshot.total_centavos) || versao.snapshot.total_centavos < 0 ||
        versao.snapshot.mao_obra_centavos + versao.snapshot.materiais_centavos !== versao.snapshot.total_centavos ||
        !dataContratoValida(versao.snapshot.inicio_previsto) || !dataContratoValida(versao.snapshot.fim_previsto) ||
        versao.snapshot.fim_previsto < versao.snapshot.inicio_previsto ||
        !Array.isArray(versao.aceites) || versao.aceites.length > 2) return false;
    let serializado;
    try {serializado = JSON.parse(versao.conteudo_serializado);} catch {return false;}
    if (JSON.stringify(normalizarJsonContrato(serializado)) !== JSON.stringify(normalizarJsonContrato(versao.snapshot)) ||
        await sha256TextoContrato(versao.conteudo_serializado) !== versao.hash_sha256 ||
        await sha256TextoContrato(versao.minuta_texto_integral) !== versao.minuta_hash_sha256) return false;
    ids.add(versao.id.toLowerCase());
    revisaoAnterior = versao.revisao;
    const papeis = new Set();
    for (const aceite of versao.aceites) {
      if (!aceite || !['cliente', 'profissional'].includes(aceite.papel) || papeis.has(aceite.papel) ||
          typeof aceite.usuario_id !== 'string' ||
          aceite.usuario_id.toLowerCase() !== (aceite.papel === 'cliente'
            ? pedido.cliente_usuario_id : pedido.profissional_usuario_id).toLowerCase() ||
          aceite.hash_exibido !== versao.hash_sha256 || aceite.declaracao_confirmada !== true ||
          !instanteContratoValido(aceite.criado_em) ||
          Date.parse(aceite.criado_em) < Date.parse(versao.criado_em)) return false;
      papeis.add(aceite.papel);
    }
  }
  for (let indice = 0; indice + 1 < dados.contratos.length; indice++) {
    const maisNova = dados.contratos[indice], anterior = dados.contratos[indice + 1];
    if (maisNova.anterior_id.toLowerCase() !== anterior.id.toLowerCase() ||
        maisNova.revisao_anterior !== anterior.revisao) return false;
  }
  if (!dados.tem_mais && dados.contratos.length) {
    const maisAntiga = dados.contratos[dados.contratos.length - 1];
    if (maisAntiga.revisao !== 1 || maisAntiga.anterior_id !== null || maisAntiga.revisao_anterior !== null) return false;
  }
  return true;
}

function dataAceiteContrato(valor) {
  const data = new Date(valor);
  return Number.isFinite(data.getTime())
    ? new Intl.DateTimeFormat('pt-BR', {dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}).format(data)
    : 'data indisponível';
}

function adicionarCampoImpressao(doc, destino, rotulo, valor) {
  const paragrafo = doc.createElement('p');
  const destaque = doc.createElement('strong');
  destaque.textContent = rotulo + ': ';
  paragrafo.append(destaque, doc.createTextNode(String(valor ?? '')));
  destino.append(paragrafo);
}

function baixarArquivoVerificacaoContrato(versao, status) {
  const arquivo = {
    formato: 'trampofacil.verificacao-contrato.v1',
    gerado_em: new Date().toISOString(),
    contrato: {
      solicitacao_id: versao.solicitacao_id,
      versao_id: versao.id,
      revisao: versao.revisao,
      conteudo_serializado: versao.conteudo_serializado,
      hash_snapshot_sha256: versao.hash_sha256,
      minuta: {
        versao: versao.minuta_versao,
        texto_integral: versao.minuta_texto_integral,
        hash_sha256: versao.minuta_hash_sha256,
      },
      aceites: versao.aceites.map(({usuario_id,papel,hash_exibido,declaracao_confirmada,criado_em}) =>
        ({usuario_id,papel,hash_exibido,declaracao_confirmada,criado_em})),
    },
  };
  const conteudo = JSON.stringify(arquivo, null, 2);
  const url = URL.createObjectURL(new Blob([conteudo], {type:'application/json;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = `trampofacil-${versao.solicitacao_id}-r${versao.revisao}-verificacao.json`;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'Arquivo de verificação baixado. Use o verificador local para conferir a consistência dos hashes; isso não comprova a origem do arquivo nem constitui assinatura.';
}

function gerarCopiaPdfContrato(versao, pedido, status) {
  const janela = window.open('about:blank', '_blank');
  if (!janela) {
    status.textContent = 'A janela de impressão foi bloqueada. Permita a abertura desta janela e tente novamente.';
    return;
  }
  janela.opener = null;
  const doc = janela.document;
  doc.open();
  doc.write('<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"></head><body></body></html>');
  doc.close();
  const titulo = doc.createElement('title');
  titulo.textContent = `Contrato TrampoFácil - ${pedido.id} - v${versao.revisao}`;
  doc.head.append(titulo);
  const politica = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  if (politica) doc.head.prepend(doc.importNode(politica, true));
  const estilos = document.querySelector('style');
  if (estilos) doc.head.append(doc.importNode(estilos, true));

  const principal = doc.createElement('main');
  const h1 = doc.createElement('h1');
  h1.textContent = 'TrampoFácil — cópia para impressão / PDF';
  principal.append(h1);
  const aviso = doc.createElement('p');
  aviso.textContent = 'Cópia de consulta dos registros exibidos no aplicativo. Não é assinatura eletrônica avançada e não certifica vigência ou validade jurídica.';
  principal.append(aviso);
  const criado = new Date();
  adicionarCampoImpressao(doc, principal, 'Cópia gerada em', dataAceiteContrato(criado.toISOString()) + ' (horário de Brasília)');
  adicionarCampoImpressao(doc, principal, 'Solicitação', pedido.id);
  adicionarCampoImpressao(doc, principal, 'Versão contratual', String(versao.revisao));
  adicionarCampoImpressao(doc, principal, 'Identificador da versão', versao.id);
  const papelAutor = versao.autor_usuario_id.toLowerCase() === pedido.cliente_usuario_id.toLowerCase()
    ? 'cliente' : 'profissional';
  adicionarCampoImpressao(doc, principal, 'Versão registrada em', dataAceiteContrato(versao.criado_em));
  adicionarCampoImpressao(doc, principal, 'Autor autenticado da versão', papelAutor + ' · ' + versao.autor_usuario_id);

  const dados = versao.snapshot;
  const resumo = doc.createElement('section');
  const tituloResumo = doc.createElement('h2');
  tituloResumo.textContent = 'Snapshot da contratação';
  resumo.append(tituloResumo);
  adicionarCampoImpressao(doc, resumo, 'Cliente (ID autenticado)', dados.cliente_usuario_id);
  adicionarCampoImpressao(doc, resumo, 'Profissional (ID autenticado)', dados.profissional_usuario_id);
  adicionarCampoImpressao(doc, resumo, 'Serviço', dados.escopo);
  adicionarCampoImpressao(doc, resumo, 'Materiais', dados.materiais_descricao);
  const moedaContrato = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
  adicionarCampoImpressao(doc, resumo, 'Mão de obra', moedaContrato.format(dados.mao_obra_centavos / 100));
  adicionarCampoImpressao(doc, resumo, 'Materiais (valor)', moedaContrato.format(dados.materiais_centavos / 100));
  adicionarCampoImpressao(doc, resumo, 'Total', moedaContrato.format(dados.total_centavos / 100));
  adicionarCampoImpressao(doc, resumo, 'Período previsto', dados.inicio_previsto + ' a ' + dados.fim_previsto);
  adicionarCampoImpressao(doc, resumo, 'Condições', dados.condicoes);
  principal.append(resumo);

  const hashes = doc.createElement('section');
  const tituloHashes = doc.createElement('h2');
  tituloHashes.textContent = 'Integridade dos conteúdos';
  hashes.append(tituloHashes);
  adicionarCampoImpressao(doc, hashes, 'Formato do snapshot', dados.formato);
  adicionarCampoImpressao(doc, hashes, 'Versão da minuta', versao.minuta_versao);
  const hashVersao = doc.createElement('p');
  const rotuloHash = doc.createElement('strong');
  rotuloHash.textContent = 'SHA-256 do snapshot: ';
  const codigoHash = doc.createElement('code');
  codigoHash.className = 'contrato-impressao-hash';
  codigoHash.textContent = versao.hash_sha256;
  hashVersao.append(rotuloHash, codigoHash);
  hashes.append(hashVersao);
  const hashMinuta = doc.createElement('p');
  const rotuloMinuta = doc.createElement('strong');
  rotuloMinuta.textContent = 'SHA-256 da minuta: ';
  const codigoMinuta = doc.createElement('code');
  codigoMinuta.className = 'contrato-impressao-hash';
  codigoMinuta.textContent = versao.minuta_hash_sha256;
  hashMinuta.append(rotuloMinuta, codigoMinuta);
  hashes.append(hashMinuta);
  const serializado = doc.createElement('pre');
  serializado.className = 'contrato-impressao-json';
  serializado.textContent = versao.conteudo_serializado;
  hashes.append(serializado);
  principal.append(hashes);

  const secaoMinuta = doc.createElement('section');
  secaoMinuta.className = 'contrato-impressao-minuta';
  const tituloMinuta = doc.createElement('h2');
  tituloMinuta.textContent = 'Texto integral da minuta';
  secaoMinuta.append(tituloMinuta);
  const textoMinuta = doc.createElement('pre');
  textoMinuta.textContent = versao.minuta_texto_integral;
  secaoMinuta.append(textoMinuta);
  principal.append(secaoMinuta);

  const aceites = doc.createElement('section');
  aceites.className = 'contrato-impressao-aceites';
  const tituloAceites = doc.createElement('h2');
  tituloAceites.textContent = 'Registros de aceite';
  aceites.append(tituloAceites);
  for (const [papel, rotulo] of [['cliente','Cliente'],['profissional','Profissional']]) {
    const aceite = versao.aceites.find(item => item.papel === papel);
    const grupo = doc.createElement('section');
    const h3 = doc.createElement('h3');
    h3.textContent = rotulo;
    grupo.append(h3);
    if (aceite) {
      adicionarCampoImpressao(doc, grupo, 'Usuário autenticado', aceite.usuario_id);
      adicionarCampoImpressao(doc, grupo, 'Data/hora registrada pelo servidor', dataAceiteContrato(aceite.criado_em));
      adicionarCampoImpressao(doc, grupo, 'Hash exibido e confirmado', aceite.hash_exibido);
      adicionarCampoImpressao(doc, grupo, 'Declaração expressa', aceite.declaracao_confirmada ? 'Confirmada' : 'Não confirmada');
    } else adicionarCampoImpressao(doc, grupo, 'Estado', 'Nenhum aceite registrado para esta versão');
    aceites.append(grupo);
  }
  principal.append(aceites);
  doc.body.replaceChildren(principal);
  janela.focus();
  janela.print();
  status.textContent = 'Janela de impressão aberta. Escolha “Salvar como PDF” para guardar a cópia; ela inclui hashes, minuta e registros de aceite.';
}

function renderizarVersoesContrato(lista, dados, pedido, papel, sessao, painel, estado) {
  lista.replaceChildren();
  if (!dados.contratos.length) {
    lista.append(texto('p', 'Nenhuma versão de contrato foi registrada para esta solicitação. Nenhum aceite foi feito.'));
    return;
  }
  const moedaContrato = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
  const maisAntigas = botaoAcao('Ver versões anteriores', () => consultarVersoesContrato({
    pedido,papel,sessao,painel,estado,lista,botaoConsulta:estado.botaoConsulta,maisAntigas:true,
  }));
  maisAntigas.hidden = !dados.tem_mais;
  dados.contratos.forEach((versao, indice) => {
    const snapshot = versao.snapshot;
    const detalhe = document.createElement('details');
    detalhe.append(texto('summary', 'Versão ' + versao.revisao + (indice === 0 ? ' · mais recente' : '')));
    const papelAutor = versao.autor_usuario_id.toLowerCase() === pedido.cliente_usuario_id.toLowerCase()
      ? 'cliente' : 'profissional';
    detalhe.append(
      texto('p', 'Versão registrada em ' + dataAceiteContrato(versao.criado_em) +
        ' pelo ' + papelAutor + ' (ID autenticado: ' + versao.autor_usuario_id + ').'),
      texto('p', 'Serviço: ' + snapshot.escopo),
      texto('p', 'Materiais: ' + snapshot.materiais_descricao),
      texto('p', 'Mão de obra: ' + moedaContrato.format(snapshot.mao_obra_centavos / 100)),
      texto('p', 'Materiais: ' + moedaContrato.format(snapshot.materiais_centavos / 100)),
      texto('p', 'Total: ' + moedaContrato.format(snapshot.total_centavos / 100)),
      texto('p', 'Período previsto: ' + snapshot.inicio_previsto + ' a ' + snapshot.fim_previsto),
      texto('p', 'Condições: ' + snapshot.condicoes),
    );
    const minuta = document.createElement('details');
    minuta.append(texto('summary', 'Ler texto integral da minuta'));
    const textoMinuta = document.createElement('pre');
    textoMinuta.textContent = versao.minuta_texto_integral;
    minuta.append(textoMinuta);
    detalhe.append(minuta);
    const rotuloHash = texto('p', 'SHA-256 da versão:');
    const hash = texto('code', versao.hash_sha256);
    detalhe.append(rotuloHash, hash);
    detalhe.append(texto('p', 'Minuta: versão ' + versao.minuta_versao +
      ' · SHA-256 ' + versao.minuta_hash_sha256));
    detalhe.append(botaoAcao('Baixar arquivo de verificação', () => baixarArquivoVerificacaoContrato(versao,estado.status)));\n    detalhe.append(botaoAcao('Imprimir / salvar em PDF', () => gerarCopiaPdfContrato(versao,pedido,estado.status)));\n    const verificador = document.createElement('a'); verificador.href = './verificar-contrato.html'; verificador.textContent = 'Abrir verificador local de arquivo'; detalhe.append(verificador);
    for (const [nome, rotulo] of [['cliente','Cliente'],['profissional','Profissional']]) {
      const aceite = versao.aceites.find(item => item.papel === nome);
      detalhe.append(texto('p', aceite
        ? 'Aceite do ' + rotulo.toLowerCase() + ' registrado em ' + dataAceiteContrato(aceite.criado_em) + '.'
        : 'Aceite do ' + rotulo.toLowerCase() + ' ainda não registrado.'));
    }
    if (indice === 0 && ['proposta','aceita'].includes(pedido.status) &&
        !versao.aceites.some(item => item.papel === papel)) {
      const grupo = document.createElement('div');
      const confirmacao = document.createElement('input');
      confirmacao.type = 'checkbox';
      const label = texto('label', 'Li o texto integral e os dados desta versão. Quero registrar meu aceite deste conteúdo.');
      label.className = 'contrato-confirmacao';
      label.prepend(confirmacao);
      const botao = botaoAcao('Confirmar meu aceite', () => aceitarVersaoContrato({
        botao,confirmacao,pedido,papel,sessao,painel,estado,versao,
        atualizar: () => consultarVersoesContrato({
          pedido,papel,sessao,painel,estado,lista,botaoConsulta:estado.botaoConsulta,
        }),
      }));
      grupo.append(label, botao);
      detalhe.append(grupo);
    }
    if (indice === 0) detalhe.open = true;
    lista.append(detalhe);
  });
  lista.append(maisAntigas);
}

async function consultarVersoesContrato({pedido,papel,sessao,painel,estado,lista,botaoConsulta,maisAntigas=false}) {
  if (ocupado || !sessaoServicos || sessaoServicos !== sessao ||
      papelNaContratacao(pedido,sessaoServicos.usuario) !== papel || estado.carregando) return;
  const versaoPedido = ++estado.versao;
  const sessaoAtual = versaoSessaoContratos;
  if (!maisAntigas) {
    estado.versoes = [];
    lista.replaceChildren();
  }
  const antes = maisAntigas && estado.versoes.length
    ? Math.min(...estado.versoes.map(item => item.revisao)) : null;
  estado.carregando = true;
  if (botaoConsulta) botaoConsulta.disabled = true;
  estado.status.textContent = 'Consultando versões e aceites…';
  const atual = () => painel.isConnected && sessaoServicos === sessao &&
    versaoSessaoContratos === sessaoAtual && estado.versao === versaoPedido;
  try {
    const resposta = await controleSessao.requisitar(token => enviar('/rest/v1/rpc/consultar_contratos_rascunho', {
      p_solicitacao_id: pedido.id, p_versao_id: null, p_limite: 50, p_antes_revisao: antes,
    }, token));
    if (!atual()) return;
    if (resposta.status === 401) {exigirNovoLogin('solicitacoes');return;}
    if (!resposta.ok) throw new Error('Consulta indisponível');
    const dados = await resposta.json();
    if (!atual()) return;
    if (!await respostaContratosValida(dados,pedido)) throw new Error('Resposta inválida');
    if (antes !== null) {
      const versaoMaisNova = estado.versoes.find(item => item.revisao === antes);
      const primeiraMaisAntiga = dados.contratos[0];
      if (!versaoMaisNova || !primeiraMaisAntiga ||
          versaoMaisNova.anterior_id?.toLowerCase() !== primeiraMaisAntiga.id.toLowerCase() ||
          versaoMaisNova.revisao_anterior !== primeiraMaisAntiga.revisao)
        throw new Error('Encadeamento de versões divergente');
      const ids = new Set(estado.versoes.map(item => item.id.toLowerCase()));
      if (dados.contratos.some(item => ids.has(item.id.toLowerCase()) || item.revisao >= antes))
        throw new Error('Página repetida ou fora do cursor');
      estado.versoes = [...estado.versoes,...dados.contratos];
    } else estado.versoes = dados.contratos;
    renderizarVersoesContrato(lista,{...dados,contratos:estado.versoes},pedido,papel,sessao,painel,estado);
    estado.status.textContent = estado.versoes.length
      ? 'Versões e registros de aceite consultados. O registro técnico não confirma, por si só, vigência jurídica.'
      : 'Não há versão contratual registrada para esta solicitação.';
  } catch {
    if (atual()) estado.status.textContent = 'Não foi possível consultar as versões e os aceites. Tente novamente.';
  } finally {
    if (atual()) {
      estado.carregando = false;
      if (botaoConsulta) botaoConsulta.disabled = false;
    }
  }
}

async function aceitarVersaoContrato({botao,confirmacao,pedido,papel,sessao,painel,estado,versao,atualizar}) {
  if (ocupado || estado.carregando || !confirmacao.checked || !sessaoServicos || sessaoServicos !== sessao ||
      papelNaContratacao(pedido,sessaoServicos.usuario) !== papel ||
      !['proposta','aceita'].includes(pedido.status)) return;
  const sessaoAtual = versaoSessaoContratos;
  estado.carregando = true;
  botao.disabled = true;
  estado.status.textContent = 'Registrando seu aceite…';
  const atual = () => painel.isConnected && sessaoServicos === sessao && versaoSessaoContratos === sessaoAtual;
  try {
    const {uuidIdempotenciaAceiteContrato}=await import('./contratos-core.js');
    const operacaoId=await uuidIdempotenciaAceiteContrato(sessao.usuario,versao.id,versao.hash_sha256,true);
    const resposta = await controleSessao.requisitar(token => enviar('/rest/v1/rpc/aceitar_contrato_rascunho', {
      p_operacao_id: operacaoId, p_versao_id: versao.id,
      p_hash_exibido: versao.hash_sha256, p_declaracao_confirmada: true,
    }, token));
    if (!atual()) return;
    if (resposta.status === 401) {exigirNovoLogin('solicitacoes');return;}
    if (resposta.status === 409) {
      estado.status.textContent = 'Esta versão mudou. Consulte novamente antes de aceitar.';
      return;
    }
    if (!resposta.ok) throw new Error('Aceite indisponível');
    const dados = await resposta.json();
    const aceite = dados?.aceite;
    if (typeof dados?.repetido !== 'boolean' || !aceite ||
        typeof aceite.versao_id !== 'string' || aceite.versao_id.toLowerCase() !== versao.id.toLowerCase() ||
        typeof aceite.usuario_id !== 'string' || aceite.usuario_id.toLowerCase() !== sessao.usuario.toLowerCase() ||
        aceite.papel !== papel || aceite.hash_exibido !== versao.hash_sha256 ||
        aceite.declaracao_confirmada !== true || typeof aceite.criado_em !== 'string') throw new Error('Resposta de aceite inválida');
    confirmacao.checked = false;
    estado.carregando = false;
    await atualizar();
  } catch {
    if (atual()) estado.status.textContent = 'Não foi possível confirmar o resultado. Consulte novamente; uma repetição usará a mesma chave desta operação.';
  } finally {
    if (atual()) {
      estado.carregando = false;
      if (botao.isConnected) botao.disabled = false;
    }
  }
}

function adicionarContratosPedido(card,pedido) {
  if (!card || !pedido || pedido.status === 'solicitada' || !sessaoServicos ||
      !papelNaContratacao(pedido,sessaoServicos.usuario)) return;
  const papel = papelNaContratacao(pedido,sessaoServicos.usuario);
  const painel = document.createElement('section');
  painel.setAttribute('aria-label','Contrato eletrônico');
  const status = texto('p','');
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  const lista = document.createElement('div');
  const estado = {status,lista,versao:0,carregando:false};
  const botaoConsulta = botaoAcao('Ver contrato e aceites', () => consultarVersoesContrato({
    pedido,papel,sessao:sessaoServicos,painel,estado,lista,botaoConsulta,
  }));
  estado.botaoConsulta = botaoConsulta;
  painel.append(botaoConsulta,status,lista);
  card.append(painel);
  formularioCriarContrato({pedido,papel,sessao:sessaoServicos,painel,estado,lista});
}
