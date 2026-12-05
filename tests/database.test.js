import assert from 'node:assert/strict';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

import { prepararContratacao, cliente, profissional, terceiro, perfil, oculto } from './fixtures/contratacao-db.js';

const pedido = '00000000-0000-0000-0000-000000000006';

test('catálogo, solicitações e conversas respeitam acesso, autoria e transições', async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await prepararContratacao(db);

  await db.exec('set role anon');
  const busca = await db.query("select * from buscar_profissionais('100%', 'SÃO')");
  assert.deepEqual(busca.rows.map((row) => row.id), [perfil]);
  assert.deepEqual(Object.keys(busca.rows[0]), ['id', 'nome', 'cidade', 'servico', 'descricao']);
  assert.deepEqual((await db.query("select * from buscar_profissionais('100_', '')")).rows, []);
  assert.deepEqual((await db.query("select * from buscar_profissionais('', '', 1)")).rows, []);
  await assert.rejects(db.query('select * from solicitacoes'), /permission denied/);

  const autenticar = (sub, is_anonymous = false) => db.exec(
    `set role authenticated; set request.jwt.claims = '${JSON.stringify({ sub, is_anonymous })}'`,
  );
  const falar = (texto, alvo = pedido) => db.query(
    'insert into mensagens_solicitacoes (solicitacao_id,texto) values ($1,$2) returning autor_usuario_id',
    [alvo, texto],
  );
  const criar = (ator, alvo, id = pedido) => db.query(
    'insert into solicitacoes (id,cliente_usuario_id,profissional_id,titulo,descricao) values ($1,$2,$3,$4,$5) returning status,profissional_usuario_id',
    [id, ator, alvo, 'Pintura', 'Pintar uma parede'],
  );
  await autenticar(cliente, true);
  await assert.rejects(criar(cliente, perfil), /row-level security/);
  await autenticar(cliente);
  await assert.rejects(criar(cliente, oculto), /indisponível/);
  await assert.rejects(criar(terceiro, perfil), /cadastro de cliente/);
  assert.deepEqual((await criar(cliente, perfil)).rows, [{ status: 'solicitada', profissional_usuario_id: profissional }]);
  await assert.rejects(criar(cliente, perfil), /duplicate key/);
  await assert.rejects(falar('   '), /check constraint/);
  assert.deepEqual((await falar('Mensagem fictícia do cliente')).rows, [{ autor_usuario_id: cliente }]);
  await assert.rejects(db.query(
    'insert into mensagens_solicitacoes (solicitacao_id,texto,autor_usuario_id) values ($1,$2,$3)',
    [pedido, 'Tentativa fictícia', profissional],
  ), /permission denied/);
  assert.equal((await db.query('select * from historico_solicitacoes')).rows.length, 1);
  await assert.rejects(db.exec("update historico_solicitacoes set status = 'cancelada'"), /permission denied/);
  await assert.rejects(db.exec("update mensagens_solicitacoes set texto = 'Alterado'"), /permission denied/);
  await assert.rejects(db.exec("update solicitacoes set titulo = 'Alterado'"), /permission denied/);
  await assert.rejects(db.exec("update solicitacoes set status = 'aceita'"), /não permitida/);
  await autenticar(terceiro);
  assert.deepEqual((await db.query('select id from solicitacoes')).rows, []);
  assert.deepEqual((await db.query('select * from historico_solicitacoes')).rows, []);
  assert.deepEqual((await db.query('select * from mensagens_solicitacoes')).rows, []);
  await assert.rejects(falar('Mensagem de terceiro'), /row-level security/);
  await autenticar(cliente, true);
  assert.deepEqual((await db.query('select * from mensagens_solicitacoes')).rows, []);
  await assert.rejects(falar('Mensagem de sessão anônima'), /row-level security/);
  await autenticar(terceiro);
  assert.equal((await db.query("update solicitacoes set status = 'cancelada'")).affectedRows, 0);
  await autenticar(profissional);
  assert.deepEqual((await falar('Resposta fictícia do profissional')).rows, [{ autor_usuario_id: profissional }]);
  await db.exec("update solicitacoes set status = 'proposta', valor_centavos = 15000");
  // Cobrança não está integrada: nenhum participante pode inventar um estado pago.
  await assert.rejects(db.exec("update solicitacoes set status = 'pago'"), /não permitida/);
  await assert.rejects(db.exec("update solicitacoes set status = 'proposta', valor_centavos = 0"), /check constraint/);
  await assert.rejects(db.exec("update solicitacoes set status = 'proposta', valor_centavos = 100000001"), /check constraint/);
  await autenticar(cliente);
  await assert.rejects(db.exec("update solicitacoes set status = 'pago'"), /não permitida/);
  await assert.rejects(db.exec("update solicitacoes set status = 'aceita', valor_centavos = 1"), /não permitida/);
  await db.exec("update solicitacoes set status = 'aceita'");
  await autenticar(profissional);
  await assert.rejects(db.exec("update solicitacoes set status = 'em_andamento', valor_centavos = 20000"), /valor aceito/);
  assert.equal((await db.query('select valor_centavos from solicitacoes')).rows[0].valor_centavos, 15000);
  await db.exec("update solicitacoes set status = 'em_andamento'");
  await assert.rejects(db.exec("update solicitacoes set status = 'cancelada'"), /não permitida/);
  await autenticar(cliente);
  await assert.rejects(db.exec("update solicitacoes set status = 'cancelada'"), /não permitida/);
  await autenticar(profissional);
  await db.exec("update solicitacoes set status = 'entregue'");
  await autenticar(cliente);
  await db.exec("update solicitacoes set status = 'concluida'");
  await assert.rejects(falar('Mensagem após conclusão'), /row-level security/);
  await assert.rejects(db.exec('delete from mensagens_solicitacoes'), /permission denied/);
  await assert.rejects(db.exec('delete from historico_solicitacoes'), /permission denied/);
  assert.equal((await db.query('select * from mensagens_solicitacoes')).rows.length, 2);
  const historico = await db.query('select status from historico_solicitacoes');
  assert.deepEqual(historico.rows.map(({ status }) => status),
    ['solicitada', 'proposta', 'aceita', 'em_andamento', 'entregue', 'concluida']);

  const cancelado = '00000000-0000-0000-0000-000000000007';
  await criar(cliente, perfil, cancelado);
  await autenticar(profissional);
  await db.query("update solicitacoes set status = 'cancelada' where id = $1", [cancelado]);
  await assert.rejects(falar('Mensagem após cancelamento', cancelado), /row-level security/);
  assert.deepEqual((await db.query('select status from historico_solicitacoes where solicitacao_id=$1', [cancelado])).rows,
    [{ status: 'solicitada' }, { status: 'cancelada' }]);
  await autenticar(cliente);
  assert.deepEqual((await db.query('select status from solicitacoes where id=$1', [cancelado])).rows,
    [{ status: 'cancelada' }]);
});

