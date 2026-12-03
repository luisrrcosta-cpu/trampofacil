-- Candidato; depende de central-chamados-candidato.sql. Não aplicar automaticamente.
begin;
create table central_atendimento.historico (
 id uuid primary key default gen_random_uuid(),
 chamado_id uuid not null references central_atendimento.chamados(id) on delete restrict,
 estado_anterior text not null,
 estado_novo text not null,
 operador_id uuid not null,
 criado_em timestamptz not null default now(),
 check (
 (estado_anterior='novo' and estado_novo in ('aguardando_profissional','cancelado')) or
 (estado_anterior='aguardando_profissional' and estado_novo in ('profissional_localizado','cancelado')) or
 (estado_anterior='profissional_localizado' and estado_novo in ('aguardando_profissional','em_atendimento','cancelado')) or
 (estado_anterior='em_atendimento' and estado_novo in ('concluido','cancelado'))
 )
);
alter table central_atendimento.historico enable row level security;
revoke all on central_atendimento.historico from public, anon, authenticated;
create index historico_chamado_idx on central_atendimento.historico(chamado_id,criado_em);
-- Escrita futura exclusivamente por operação atômica autorizada no servidor.
commit;
