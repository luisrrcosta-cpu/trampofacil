-- Somente TrampoFacil-Homologacao. Leitura agregada, sem nomes/IDs/datas individuais.
begin read only;
select jsonb_build_object(
 'coluna',(select to_jsonb(c) from (select data_type,is_nullable,column_default from information_schema.columns where table_schema='public' and table_name='profissionais' and column_name='criado_em') c),
 'rls',(select relrowsecurity from pg_class where oid='public.profissionais'::regclass),
 'permissoes',(select jsonb_agg(x) from (select r,
 has_column_privilege(r,'public.profissionais','criado_em','INSERT') inserir_data,
 has_column_privilege(r,'public.profissionais','criado_em','UPDATE') alterar_data
 from unnest(array['anon','authenticated']) r) x),
 'contagem',(select jsonb_build_object('total',count(*),'sem_data',count(*) filter(where criado_em is null),'data_infinita',count(*) filter(where criado_em is not null and not isfinite(criado_em)),'data_futura',count(*) filter(where criado_em>statement_timestamp())) from public.profissionais)
) auditoria;
rollback;
