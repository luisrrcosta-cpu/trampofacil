// Triagem inicial: sem persistência, rede ou promessa de atendimento.
export const categoriasTriagem = Object.freeze(['eletricista','encanador','chaveiro','manutencao-residencial']);

const dadoPessoalObvio = bairro => {
  // NFKC detecta também dígitos e caracteres de largura integral colados no campo.
  const texto = bairro.normalize('NFKC');
  return /@|https?:\/\/|www\./iu.test(texto)
    || /(?:^|\D)(?:(?:\+?55)[\s.-]*)?(?:(?:\(\d{2}\)|\d{2})[\s.-]*)?9?\d{4}[\s.-]?\d{4}(?!\d)/u.test(texto)
    || /(?:^|\D)\d{5}-\d{3}(?!\d)/u.test(texto)
    || /^(?:rua|r\.|av\.?|avenida|alameda|travessa|estrada|rodovia|praça)\s.+(?:[,;]\s*\d+|\s\d+\s*$)/iu.test(texto)
    || /(?:^|[\s,])(?:n[º°o.]|n[uú]mero)\s*\d+/iu.test(texto);
};

export function prepararTriagem({categoria, urgencia, bairro} = {}) {
  if (!categoriasTriagem.includes(categoria)) throw new Error('Categoria inválida');
  if (!['urgente','programado'].includes(urgencia)) throw new Error('Urgência inválida');
  if (typeof bairro !== 'string' || /[\u0000-\u001f\u007f]/u.test(bairro) || bairro.trim().length < 2 || bairro.trim().length > 80) throw new Error('Bairro inválido');
  if (dadoPessoalObvio(bairro.trim())) {
    const erro = new Error('Informe apenas o bairro. Retire telefone, e-mail, CEP, link ou endereço completo.');
    erro.code = 'APENAS_BAIRRO';
    throw erro;
  }
  return Object.freeze({categoria, urgencia, bairro:bairro.trim(), cidade:'São João da Boa Vista', aviso:'Solicitação inicial, sujeita à disponibilidade. Não confirma contratação nem atendimento emergencial.'});
}
