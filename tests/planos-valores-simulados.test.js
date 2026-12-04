import test from 'node:test';
import assert from 'node:assert/strict';
import {lerValorSimulado} from '../simulacao-planos-profissionais.js';
test('entrada decimal preserva centavos com vírgula ou ponto sem usar float',()=>{
 for(const [s,v] of [['0',0],['10',1000],['49,90',4990],['49.9',4990],[' 1000,00 ',100000],['0,01',1],['90071992547409,91',Number.MAX_SAFE_INTEGER]])assert.equal(lerValorSimulado(s),v);
});
test('entrada decimal rejeita ambiguidade, expoentes, sinais, símbolos e overflow',()=>{
 for(const s of ['',null,49.9,'1.000,00','1,000.00','1e3','-1','+1','R$ 49,90','10%','1,001','Infinity','90071992547409,92','9'.repeat(40)])assert.throws(()=>lerValorSimulado(s));
});
