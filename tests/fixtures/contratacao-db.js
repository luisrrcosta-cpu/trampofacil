import { readFile, readdir } from 'node:fs/promises';

export const cliente = '00000000-0000-4000-8000-000000000001';
export const profissional = '00000000-0000-4000-8000-000000000002';
export const terceiro = '00000000-0000-4000-8000-000000000003';
export const perfil = '00000000-0000-4000-8000-000000000004';
export const oculto = '00000000-0000-4000-8000-000000000005';

export async function prepararContratacao(db) {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create schema private;
    grant usage on schema auth to public;
    create function auth.jwt() returns jsonb language sql stable as
      $$ select current_setting('request.jwt.claims', true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as
      $$ select (auth.jwt()->>'sub')::uuid $$;

    create table clientes (usuario_id uuid primary key);
    create table profissionais (id uuid primary key, usuario_id uuid, publicado boolean);
    create table catalogo_profissionais (
      id uuid primary key, nome text, cidade text, servico text, descricao text, ativo boolean
    );
    create table solicitacoes (
      id uuid primary key, cliente_usuario_id uuid not null, profissional_id uuid not null,
      profissional_usuario_id uuid not null, titulo text not null, descricao text not null,
      status text not null, valor_centavos integer check (valor_centavos between 100 and 100000000),
      criado_em timestamptz not null, atualizado_em timestamptz not null
    );
    create table historico_solicitacoes (
      id uuid primary key default gen_random_uuid(), criado_em timestamptz not null default now(),
      solicitacao_id uuid, ator_usuario_id uuid, status text, valor_centavos integer
    );

    create table mensagens_solicitacoes (
      id uuid primary key default gen_random_uuid(),
      solicitacao_id uuid not null references solicitacoes(id),
      autor_usuario_id uuid not null default auth.uid(),
      texto text not null check (length(trim(texto)) between 1 and 2000),
      criado_em timestamptz not null default now()
    );
    alter table historico_solicitacoes enable row level security;
    alter table mensagens_solicitacoes enable row level security;
    grant select on historico_solicitacoes, mensagens_solicitacoes to authenticated;
    grant insert (solicitacao_id, texto) on mensagens_solicitacoes to authenticated;
    create policy historico_leitura on historico_solicitacoes for select to authenticated
      using (exists (select 1 from solicitacoes s where s.id = solicitacao_id
        and (select auth.uid()) in (s.cliente_usuario_id, s.profissional_usuario_id)));
    create policy mensagens_leitura on mensagens_solicitacoes for select to authenticated
      using (exists (select 1 from solicitacoes s where s.id = solicitacao_id
        and (select auth.uid()) in (s.cliente_usuario_id, s.profissional_usuario_id)));
    create policy mensagens_envio on mensagens_solicitacoes for insert to authenticated
      with check (autor_usuario_id = (select auth.uid())
        and exists (select 1 from solicitacoes s where s.id = solicitacao_id
          and (select auth.uid()) in (s.cliente_usuario_id, s.profissional_usuario_id)
          and s.status not in ('concluida', 'cancelada')));

    alter table catalogo_profissionais enable row level security;
    alter table solicitacoes enable row level security;
    grant select on catalogo_profissionais to anon, authenticated;
    grant select on solicitacoes to authenticated;
    grant insert (cliente_usuario_id, profissional_id, titulo, descricao),
      update (status, valor_centavos) on solicitacoes to authenticated;
    create policy catalogo_leitura on catalogo_profissionais for select to anon, authenticated using (ativo);
    create policy solicitacoes_leitura on solicitacoes for select to authenticated
      using ((select auth.uid()) in (cliente_usuario_id, profissional_usuario_id));
    create policy solicitacoes_criacao on solicitacoes for insert to authenticated
      with check ((select auth.uid()) = cliente_usuario_id);
    create policy solicitacoes_edicao on solicitacoes for update to authenticated
      using ((select auth.uid()) in (cliente_usuario_id, profissional_usuario_id))
      with check ((select auth.uid()) in (cliente_usuario_id, profissional_usuario_id));

    insert into clientes values ('${cliente}'), ('${profissional}');
    insert into profissionais values ('${perfil}', '${profissional}', true), ('${oculto}', '${terceiro}', false);
    insert into catalogo_profissionais values
      ('${perfil}', 'Pessoa de teste', 'São Paulo', 'Pintura 100%', null, true),
      ('${oculto}', 'Oculto', 'São Paulo', 'Pintura', null, false);
  `);
  await db.exec(await readFile(new URL('../triggers.sql', import.meta.url), 'utf8'));
  await db.exec(`
    create trigger validar_solicitacao before insert or update on solicitacoes
      for each row execute function private.validar_solicitacao();
    create trigger registrar_solicitacao after insert or update on solicitacoes
      for each row execute function private.registrar_solicitacao();
  `);
  const migrations = new URL('../../supabase/migrations/', import.meta.url);
  const migration = (await readdir(migrations)).find((file) => file.endsWith('_conectar_catalogo_e_solicitacoes.sql'));
  await db.exec(await readFile(new URL(migration, migrations), 'utf8'));

}
