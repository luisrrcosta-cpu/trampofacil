import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {conectarTriagemEmpresarial, prepararTriagemEmpresarial} from '../triagem-empresarial.js';
import {criarPreviaLocal} from '../scripts/previa-local.mjs';

const base={tipo:'condominio',categoria:'encanador',modalidade:'avulso',urgencia:'programado',bairro:' Vila 7 '};

test('serviço avulso não carrega frequência; manutenção recorrente registra preferência',()=>{
  const avulso=prepararTriagemEmpresarial(base);
  assert.deepEqual(avulso,{tipo:'Condomínio',modalidade:'Serviço avulso',frequencia:null,servico:'Hidráulica',
    urgencia:'Pode ser agendado',bairro:'Vila 7',cidade:'São João da Boa Vista'});
  const recorrente=prepararTriagemEmpresarial({...base,tipo:'imobiliaria',modalidade:'recorrente',frequencia:'trimestral'});
  assert.equal(recorrente.tipo,'Imobiliária');
  assert.equal(recorrente.modalidade,'Manutenção recorrente');
  assert.equal(recorrente.frequencia,'Trimestral');
});

test('opções inválidas não passam e dados de contato não entram no resumo',()=>{
  assert.throws(()=>prepararTriagemEmpresarial({...base,tipo:'__proto__'}));
  assert.throws(()=>prepararTriagemEmpresarial({...base,tipo:['condominio']}));
  assert.throws(()=>prepararTriagemEmpresarial({...base,modalidade:'recorrente'}));
  assert.throws(()=>prepararTriagemEmpresarial({...base,frequencia:'mensal'}));
  assert.throws(()=>prepararTriagemEmpresarial({...base,bairro:'Centro pessoa@exemplo.invalid'}),{code:'APENAS_BAIRRO'});
  assert.equal(Object.hasOwn(prepararTriagemEmpresarial({...base,email:'pessoa@exemplo.invalid'}),'email'),false);
});

test('formulário apaga frequência e resumo antigo ao alternar para avulso',()=>{
  class Elemento extends EventTarget {
    attrs=new Map();
    removeAttribute(k){this.attrs.delete(k);}
    setAttribute(k,v){this.attrs.set(k,v);}
    focus(){this.focado=true;}
  }
  const campos=Object.fromEntries(Object.entries({...base,frequencia:''}).map(([k,value])=>[k,Object.assign(new Elemento(),{value})]));
  const form=Object.assign(new Elemento(),{elements:{namedItem:k=>campos[k]}});
  const resultado=new Elemento(), wrapper=new Elemento();
  const doc={getElementById:k=>({'triagem-empresa':form,'resultado':resultado,'campo-frequencia-empresa':wrapper})[k]};
  conectarTriagemEmpresarial(doc);
  const editar=()=>form.dispatchEvent(new Event('input'));
  const enviar=()=>{
    const evento=new Event('submit',{cancelable:true});
    form.dispatchEvent(evento);
    assert.equal(evento.defaultPrevented,true);
  };
  assert.equal(wrapper.hidden,true);
  campos.modalidade.value='recorrente';
  editar();
  assert.equal(wrapper.hidden,false);
  assert.equal(campos.frequencia.required,true);
  campos.frequencia.value='mensal';
  enviar();
  assert.match(resultado.textContent,/Nada foi enviado.*Manutenção recorrente.*Mensal/);
  campos.modalidade.value='avulso';
  editar();
  assert.equal(campos.frequencia.disabled,true);
  assert.equal(campos.frequencia.value,'');
  assert.equal(resultado.textContent,'');
  enviar();
  assert.match(resultado.textContent,/Nada foi enviado.*Serviço avulso/);
  assert.doesNotMatch(resultado.textContent,/Mensal/);
  campos.bairro.value='Rua Exemplo, 31';
  enviar();
  assert.equal(campos.bairro.attrs.get('aria-invalid'),'true');
  assert.doesNotMatch(resultado.textContent,/Exemplo, 31/);
});

test('prévia serve os arquivos empresariais sem permitir gravação',async t=>{
  const s=criarPreviaLocal().listen(0,'127.0.0.1');
  await once(s,'listening');
  t.after(()=>{s.close();s.closeAllConnections();});
  const origem='http://127.0.0.1:'+s.address().port;
  const pagina=await fetch(origem+'/triagem-empresarial.html');
  assert.equal(pagina.status,200);
  assert.match(pagina.headers.get('content-security-policy'),/connect-src 'none'/);
  const html=await pagina.text();
  assert.match(html,/Atendimento empresarial/);
  assert.match(html,/form-action 'none'/);
  assert.match(html,/<script type="module" src="\.\/triagem-empresarial\.js">/);
  const js=await fetch(origem+'/triagem-empresarial.js');
  assert.equal(js.status,200);
  await js.text();
  const post=await fetch(origem+'/triagem-empresarial.html',{method:'POST'});
  assert.equal(post.status,405);
  await post.text();
  const pacote=await readFile(new URL('../scripts/preparar-interface.mjs',import.meta.url),'utf8');
  assert.match(pacote,/'triagem-empresarial\.html','triagem-empresarial\.js'/);
});
