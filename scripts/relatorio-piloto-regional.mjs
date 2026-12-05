// Node 20+. Relatório offline; não lê banco, não envia mensagens nem cobra.
// Executar: node scripts/relatorio-piloto-regional.mjs --exemplo
// Dados fictícios: node scripts/relatorio-piloto-regional.mjs amostra.json
// Verificar: node scripts/relatorio-piloto-regional.mjs --autoteste
// A entrada é uma lista como a de EXEMPLO. Use só IDs de teste e datas UTC.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const CANAIS = ['site', 'whatsapp', 'empresarial'];
const RESULTADOS = ['em_atendimento', 'contratado', 'sem_oferta', 'desistiu'];
const CAMPOS = ['id', 'canal', 'recebidoEm', 'primeiraRespostaEm', 'resultado'];
const EXEMPLO = [
  {id:'PILOTO-001',canal:'site',recebidoEm:'2026-12-05T13:00:00Z',primeiraRespostaEm:'2026-12-05T13:06:00Z',resultado:'contratado'},
  {id:'PILOTO-002',canal:'whatsapp',recebidoEm:'2026-12-05T13:00:00Z',primeiraRespostaEm:'2026-12-05T13:14:00Z',resultado:'sem_oferta'},
  {id:'PILOTO-003',canal:'empresarial',recebidoEm:'2026-12-05T13:00:00Z',primeiraRespostaEm:null,resultado:'em_atendimento'},
];

function utc(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(valor)) return NaN;
  const canonico = valor.length === 20 ? valor.replace('Z','.000Z') : valor;
  const ms = Date.parse(canonico);
  return Number.isFinite(ms) && new Date(ms).toISOString() === canonico ? ms : NaN;
}
const umaCasa = n => Number(n.toFixed(1));
function resumir(linhas) {
  const contagem = Object.fromEntries(RESULTADOS.map(chave => [chave,0]));
  const minutos = [];
  for (const {resultado, esperaMs} of linhas) {
    contagem[resultado]++;
    if (esperaMs !== null) minutos.push(esperaMs / 60000);
  }
  minutos.sort((a,b) => a-b);
  const n = minutos.length, meio = Math.floor(n/2);
  return {
    recebidos: linhas.length,
    contratados: contagem.contratado,
    conversaoSobreRecebidosPct: linhas.length ? umaCasa(100 * contagem.contratado / linhas.length) : null,
    emAtendimento: contagem.em_atendimento,
    semOferta: contagem.sem_oferta,
    desistencias: contagem.desistiu,
    comPrimeiraResposta: n,
    semPrimeiraResposta: linhas.length - n,
    medianaPrimeiraRespostaMin: n ? umaCasa(n % 2 ? minutos[meio] : (minutos[meio-1]+minutos[meio])/2) : null,
  };
}

export function relatorioPiloto(amostra) {
  if (!Array.isArray(amostra)) throw new Error('A entrada deve ser uma lista de solicitações fictícias.');
  const ids = new Set();
  const linhas = amostra.map((linha, i) => {
    const erro = motivo => { throw new Error('Linha ' + (i+1) + ': ' + motivo); };
    if (!linha || typeof linha !== 'object' || Array.isArray(linha) ||
        Object.keys(linha).length !== CAMPOS.length || !CAMPOS.every(chave => Object.hasOwn(linha,chave))) {
      erro('use apenas os cinco campos do exemplo, sem dados pessoais.');
    }
    const {id,canal,recebidoEm,primeiraRespostaEm,resultado} = linha;
    if (typeof id !== 'string' || !/^PILOTO-\d{3,8}$/.test(id)) erro('use um identificador fictício no formato PILOTO-001.');
    if (ids.has(id)) erro('identificador duplicado: conte cada solicitação uma vez.');
    ids.add(id);
    if (!CANAIS.includes(canal)) erro('canal inválido.');
    if (!RESULTADOS.includes(resultado)) erro('resultado inválido.');
    const entrada = utc(recebidoEm);
    if (!Number.isFinite(entrada)) erro('data de entrada inválida: use data/hora UTC.');
    const resposta = primeiraRespostaEm === null ? null : utc(primeiraRespostaEm);
    if (resposta !== null && (!Number.isFinite(resposta) || resposta < entrada)) erro('a primeira resposta deve ter data UTC válida, igual ou posterior à entrada.');
    if (resultado === 'contratado' && resposta === null) erro('contratação sem primeira resposta registrada.');
    return {canal,resultado,esperaMs: resposta === null ? null : resposta-entrada};
  });
  return {
    total: resumir(linhas),
    porCanal: Object.fromEntries(CANAIS.map(canal => [canal,resumir(linhas.filter(linha => linha.canal === canal))])),
  };
}

function autoteste() {
  const r = relatorioPiloto(EXEMPLO);
  assert.deepEqual(r.total, {
    recebidos:3, contratados:1, conversaoSobreRecebidosPct:33.3, emAtendimento:1, semOferta:1,
    desistencias:0, comPrimeiraResposta:2, semPrimeiraResposta:1, medianaPrimeiraRespostaMin:10,
  });
  assert.equal(r.porCanal.site.conversaoSobreRecebidosPct,100);
  assert.equal(r.porCanal.empresarial.medianaPrimeiraRespostaMin,null);
  assert.equal(relatorioPiloto([]).total.conversaoSobreRecebidosPct,null);
  assert.equal(relatorioPiloto([EXEMPLO[0]]).total.medianaPrimeiraRespostaMin,6);
  assert.equal(relatorioPiloto([{...EXEMPLO[0],primeiraRespostaEm:EXEMPLO[0].recebidoEm}]).total.medianaPrimeiraRespostaMin,0);
  assert.throws(() => relatorioPiloto([EXEMPLO[0],EXEMPLO[0]]), /duplicado/);
  assert.throws(() => relatorioPiloto([{...EXEMPLO[0],cliente:'DADO-NÃO-PERMITIDO'}]), /cinco campos/);
  assert.throws(() => relatorioPiloto([{...EXEMPLO[0],recebidoEm:'2026-11-31T13:00:00Z'}]), /data de entrada/);
  assert.throws(() => relatorioPiloto([{...EXEMPLO[0],primeiraRespostaEm:'2026-12-05T12:59:59Z'}]), /primeira resposta/);
  assert.throws(() => relatorioPiloto([{...EXEMPLO[0],primeiraRespostaEm:null}]), /contratação sem/);
  assert.throws(() => relatorioPiloto([{...EXEMPLO[0],canal:'outro'}]), /canal inválido/);
  console.log('OK: 12 verificações passaram com dados fictícios.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const entrada = process.argv[2];
    if (process.argv.length !== 3 || !entrada) throw new Error('Use --exemplo, --autoteste ou o caminho de um JSON fictício.');
    if (entrada === '--autoteste') autoteste();
    else {
      let amostra = EXEMPLO;
      if (entrada !== '--exemplo') {
        try { amostra = JSON.parse(await readFile(entrada,'utf8')); }
        catch { throw new Error('Não foi possível ler um arquivo JSON válido.'); }
      }
      console.log(JSON.stringify(relatorioPiloto(amostra),null,2));
    }
  } catch (erro) {
    console.error(erro.message);
    process.exitCode = 1;
  }
}
