-- Candidato para revisão e testes isolados. Não aplicar automaticamente.
begin;
create schema central_atendimento;
revoke all on schema central_atendimento from public, anon, authenticated;
create table central_atendimento.chamados (
 id uuid primary key default gen_random_uuid(),
 categoria text not null check (categoria in ('eletricista','encanador','chaveiro','manutencao-residencial')),
 urgencia text not null check (urgencia in ('urgente','programado')),
 bairro text not null check (char_length(btrim(bairro)) between 2 and 80),
 estado text not null default 'novo' check (estado in ('novo','aguardando_profissional','profissional_localizado','em_atendimento','concluido','cancelado')),
 criado_em timestamptz not null default now()
);
alter table central_atendimento.chamados enable row level security;
revoke all on central_atendimento.chamados from public, anon, authenticated;
create index chamados_fila_idx on central_atendimento.chamados (urgencia, criado_em) where estado in ('novo','aguardando_profissional');
-- Nenhuma política ou concessão de acesso até revisão da autorização administrativa.
commit;
