// Núcleo de simulação. Não se conecta a WhatsApp, IA, banco ou interface.
export const LIMITE_PADRAO_CENTAVOS = 5000;

const MENU = Object.freeze({
  '1': 'solicitar_servico',
  '2': 'cadastro_cliente',
  '3': 'cadastro_profissional',
  '4': 'acompanhar',
  '0': 'atendimento_humano',
});
const SERVICOS = Object.freeze({
  '1': 'eletricista', '2': 'encanador', '3': 'chaveiro', '4': 'manutencao-residencial',
});

export function passoAssistente(estado = { etapa: 'menu' }, escolha = '') {
  if (estado.etapa === 'humano') return { etapa: 'humano', acao: 'aguardar_operador' };
  if (escolha === '0') {
    // Transfere apenas contexto estruturado; não copia texto livre.
    return { etapa: 'humano', acao: 'enfileirar_humano', motivo: 'solicitado' };
  }
  if (estado.etapa === 'menu') {
    const opcao = typeof escolha === 'string' && Object.hasOwn(MENU, escolha) ? MENU[escolha] : undefined;
    if (opcao === 'solicitar_servico') return { etapa: 'categoria', acao: 'mostrar_categorias' };
    if (opcao) return { etapa: 'humano', acao: 'enfileirar_humano', motivo: opcao };
    return { etapa: 'menu', acao: 'mostrar_menu' };
  }
  if (estado.etapa === 'categoria') {
    const categoria = typeof escolha === 'string' && Object.hasOwn(SERVICOS, escolha) ? SERVICOS[escolha] : undefined;
    if (!categoria) return { etapa: 'categoria', acao: 'mostrar_categorias' };
    return { etapa: 'prioridade', acao: 'perguntar_prioridade', categoria };
  }
  if (estado.etapa === 'prioridade' && Object.values(SERVICOS).includes(estado.categoria)) {
    if (escolha !== '1' && escolha !== '2') {
      return { etapa: 'prioridade', acao: 'perguntar_prioridade', categoria: estado.categoria };
    }
    return { etapa: 'humano', acao: 'enfileirar_humano', motivo: 'triagem',
      categoria: estado.categoria, prioridade: escolha === '1' ? 'urgente' : 'programado' };
  }
  return { etapa: 'menu', acao: 'mostrar_menu' };
}

const FONTES = ['meta', 'ia'];
const centavos = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100_000_000;
const chaveValida = (k) => typeof k === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(k);

// Cada instância representa um mês fictício; o teto é combinado.
export function criarSimuladorConsumo({ limiteCentavos = LIMITE_PADRAO_CENTAVOS } = {}) {
  if (!centavos(limiteCentavos)) throw new RangeError('Limite inválido');
  const operacoes = new Map();
  let divergencia = false;
  const resumo = () => {
    const fontes = { meta: { reservado: 0, confirmado: 0 }, ia: { reservado: 0, confirmado: 0 } };
    let reservado = 0, confirmado = 0;
    for (const op of operacoes.values()) {
      if (op.consumo === undefined) {
        fontes[op.fonte].reservado += op.estimativa;
        reservado += op.estimativa;
      } else {
        fontes[op.fonte].confirmado += op.consumo;
        confirmado += op.consumo;
      }
    }
    return {
      somenteSimulacao: true, limiteCentavos, reservado, confirmado, fontes,
      saldoDisponivel: Math.max(0, limiteCentavos - reservado - confirmado),
      bloqueado: divergencia || reservado + confirmado >= limiteCentavos,
    };
  };
  return Object.freeze({
    resumo,
    reservar({ id, fonte, estimativa, tarifaValidada = false } = {}) {
      if (!chaveValida(id) || !FONTES.includes(fonte)) throw new TypeError('Operação inválida');
      // Um custo zero ou desconhecido não passa pela rota de operações pagas.
      if (tarifaValidada !== true || !centavos(estimativa) || estimativa === 0) {
        return { permitido: false, motivo: 'tarifa_ausente_ou_invalida' };
      }
      const anterior = operacoes.get(id);
      if (anterior) {
        if (anterior.fonte !== fonte || anterior.estimativa !== estimativa) {
          return { permitido: false, motivo: 'operacao_divergente' };
        }
        return { permitido: false, motivo: 'operacao_ja_registrada' };
      }
      const atual = resumo();
      if (atual.bloqueado || estimativa > atual.saldoDisponivel) return { permitido: false, motivo: 'limite' };
      operacoes.set(id, { fonte, estimativa });
      return { permitido: true, somenteSimulacao: true };
    },
    conciliar(id, consumo) {
      const op = operacoes.get(id);
      if (!op || !centavos(consumo)) throw new RangeError('Conciliação inválida');
      if (op.consumo !== undefined && op.consumo !== consumo) throw new Error('Conciliação divergente');
      if (consumo > op.estimativa) divergencia = true;
      op.consumo = consumo;
      return resumo();
    },
  });
}
