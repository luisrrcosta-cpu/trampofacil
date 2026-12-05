import { readFile } from 'node:fs/promises';

export const operador = '00000000-0000-4000-8000-000000000101';
export const sessaoOperador = '00000000-0000-4000-8000-000000000102';
export const outraConta = '00000000-0000-4000-8000-000000000103';
export const outraSessao = '00000000-0000-4000-8000-000000000104';

export async function prepararBanco(db) {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key);
    create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
    create function auth.jwt() returns jsonb language sql stable as
      $$ select current_setting('request.jwt.claims',true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as
      $$ select (auth.jwt()->>'sub')::uuid $$;
  `);
  for (const nome of ['chamados','historico','transicao','operadores','transicao-autorizada','consulta','criar-chamado','rpc']) {
    await db.exec(await readFile(new URL('../../supabase/homologacao/central-'+nome+'-candidato.sql',import.meta.url),'utf8'));
  }
  await db.exec(await readFile(new URL('../../supabase/migrations/20261204152531_central_rpc_autenticada_homologacao.sql',import.meta.url),'utf8'));
  await db.query('insert into auth.users values ($1),($2)', [operador,outraConta]);
  await db.query('insert into auth.sessions values ($1,$2,null),($3,$4,null)', [sessaoOperador,operador,outraSessao,outraConta]);
  await db.query('insert into central_atendimento.operadores(usuario_id,ativo) values ($1,true)', [operador]);
}
