import { prepararTriagem } from './triagem-central.js';
import { linkCentral } from './encaminhamento-central.js';
import { centralWhatsApp } from './config-central.js';
if (centralWhatsApp.habilitado) document.getElementById('aviso-whatsapp').textContent = 'Confira a triagem para continuar pelo WhatsApp.';
const link = document.getElementById('link-whatsapp');
function limparLink(){ link.hidden = true; link.removeAttribute('href'); }
const form = document.getElementById('triagem');
const resultado = document.getElementById('resultado');
const bairro = document.getElementById('bairro');
function limparErroBairro() {
  bairro.removeAttribute('aria-invalid');
  bairro.removeAttribute('aria-errormessage');
}
form.addEventListener('input', () => {
  resultado.textContent = '';
  limparErroBairro();
  limparLink();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  limparLink();
  limparErroBairro();
  try {
    const triagem = prepararTriagem({
      categoria: document.getElementById('categoria').value,
      urgencia: document.getElementById('urgencia').value,
      bairro: bairro.value
    });
    const destino = linkCentral(triagem);
    if (destino) { link.href = destino; link.hidden = false; }
    const servico = triagem.categoria === 'manutencao-residencial' ? 'manutenção residencial' : triagem.categoria;
    resultado.textContent = 'Nada foi enviado. ' + [servico, triagem.urgencia, triagem.bairro, triagem.cidade, triagem.aviso].join(' — ');
  } catch (erro) {
    if (erro?.code === 'APENAS_BAIRRO') {
      resultado.textContent = erro.message;
      bairro.setAttribute('aria-invalid', 'true');
      bairro.setAttribute('aria-errormessage', 'resultado');
      bairro.focus();
      return;
    }
    resultado.textContent = 'Confira os campos. Nenhuma solicitação foi enviada.';
  }
});
