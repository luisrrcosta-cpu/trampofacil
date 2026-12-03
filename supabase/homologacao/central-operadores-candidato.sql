-- Candidato privado. Não aplicar automaticamente.
begin;
create table central_atendimento.operadores (
 usuario_id uuid primary key references auth.users(id) on delete restrict,
 ativo boolean not null default false,
 criado_em timestamptz not null default now()
);
alter table central_atendimento.operadores enable row level security;
revoke all on central_atendimento.operadores from public, anon, authenticated;
-- Sem operadores cadastrados por padrão. Sem autorização baseada em user_metadata.
-- A futura operação autenticada deverá consultar auth.uid() e bloquear a linha
-- do operador ativo durante a transação, antes de modificar o chamado.
commit;
