import {test} from 'node:test';
import assert from 'node:assert/strict';
import {linkCentral} from '../encaminhamento-central.js';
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
