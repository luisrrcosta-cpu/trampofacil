-- Candidato isolado: exige aceite bilateral antes de iniciar solicitações novas.
-- Aplicar somente após registrar uma minuta aprovada, disponibilizar a criação
-- e o aceite na interface, gerar a migração pelo CLI e validar em homologação.
-- Não aplicar em produção por este arquivo. A elegibilidade histórica usa
-- solicitacoes.criado_em: pedidos anteriores ao instante de ativação são
-- preservados mesmo que sejam aceitos ou iniciados depois.
begin;

create table private.regra_inicio_contrato (
  singleton boolean primary key default true check(singleton is true),
  exigir_desde timestamptz not null default clock_timestamp()
);
insert into private.regra_inicio_contrato(singleton) values(true);
alter table private.regra_inicio_contrato enable row level security;
revoke all on private.regra_inicio_contrato from public,anon,authenticated,service_role;

create function private.impedir_alteracao_regra_inicio_contrato()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 raise exception 'A regra de início contratual é imutável' using errcode='42501';
end;$$;
create trigger preservar_regra_inicio_contrato
before update or delete on private.regra_inicio_contrato
for each row execute function private.impedir_alteracao_regra_inicio_contrato();
revoke all on function private.impedir_alteracao_regra_inicio_contrato()
 from public,anon,authenticated,service_role;

create function private.validar_aceite_para_inicio_servico()
returns trigger language plpgsql security definer set search_path='' as $$
declare
 corte timestamptz;
 versao private.versoes_rascunho_contrato%rowtype;
 aceites_bilaterais boolean;
begin
 if old.status is distinct from 'aceita' or new.status is distinct from 'em_andamento' then
  return new;
 end if;

 select exigir_desde into corte
 from private.regra_inicio_contrato where singleton is true for share;
 if not found then
  raise exception 'Regra de elegibilidade contratual indisponível; início bloqueado.' using errcode='55000';
 end if;

 -- Preserva pedidos históricos com base na data imutável de criação.
 if old.criado_em is not null and old.criado_em<corte then return new; end if;

 select * into versao from private.versoes_rascunho_contrato v
 where v.solicitacao_id=old.id order by v.revisao desc limit 1;
 if not found or versao.hash_sha256 !~ '^[0-9a-f]{64}$'
 or versao.orcamento_em is distinct from old.atualizado_em
 or versao.snapshot->>'solicitacao_id' is distinct from old.id::text
 or versao.snapshot->>'cliente_usuario_id' is distinct from old.cliente_usuario_id::text
 or versao.snapshot->>'profissional_usuario_id' is distinct from old.profissional_usuario_id::text
 or (versao.snapshot->>'total_centavos')::integer is distinct from old.valor_centavos then
  raise exception 'Versão contratual atual ausente ou desatualizada; consulte e gere a versão vigente.' using errcode='23514';
 end if;

 select
  exists(select 1 from private.aceites_rascunho_contrato a
   where a.versao_id=versao.id and a.usuario_id=old.cliente_usuario_id
    and a.papel='cliente' and a.hash_exibido=versao.hash_sha256
    and a.declaracao_confirmada is true)
  and exists(select 1 from private.aceites_rascunho_contrato a
   where a.versao_id=versao.id and a.usuario_id=old.profissional_usuario_id
    and a.papel='profissional' and a.hash_exibido=versao.hash_sha256
    and a.declaracao_confirmada is true)
 into aceites_bilaterais;

 if aceites_bilaterais is distinct from true then
  raise exception 'As duas partes precisam aceitar a versão contratual atual antes do início.' using errcode='23514';
 end if;
 return new;
end;$$;
create trigger exigir_aceites_inicio_servico
before update of status on public.solicitacoes
for each row execute function private.validar_aceite_para_inicio_servico();
revoke all on function private.validar_aceite_para_inicio_servico()
 from public,anon,authenticated,service_role;

commit;
