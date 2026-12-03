import test from 'node:test';
import assert from 'node:assert/strict';
import {indicadoresFila} from '../painel-central-modelo.js';
test('indicadores contam apenas fila carregada e ignoram datas inválidas ou futuras',()=>{
 const agora=Date.parse('2026-12-03T12:00:00Z');
 const dados=[{estado:'novo',urgencia:'urgente',criado_em:'2026-12-03T11:30:00Z'},{estado:'aguardando_profissional',urgencia:'programado',criado_em:'2026-12-03T11:50:00Z'},{estado:'novo',criado_em:'inválido'},{estado:'novo',criado_em:'2026-12-04'},{estado:'concluido',urgencia:'urgente',criado_em:'2026-12-01'}];
 assert.deepEqual(indicadoresFila(dados,agora),{totalCarregado:4,urgentes:1,aguardandoProfissional:1,maiorEsperaMinutos:30});
 assert.equal(indicadoresFila([],agora).maiorEsperaMinutos,null);
 assert.throws(()=>indicadoresFila(null,agora));
});
