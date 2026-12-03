// Triagem inicial: sem persistência, rede ou promessa de atendimento.
export const categoriasTriagem = Object.freeze(['eletricista','encanador','chaveiro','manutencao-residencial']);
export function prepararTriagem({categoria, urgencia, bairro} = {}) {
  if (!categoriasTriagem.includes(categoria)) throw new Error('Categoria inválida');
  if (!['urgente','programado'].includes(urgencia)) throw new Error('Urgência inválida');
  if (typeof bairro !== 'string' || /[\u0000-\u001f\u007f]/u.test(bairro) || bairro.trim().length < 2 || bairro.trim().length > 80) throw new Error('Bairro inválido');
  return Object.freeze({categoria, urgencia, bairro:bairro.trim(), cidade:'São João da Boa Vista', aviso:'Solicitação inicial, sujeita à disponibilidade. Não confirma contratação nem atendimento emergencial.'});
}
