import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { PGlite } from '@electric-sql/pglite';
import { criarPreviaLocal } from '../scripts/previa-local.mjs';
import { prepararContratacao, cliente, profissional, terceiro } from './fixtures/contratacao-db.js';

const api = 'https://asdszqtpydiowgerxwee.supabase.co';
const identidades = new Map([['cliente', cliente], ['profissional', profissional], ['terceiro', terceiro]]);
const titulo = 'Pintura fictícia para homologação';

test('um mesmo pedido percorre cliente e profissional no navegador, com banco descartável e sem cobrança', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await prepararContratacao(db);
  const servidor = criarPreviaLocal().listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  t.after(() => { servidor.close(); servidor.closeAllConnections(); });
  const local = 'http://127.0.0.1:' + servidor.address().port;
  const browser = await chromium.launch({ executablePath: process.env.TRAMPOFACIL_CHROMIUM || '/usr/bin/chromium' });
  t.after(() => browser.close());
  const falhas = [], externos = [], pagamentos = [];
  const como = (usuario, fn) => db.transaction(async tx => {
    if (!usuario) await tx.exec('set local role anon');
    else {
      await tx.exec('set local role authenticated');
      await tx.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({sub:usuario,is_anonymous:false})]);
    }
    return fn(tx);
  });

  async function responder(route) {
    const req = route.request();
    const url = new URL(req.url());
    const p = url.pathname, metodo = req.method();
    if (url.origin === local) {
      if (p === '/config.js') return route.fulfill({contentType:'text/javascript', body:
        `window.TRAMPOFACIL_SUPABASE={ambiente:'homologacao',url:'${api}',chavePublicavel:'sb_publishable_ficticia',autenticacaoPronta:true};`});
      if (p === '/') {
        // O meta CSP original permanece. O bridge intercepta 100% das chamadas antes da rede.
        const pagina = await route.fetch();
        const headers = pagina.headers();
        delete headers['content-security-policy'];
        return route.fulfill({response:pagina, headers});
      }
      return route.continue();
    }
    if (url.origin !== api) {
      externos.push(req.url());
      return route.abort();
    }
    if (/pagamento|checkout|pagbank|\/functions\//.test(p)) {
      pagamentos.push(p);
      return route.abort();
    }
    const corpo = req.postDataJSON();
    if (p === '/auth/v1/otp' || p === '/auth/v1/verify') {
      const papel = corpo.email.split('@')[0];
      assert.equal(corpo.email, papel + '@exemplo.invalid');
      const id = identidades.get(papel);
      assert.ok(id);
      if (p.endsWith('/otp')) {
        assert.equal(corpo.create_user,false);
        return route.fulfill({json:{}});
      }
      assert.equal(corpo.token,'123456');
      return route.fulfill({json:{access_token:papel,user:{id}}});
    }
    if (p === '/rest/v1/rpc/buscar_profissionais') {
      const resultado = await como(null, tx => tx.query('select * from buscar_profissionais($1,$2,$3)', [
        corpo.termo_servico, corpo.termo_cidade, corpo.pagina,
      ]));
      return route.fulfill({json:resultado.rows});
    }
    const usuario = identidades.get(req.headers().authorization?.replace(/^Bearer /,''));
    const filtro = nome => {
      const v = url.searchParams.get(nome);
      assert.ok(v?.startsWith('eq.'), 'filtro obrigatório: ' + nome);
      return v.slice(3);
    };
    if (p === '/rest/v1/catalogo_profissionais') {
      assert.equal(url.searchParams.get('select'), 'foto_path,galeria');
      const registro = await como(null, tx => tx.query('select id from catalogo_profissionais where id=$1', [filtro('id')]));
      return route.fulfill({json:registro.rows.map(() => ({foto_path:null,galeria:[]}))});
    }
    assert.ok(usuario, p);
    if (p === '/rest/v1/clientes') {
      assert.equal(filtro('usuario_id'),usuario);
      return route.fulfill({json:usuario === cliente ? [{
        usuario_id:cliente,nome:'Cliente fictício',email:'cliente@exemplo.invalid',
        telefone:'11999999999',cidade:'São Paulo',
      }] : []});
    }
    const resultado = await como(usuario, tx => {
      if (p === '/rest/v1/solicitacoes') {
        if (metodo === 'POST') return tx.query(
          'insert into solicitacoes (id,cliente_usuario_id,profissional_id,titulo,descricao) values ($1,$2,$3,$4,$5) returning id',
          [corpo.id,corpo.cliente_usuario_id,corpo.profissional_id,corpo.titulo,corpo.descricao],
        );
        if (metodo === 'PATCH') {
          const chaves = Object.keys(corpo).sort();
          const proposta = corpo.status === 'proposta';
          assert.deepEqual(chaves, proposta ? ['status','valor_centavos'] : ['status']);
          const valorAceite = corpo.status === 'aceita' ? filtro('valor_centavos') : null;
          const filtros = [corpo.status, filtro('id'), filtro('cliente_usuario_id'), filtro('profissional_usuario_id'),
            filtro('atualizado_em'), filtro('status'), valorAceite];
          return tx.query(`update solicitacoes set status = $1${proposta ? ', valor_centavos = $8' : ''}
            where id=$2 and cliente_usuario_id=$3 and profissional_usuario_id=$4 and atualizado_em=$5
              and status=$6 and ($7::integer is null or valor_centavos=$7) returning id`,
            proposta ? [...filtros,corpo.valor_centavos] : filtros);
        }
        assert.equal(metodo,'GET');
        return tx.query(`select id,cliente_usuario_id,profissional_usuario_id,titulo,descricao,status,valor_centavos,
          to_char(atualizado_em at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') atualizado_em
          from solicitacoes where ($1::uuid is null or id=$1) order by atualizado_em desc,id desc`,
          [url.searchParams.has('id') ? filtro('id') : null]);
      }
      if (p === '/rest/v1/historico_solicitacoes') {
        return tx.query('select id,criado_em,status,valor_centavos from historico_solicitacoes where solicitacao_id=$1 order by criado_em desc,id desc',
          [filtro('solicitacao_id')]);
      }
      if (p === '/rest/v1/mensagens_solicitacoes') {
        if (metodo === 'POST') return tx.query('insert into mensagens_solicitacoes (solicitacao_id,texto) values ($1,$2)',
          [corpo.solicitacao_id,corpo.texto]);
        return tx.query('select id,criado_em,autor_usuario_id,texto from mensagens_solicitacoes where solicitacao_id=$1 order by criado_em desc,id desc',
          [filtro('solicitacao_id')]);
      }
      throw Error('Rota não prevista neste ensaio: ' + p);
    });
    return route.fulfill({json:resultado.rows, status:metodo === 'POST' ? 201 : 200});
  }
  async function abrir() {
    const ctx = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await ctx.route('**/*', route => responder(route).catch(erro => {
      falhas.push(String(erro.stack ?? erro));
      return route.fulfill({status:500,json:{}});
    }));
    const page = await ctx.newPage();
    page.setDefaultTimeout(6000);
    page.on('dialog', d => d.accept());
    page.on('pageerror', erro => falhas.push(String(erro)));
    await page.goto(local);
    return page;
  }
  const botao = (page, name) => page.getByRole('button',{name,exact:true});
  const status = (page, nome) => page.locator('#lista-solicitacoes').getByText(nome,{exact:true}).waitFor();
  const atualizar = page => page.locator('#solicitacoes').getByRole('button',{name:'Atualizar',exact:true}).click();
  async function entrar(page,papel) {
    await page.locator('#form-entrar').getByLabel('E-mail').fill(papel + '@exemplo.invalid');
    await botao(page,'Enviar código').click();
    await page.getByLabel('Código de acesso').fill('123456');
    await botao(page,'Entrar').click();
  }
  t.after(() => assert.deepEqual({falhas,externos,pagamentos},{falhas:[],externos:[],pagamentos:[]}));
  const c = await abrir();
  await botao(c,'Buscar profissionais').click();
  await c.locator('#form-busca').getByLabel('Serviço').fill('Pintura');
  await c.locator('#form-busca').getByLabel('Cidade').fill('São Paulo');
  await botao(c,'Buscar').click();
  await c.getByText('Pessoa de teste',{exact:true}).waitFor();
  await botao(c,'Solicitar serviço').click();
  await entrar(c,'cliente');
  await c.getByLabel('Título').fill(titulo);
  await c.locator('#form-solicitacao').getByLabel('Descrição').fill('Pintar uma parede no cenário de teste.');
  await botao(c,'Enviar solicitação').click();
  await status(c,'Enviada · Solicitada');

  const p = await abrir();
  await botao(p,'Minhas solicitações').click();
  await entrar(p,'profissional');
  await status(p,'Recebida · Solicitada');
  await botao(p,'Ver histórico e mensagens').click();
  await p.getByRole('textbox',{name:'Mensagem',exact:true}).fill('Mensagem fictícia do profissional.');
  await botao(p,'Enviar mensagem').click();
  await p.getByText('Mensagem fictícia do profissional.',{exact:true}).waitFor();
  await botao(p,'Voltar às solicitações').click();
  await p.getByLabel('Valor da proposta (R$)').fill('150');
  await botao(p,'Enviar proposta').click();
  await status(p,'Recebida · Proposta enviada');

  await atualizar(c);
  await status(c,'Enviada · Proposta enviada');
  await botao(c,'Aceitar proposta').click();
  await status(c,'Enviada · Aceita');
  await atualizar(p);
  await botao(p,'Iniciar serviço').click();
  await status(p,'Recebida · Em andamento');
  await botao(p,'Marcar como entregue').click();
  await status(p,'Recebida · Entregue');
  await atualizar(c);
  await botao(c,'Concluir serviço').click();
  await status(c,'Enviada · Concluída');
  await atualizar(p);
  await status(p,'Recebida · Concluída');
  for (const tela of [c,p]) assert.ok(await tela.evaluate(()=>document.documentElement.scrollWidth<=390),'a contratação deve caber na tela do celular');

  for (const pessoa of [c,p]) {
    await botao(pessoa,'Ver histórico e mensagens').click();
    await pessoa.getByText('Situação atual: Concluída',{exact:true}).waitFor();
    await pessoa.locator('#historico-conversa li').last().waitFor();
    assert.equal(await pessoa.locator('#historico-conversa li').count(),6);
    await pessoa.getByText('Mensagem fictícia do profissional.',{exact:true}).waitFor();
    assert.equal(await botao(pessoa,'Enviar mensagem').isVisible(),false);
  }
  const x = await abrir();
  await botao(x,'Minhas solicitações').click();
  await entrar(x,'terceiro');
  await x.getByText('Nenhuma solicitação encontrada.',{exact:true}).waitFor();
  assert.equal(await x.getByRole('heading',{name:titulo,exact:true}).count(),0);

  const {rows} = await db.query('select titulo,status,valor_centavos from solicitacoes');
  assert.deepEqual(rows,[{titulo,status:'concluida',valor_centavos:15000}]);
  const eventos = await db.query('select ator_usuario_id,status from historico_solicitacoes order by criado_em');
  assert.deepEqual(eventos.rows.map(e=>[e.ator_usuario_id,e.status]),[
    [cliente,'solicitada'],[profissional,'proposta'],[cliente,'aceita'],
    [profissional,'em_andamento'],[profissional,'entregue'],[cliente,'concluida'],
  ]);
});
