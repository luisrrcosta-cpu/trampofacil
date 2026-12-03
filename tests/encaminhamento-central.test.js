import {test} from 'node:test';
import assert from 'node:assert/strict';
import {linkCentral, gerarLinkCentral} from '../encaminhamento-central.js';
import {centralWhatsApp} from '../config-central.js';
test('contato configurado no formato internacional e desativado',()=>{
 assert.match(centralWhatsApp.numero,/^55[1-9][0-9]{10}$/);
 assert.equal(centralWhatsApp.habilitado,false);
 assert.ok(Object.isFrozen(centralWhatsApp));
});
test('encaminhamento desativado não gera link nem processa dados',()=>{
 assert.equal(linkCentral({categoria:'eletricista',urgencia:'urgente',bairro:'Centro'}),null);
 assert.equal(linkCentral(null),null);
});

test('link habilitado codifica mensagem e mantém destino fixo',()=>{
 const config={habilitado:true,numero:'5511999999999'};
 const url=new URL(gerarLinkCentral({categoria:'eletricista',urgencia:'urgente',bairro:'Centro & Norte'},config));
 assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/5511999999999');assert.match(url.searchParams.get('text'),/Centro & Norte/);
 assert.equal(gerarLinkCentral({}, {...config,numero:'https://example.com'}),null);
 assert.throws(()=>gerarLinkCentral({categoria:'inválida'},config));
});

test('configuração habilita somente a origem privada exata',async()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'location');
 try {
 const origens=['https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site','https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site.example.com','http://trampofacil-homologacao-luis.artfulazure32.chatgpt.site','https://example.com'];
 for(const [i,origin] of origens.entries()){
 Object.defineProperty(globalThis,'location',{configurable:true,value:{origin}});
 const {centralWhatsApp:config}=await import('../config-central.js?origem='+i);
 assert.equal(config.habilitado,i===0);
 }
 } finally {if(original)Object.defineProperty(globalThis,'location',original);else delete globalThis.location;}
});
