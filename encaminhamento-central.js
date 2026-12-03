import { centralWhatsApp } from './config-central.js';
import { prepararTriagem } from './triagem-central.js';
export function linkCentral(dados) {
  if (!centralWhatsApp.habilitado) return null;
  if (!/^55[1-9][0-9]{10}$/.test(centralWhatsApp.numero)) return null;
  const t = prepararTriagem(dados);
  const mensagem = ['Olá, gostaria de orientação sobre um serviço.', 'Categoria: '+t.categoria, 'Urgência: '+t.urgencia, 'Bairro: '+t.bairro, 'Cidade: '+t.cidade].join('\n');
  return 'https://wa.me/'+centralWhatsApp.numero+'?text='+encodeURIComponent(mensagem);
}
