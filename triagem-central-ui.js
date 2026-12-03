import { prepararTriagem } from './triagem-central.js';
const form = document.getElementById('triagem');
const resultado = document.getElementById('resultado');
form.addEventListener('input', () => { resultado.textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const triagem = prepararTriagem({
      categoria: document.getElementById('categoria').value,
      urgencia: document.getElementById('urgencia').value,
      bairro: document.getElementById('bairro').value
    });
    resultado.textContent = [triagem.categoria, triagem.urgencia, triagem.bairro, triagem.cidade, triagem.aviso].join(' — ');
  } catch {
    resultado.textContent = 'Confira os campos. Nenhuma solicitação foi enviada.';
  }
});
