import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepararTriagem } from '../triagem-central.js';
import { gerarLinkCentral } from '../encaminhamento-central.js';

const base = { categoria: 'encanador', urgencia: 'urgente' };
const barrados = ['Centro (00) 91234-0000', 'Centro ９１２３４－００００', 'Centro pessoa@exemplo.invalid', '09200-000', 'Rua das Flores, 12', 'Av. Exemplo 123', 'Centro nº 10', 'Centro https://exemplo.invalid'];

test('triagem não aceita contato, CEP, link ou endereço óbvio no campo bairro', () => {
  for (const bairro of barrados) {
    assert.throws(() => prepararTriagem({...base,bairro}), {code:'APENAS_BAIRRO'});
  }
});

test('triagem preserva bairros comuns, com números e símbolos legítimos', () => {
  for (const bairro of ['Centro','Vila 7','Jardim 1º de Maio','Centro & Norte','Vila São José','Jardim 2000']) {
    assert.equal(prepararTriagem({...base,bairro:' '+bairro+' '}).bairro,bairro);
  }
});

test('encaminhamento habilitado não monta URL com o dado barrado', () => {
  const config = {habilitado:true,numero:'5511000000000'};
  for (const bairro of barrados) {
    assert.throws(() => gerarLinkCentral({...base,bairro},config), {code:'APENAS_BAIRRO'});
  }
  const url = new URL(gerarLinkCentral({...base,bairro:'Vila 7'},config));
  assert.match(url.searchParams.get('text'), /Bairro: Vila 7/);
});

test('formulário corrige o campo sem ecoar telefone e sem abrir link', async () => {
  class Elemento extends EventTarget {
    value = '';
    textContent = '';
    hidden = true;
    attrs = new Map();
    removeAttribute(nome) { this.attrs.delete(nome); if (nome==='href') delete this.href; }
    setAttribute(nome,valor) { this.attrs.set(nome,valor); }
    focus() { this.focado = true; }
  }
  const e = Object.fromEntries(['triagem','link-whatsapp','resultado','aviso-whatsapp','categoria','urgencia','bairro'].map(id => [id,new Elemento()]));
  globalThis.document = {getElementById:id => e[id]};
  try {
    await import('../triagem-central-ui.js');
    e.categoria.value = base.categoria;
    e.urgencia.value = base.urgencia;
    e.bairro.value = barrados[0];
    const enviar = () => {
      const evento = new Event('submit',{cancelable:true});
      e.triagem.dispatchEvent(evento);
      assert.ok(evento.defaultPrevented);
    };
    enviar();
    assert.match(e.resultado.textContent,/Informe apenas o bairro/);
    assert.ok(!e.resultado.textContent.includes('91234'));
    assert.equal(e.bairro.attrs.get('aria-invalid'),'true');
    assert.equal(e.bairro.attrs.get('aria-errormessage'),'resultado');
    assert.equal(e.bairro.focado,true);
    assert.equal(e['link-whatsapp'].hidden,true);
    assert.equal(e['link-whatsapp'].href,undefined);
    e.bairro.value = 'Vila 7';
    e.triagem.dispatchEvent(new Event('input'));
    assert.equal(e.bairro.attrs.has('aria-invalid'),false);
    assert.equal(e.resultado.textContent,'');
    enviar();
    assert.match(e.resultado.textContent,/^Nada foi enviado\..*Vila 7/);
    assert.equal(e['link-whatsapp'].hidden,true);
  } finally {
    delete globalThis.document;
  }
});
