// Modelo de domínio da central, sem persistência ou autorização implícita.
const transicoes = Object.freeze({
 novo: Object.freeze(['aguardando_profissional','cancelado']),
 aguardando_profissional: Object.freeze(['profissional_localizado','cancelado']),
 profissional_localizado: Object.freeze(['aguardando_profissional','em_atendimento','cancelado']),
 em_atendimento: Object.freeze(['concluido','cancelado']),
 concluido: Object.freeze([]),
 cancelado: Object.freeze([])
});
export const estadosCentral = Object.freeze(Object.keys(transicoes));
export function podeTransitarCentral(atual, destino) {
 return Object.hasOwn(transicoes, atual) && transicoes[atual].includes(destino);
}
// Conclusão da triagem não confirma contrato, pagamento ou repasse.

// Ordenação de uma fila já autorizada pelo servidor; não modifica os registros.
export function ordenarFilaCentral(chamados) {
 return chamados.filter(c=>['novo','aguardando_profissional'].includes(c.estado)).sort((a,b)=>Number(b.urgencia==='urgente')-Number(a.urgencia==='urgente') || Date.parse(a.criado_em)-Date.parse(b.criado_em));
}
