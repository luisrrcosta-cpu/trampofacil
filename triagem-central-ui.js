import { prepararTriagem } from './triagem-central.js';
import { linkCentral } from './encaminhamento-central.js';
import { centralWhatsApp } from './config-central.js';
if (centralWhatsApp.habilitado) document.getElementById('aviso-whatsapp').textContent = 'Confira a triagem para continuar pelo WhatsApp.';
const link = document.getElementById('link-whatsapp');
function limparLink(){ link.hidden = true; link.removeAttribute('href'); }
const form = document.getElementById('triagem');
const resultado = document.getElementById('resultado');
form.addEventListener('input', () => { resultado.textContent = ''; limparLink(); });
form.addEventListener('submit', event => {
  event.preventDefault();
  limparLink();
  try {
    const triagem = prepararTriagem({
      categoria: document.getElementById('categoria').value,
      urgencia: document.getElementById('urgencia').value,
      bairro: document.getElementById('bairro').value
    });
    const destino = linkCentral(triagem);
    if (destino) { link.href = destino; link.hidden = false; }
    resultado.textContent = [triagem.categoria, triagem.urgencia, triagem.bairro, triagem.cidade, triagem.aviso].join(' — ');
  } catch {
    resultado.textContent = 'Confira os campos. Nenhuma solicitação foi enviada.';
  }
});
