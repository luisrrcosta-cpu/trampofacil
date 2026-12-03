// Indicadores apenas dos chamados carregados, não totais globais.
export function indicadoresFila(chamados, agora = Date.now()) {
 if (!Array.isArray(chamados) || !Number.isFinite(agora)) throw new TypeError('Dados inválidos');
 const fila=chamados.filter(c=>c && ['novo','aguardando_profissional'].includes(c.estado));
 const esperas=fila.map(c=>Date.parse(c.criado_em)).filter(t=>Number.isFinite(t)&&t<=agora).map(t=>Math.floor((agora-t)/60000));
 return Object.freeze({totalCarregado:fila.length,urgentes:fila.filter(c=>c.urgencia==='urgente').length,aguardandoProfissional:fila.filter(c=>c.estado==='aguardando_profissional').length,maiorEsperaMinutos:esperas.length?Math.max(...esperas):null});
}
