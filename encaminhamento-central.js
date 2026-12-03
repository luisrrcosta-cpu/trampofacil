import { centralWhatsApp } from './config-central.js';
import { prepararTriagem } from './triagem-central.js';
export function linkCentral(dados) {
  return gerarLinkCentral(dados, centralWhatsApp);
}
// Função pura para validar também o cenário habilitado, sem ativar a configuração.
export function gerarLinkCentral(dados, config) {
  if (!config.habilitado) return null;
  if (!/^55[1-9][0-9]{10}$/.test(config.numero)) return null;
  const t = prepararTriagem(dados);
  const mensagem = ['Olá, gostaria de orientação sobre um serviço.', 'Categoria: '+t.categoria, 'Urgência: '+t.urgencia, 'Bairro: '+t.bairro, 'Cidade: '+t.cidade].join('\n');
  return 'https://wa.me/'+config.numero+'?text='+encodeURIComponent(mensagem);
}
