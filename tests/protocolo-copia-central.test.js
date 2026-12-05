import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { conectarCadastroCentral } from '../painel-central-cadastro.js';

const id='12345678-1abc-4def-8123-123456789abc';
const operacao='87654321-1abc-4def-8123-123456789abc';
const origem='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
function elemento() {
  const ouvir={};
  return {value:'',textContent:'',hidden:true,
    addEventListener:(evento,fn)=>{ouvir[evento]=fn;},
    disparar:evento=>ouvir[evento]({preventDefault(){}}),
    focus(){this.focado=true;},select(){this.selecionado=true;}
  };
}
function preparar(copiar,fetcher=async()=>({ok:true,json:async()=>id})) {
  const novaSessao={};
  const campos={categoria:{value:'encanador'},urgencia:{value:'urgente'},bairro:{value:'Centro'}};
  const form=Object.assign(elemento(),{elements:{namedItem:n=>campos[n]},querySelector:()=>elemento(),reset(){}});
  const status=elemento(), painel=elemento(), campo=elemento(), botao=elemento(), resposta=elemento(), abrir=elemento();
  const itens={'form-cadastro-central':form,'status-cadastro-central':status,'painel-copia-protocolo-central':painel,
    'abrir-protocolo-registrado-central':abrir,'protocolo-registrado-central':campo,'copiar-protocolo-central':botao,'status-copia-protocolo-central':resposta};
  const config={centralCadastroIdempotente:true,ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',autenticacaoPronta:true,chavePublicavel:'sb_publishable_teste'};
  const ctrl=conectarCadastroCentral({getElementById:n=>itens[n]},
    {requisitar:fn=>fn('sessao-ficticia')},config,()=>origem,fetcher,()=>operacao,copiar);
  ctrl.trocarSessao(novaSessao);
  return {ctrl,novaSessao,form,status,painel,campo,botao,resposta,abrir,
    autorizar(v=true){ctrl.autorizarFila(novaSessao,v);}};
}

test('cópia não aparece antes da confirmação e não envia nem copia sozinha',async()=>{
  const copias=[], gravacoes=[];
  const p=preparar(async valor=>{copias.push(valor);},async (_url,opts)=>{
    gravacoes.push(JSON.parse(opts.body));
    if(gravacoes.length===1) throw new Error('resposta perdida');
    return {ok:true,json:async()=>id};
  });
  assert.equal(p.painel.hidden,true);
  await p.botao.disparar('click');
  assert.deepEqual(copias,[]);
  p.autorizar();
  await p.form.disparar('submit');
  assert.equal(p.painel.hidden,true);
  assert.equal(p.campo.value,'');
  await p.form.disparar('submit');
  assert.equal(p.painel.hidden,false);
  assert.equal(p.campo.value,id);
  assert.deepEqual(gravacoes,[gravacoes[0],gravacoes[0]]);
  assert.deepEqual(copias,[]);
  await p.botao.disparar('click');
  assert.deepEqual(copias,[id]);
  assert.equal(gravacoes.length,2);
  assert.equal(p.resposta.textContent,'Protocolo copiado.');
});

test('sem acesso à área de transferência, seleciona o protocolo para cópia manual',async()=>{
  const p=preparar(async()=>{throw new Error('bloqueado');});
  p.autorizar();
  await p.form.disparar('submit');
  await p.botao.disparar('click');
  assert.equal(p.campo.focado,true);
  assert.equal(p.campo.selecionado,true);
  assert.match(p.resposta.textContent,/Selecione e copie/);
});

test('perda de autorização e troca de sessão limpam o código e descartam avisos antigos',async()=>{
  let resolver;
  const p=preparar(()=>new Promise(ok=>{resolver=ok;}));
  p.autorizar();
  await p.form.disparar('submit');
  const anterior=p.botao.disparar('click');
  p.autorizar(false);
  assert.equal(p.painel.hidden,true);
  assert.equal(p.campo.value,'');
  assert.equal(p.status.textContent,'');
  resolver();
  await anterior;
  assert.equal(p.resposta.textContent,'');
  p.autorizar();
  assert.equal(p.painel.hidden,true);
  await p.form.disparar('submit');
  const outro=p.botao.disparar('click');
  p.ctrl.trocarSessao({});
  resolver();
  await outro;
  assert.equal(p.campo.value,'');
  assert.equal(p.painel.hidden,true);
  assert.equal(p.resposta.textContent,'');
});

test('o HTML começa com a cópia oculta e o campo não é editável',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/<div id="painel-copia-protocolo-central" hidden>/);
  assert.match(html,/<input id="protocolo-registrado-central"[^>]* readonly/);
  assert.match(html,/<button type="button" id="copiar-protocolo-central">Copiar protocolo/);
});

test('abre o acompanhamento apenas com a integração e um chamado confirmado',async()=>{
  const consultas=[];
  const p=preparar(async()=>assert.fail('não deve copiar'));
  p.autorizar();
  await p.form.disparar('submit');
  assert.equal(p.abrir.hidden,true);
  p.ctrl.definirAberturaProtocolo(valor=>consultas.push(valor));
  assert.equal(p.abrir.hidden,false);
  assert.deepEqual(consultas,[]);
  await p.abrir.disparar('click');
  assert.deepEqual(consultas,[id]);
  p.autorizar(false);
  assert.equal(p.abrir.hidden,true);
  await p.abrir.disparar('click');
  assert.deepEqual(consultas,[id]);
});
