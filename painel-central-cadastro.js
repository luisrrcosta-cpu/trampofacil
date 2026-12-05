import { prepararTriagem } from './triagem-central.js';

const origem = 'https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const api = 'https://asdszqtpydiowgerxwee.supabase.co';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function conectarCadastroCentral(doc, controleSessao, config, obterOrigem, fetcher = fetch, gerar = () => crypto.randomUUID(), copiar = valor => navigator.clipboard.writeText(valor)) {
  const form = doc.getElementById('form-cadastro-central');
  const status = doc.getElementById('status-cadastro-central');
  const botao = form.querySelector('button');
  const painelProtocolo = doc.getElementById('painel-copia-protocolo-central');
  const campoProtocolo = doc.getElementById('protocolo-registrado-central');
  const botaoCopiar = doc.getElementById('copiar-protocolo-central');
  const statusCopia = doc.getElementById('status-copia-protocolo-central');
  const botaoAbrir = doc.getElementById('abrir-protocolo-registrado-central');
  const campos = ['categoria','urgencia','bairro'].map(nome => form.elements.namedItem(nome));
  let sessao, pendente, emCurso = false, filaAutorizada = false;
  let protocolo, abrirAcompanhamento, versaoCopia = 0;
  const permitido = () => config?.centralCadastroIdempotente === true && config.ambiente === 'homologacao'
    && config.url === api && config.autenticacaoPronta === true && obterOrigem() === origem
    && typeof config.chavePublicavel === 'string' && /^sb_publishable_[A-Za-z0-9_-]{1,450}$/.test(config.chavePublicavel);

  function limparProtocolo() {
    versaoCopia++;
    protocolo = undefined;
    if (campoProtocolo) campoProtocolo.value = '';
    if (statusCopia) statusCopia.textContent = '';
  }
  botaoCopiar?.addEventListener('click', async () => {
    if (form.hidden || !filaAutorizada || !permitido() || !protocolo) return;
    const valor = protocolo;
    const versao = ++versaoCopia;
    try {
      await copiar(valor);
      if (versao === versaoCopia && !form.hidden && statusCopia) statusCopia.textContent = 'Protocolo copiado.';
    } catch {
      if (versao !== versaoCopia || form.hidden) return;
      campoProtocolo?.focus();
      campoProtocolo?.select();
      if (statusCopia) statusCopia.textContent = 'Selecione e copie o código no campo acima.';
    }
  });

  botaoAbrir?.addEventListener('click', () => {
    if (form.hidden || !filaAutorizada || !permitido() || !protocolo) return;
    return abrirAcompanhamento?.(protocolo);
  });
  function definirAberturaProtocolo(abrir) {
    abrirAcompanhamento = typeof abrir === 'function' ? abrir : undefined;
    atualizar();
  }

  function atualizar() {
    form.hidden = !(sessao && filaAutorizada && permitido());
    status.hidden = form.hidden;
    if (painelProtocolo) painelProtocolo.hidden = form.hidden || !protocolo;
    if (botaoAbrir) botaoAbrir.hidden = form.hidden || !protocolo || !abrirAcompanhamento;
    campos.forEach(c => { c.disabled = emCurso || !!pendente; });
    botao.disabled = emCurso;
    botao.textContent = pendente && !emCurso ? 'Conferir ou reenviar o mesmo chamado' : 'Registrar chamado';
  }
  function trocarSessao(nova) {
    sessao = nova;
    pendente = undefined;
    emCurso = false;
    filaAutorizada = false;
    limparProtocolo();
    form.reset();
    status.textContent = '';
    atualizar();
  }
  function autorizarFila(atual, autorizada) {
    if (atual !== sessao) return;
    filaAutorizada = autorizada;
    if (!autorizada) {
      limparProtocolo();
      status.textContent = '';
    }
    atualizar();
  }

  form.addEventListener('submit', async evento => {
    evento.preventDefault();
    if (emCurso || form.hidden || !permitido()) return;
    const atual = sessao;
    if (!pendente) {
      try {
        const [categoria, urgencia, bairro] = campos.map(c => c.value);
        const t = prepararTriagem({categoria,urgencia,bairro});
        const id = gerar();
        if (!uuid.test(id)) throw new Error('Identificador inválido');
        pendente = Object.freeze({p_operacao_id:id,p_categoria:t.categoria,p_urgencia:t.urgencia,p_bairro:t.bairro});
      } catch {
        status.textContent = 'Confira o serviço, a urgência e o bairro antes de registrar.';
        return;
      }
    }
    const operacao = pendente;
    limparProtocolo();
    emCurso = true;
    status.textContent = 'Registrando chamado…';
    atualizar();
    try {
      const r = await controleSessao.requisitar(token => fetcher(api + '/rest/v1/rpc/central_registrar_chamado', {
        method:'POST', headers:{apikey:config.chavePublicavel,Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify(operacao), credentials:'omit', redirect:'error', cache:'no-store',
        signal:AbortSignal.timeout(15000),
      }));
      if (sessao !== atual || pendente !== operacao) return;
      if (!r.ok) throw new Error('Cadastro não confirmado');
      const id = await r.json();
      if (sessao !== atual || pendente !== operacao) return;
      if (typeof id !== 'string' || !uuid.test(id)) throw new Error('Resposta inválida');
      pendente = undefined;
      form.reset();
      if (filaAutorizada && permitido()) {
        protocolo = id;
        if (campoProtocolo) campoProtocolo.value = id;
        status.textContent = 'Chamado registrado. Protocolo: '+id+'. Atualize a fila para conferir.';
      }
    } catch {
      if (sessao !== atual || pendente !== operacao) return;
      status.textContent = 'Não foi possível confirmar. Mantenha esta tela aberta e reenvie o mesmo chamado para evitar duplicata.';
    } finally {
      if (sessao === atual && (pendente === operacao || !pendente)) {
        emCurso = false;
        atualizar();
      }
    }
  });
  atualizar();
  return Object.freeze({trocarSessao,autorizarFila,definirAberturaProtocolo});
}
