import test from 'node:test';
import assert from 'node:assert/strict';
import {dimensoesFoto,prepararFoto} from '../foto-imagem.js';

function png(w,h){const b=new Uint8Array(24);b.set([137,80,78,71,13,10,26,10]);const v=new DataView(b.buffer);v.setUint32(8,13);v.setUint32(12,0x49484452);v.setUint32(16,w);v.setUint32(20,h);return b;}
test('foto: limita tamanho, formato real e dimensões antes de decodificar',async()=>{
 assert.deepEqual(dimensoesFoto(png(512,400),'image/png'),{largura:512,altura:400});
 for(const [w,h]of [[0,10],[10,0],[4097,1],[1,4097],[0xffffffff,0xffffffff]])assert.throws(()=>dimensoesFoto(png(w,h),'image/png'));
 assert.throws(()=>dimensoesFoto(png(20,20),'image/jpeg'));
 assert.throws(()=>dimensoesFoto(new Uint8Array(5*1024*1024+1),'image/png'));
 assert.throws(()=>dimensoesFoto(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),'image/png'));
 await assert.rejects(prepararFoto(new Blob(['<svg/>'],{type:'image/svg+xml'})));
 await assert.rejects(prepararFoto(new Blob([new Uint8Array(5*1024*1024+1)],{type:'image/jpeg'})));
});
test('foto: JPEG tem dimensões conferidas por segmento, incluindo metadados iniciais',()=>{
 const b=new Uint8Array(40);b.set([255,216,255,225,0,6,0,0,0,0,255,192,0,17,8,0,100,0,200,3,1,17,0,2,17,0,3,17,0]);
 assert.deepEqual(dimensoesFoto(b,'image/jpeg'),{largura:200,altura:100});
 const truncado=b.slice(0,26);assert.throws(()=>dimensoesFoto(truncado,'image/jpeg'));
 b[12]=255;b[13]=255;assert.throws(()=>dimensoesFoto(b,'image/jpeg'));
});

test('foto recebida: rejeita dimensões acima do limite de exibição antes de decodificar',async()=>{
 await assert.rejects(prepararFoto(new Blob([png(513,100)],{type:'image/png'}),512),/Dimensões/);
 await assert.rejects(prepararFoto(new Blob([png(100,513)],{type:'image/png'}),512),/Dimensões/);
});
