-- Somente homologação; não aplicar em produção. Nenhuma declaração é presumida.
alter table public.profissionais add column emite_nota_fiscal boolean not null default false;
alter table public.catalogo_profissionais add column emite_nota_fiscal boolean not null default false;
grant select(emite_nota_fiscal),insert(emite_nota_fiscal),update(emite_nota_fiscal) on public.profissionais to authenticated;
-- O catálogo continua sujeito à RLS existente. Não conceder escrita pública.
grant select(emite_nota_fiscal) on public.catalogo_profissionais to anon,authenticated;
create or replace function private.versao_perfil_especialidades(p public.profissionais) returns jsonb
language sql immutable security invoker set search_path='' as $$
 select jsonb_build_object('nome',p.nome,'cidade',p.cidade,'servico',p.servico,'descricao',p.descricao,
 'tipo_prestador',p.tipo_prestador,'tipo_atividade',p.tipo_atividade)
 || case when cardinality(p.especialidades)=0 then '{}'::jsonb else jsonb_build_object('especialidades',p.especialidades) end
 || case when p.emite_nota_fiscal then jsonb_build_object('emite_nota_fiscal',true) else '{}'::jsonb end;
$$;
CREATE OR REPLACE FUNCTION private.reavaliar_publicacao_profissional()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.publicado and row(new.nome,new.cidade,new.servico,new.descricao,new.tipo_prestador,new.tipo_atividade,new.especialidades,new.emite_nota_fiscal)
      is distinct from row(old.nome,old.cidade,old.servico,old.descricao,old.tipo_prestador,old.tipo_atividade,old.especialidades,old.emite_nota_fiscal) then
    new.publicado := false;
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION private.sincronizar_catalogo()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
 INSERT INTO public.catalogo_profissionais(id,nome,cidade,servico,descricao,ativo,especialidades,emite_nota_fiscal)
 VALUES(NEW.id,NEW.nome,NEW.cidade,NEW.servico,NEW.descricao,(NEW.publicado AND NOT NEW.pausado),NEW.especialidades,NEW.emite_nota_fiscal)
 ON CONFLICT(id) DO UPDATE SET nome=EXCLUDED.nome,cidade=EXCLUDED.cidade,servico=EXCLUDED.servico,descricao=EXCLUDED.descricao,ativo=EXCLUDED.ativo,especialidades=EXCLUDED.especialidades,emite_nota_fiscal=EXCLUDED.emite_nota_fiscal;
 RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.buscar_profissionais_com_nota(termo_servico text DEFAULT ''::text, termo_cidade text DEFAULT ''::text, pagina integer DEFAULT 0)
 RETURNS TABLE(id uuid, nome text, cidade text, servico text, descricao text)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select c.id,c.nome,c.cidade,c.servico,c.descricao
  from public.catalogo_profissionais c
  where c.ativo and c.emite_nota_fiscal is true
    and coalesce(pagina,0) <= 10000
    and (pg_catalog.strpos(pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.translate(pg_catalog.lower(pg_catalog.normalize(c.servico, 'NFC')), 'áàâãäéèêëíìîïóòôõöúùûüç ', 'aaaaaeeeeiiiiooooouuuuc '), '[[:space:]]+', ' ', 'g')), pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.translate(pg_catalog.lower(pg_catalog.normalize(pg_catalog.left(pg_catalog.btrim(termo_servico),120), 'NFC')), 'áàâãäéèêëíìîïóòôõöúùûüç ', 'aaaaaeeeeiiiiooooouuuuc '), '[[:space:]]+', ' ', 'g'))) > 0 or exists(select 1 from unnest(c.especialidades) e(servico) where pg_catalog.strpos(pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.translate(pg_catalog.lower(pg_catalog.normalize(e.servico, 'NFC')), 'áàâãäéèêëíìîïóòôõöúùûüç ', 'aaaaaeeeeiiiiooooouuuuc '), '[[:space:]]+', ' ', 'g')), pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.translate(pg_catalog.lower(pg_catalog.normalize(pg_catalog.left(pg_catalog.btrim(termo_servico),120), 'NFC')), 'áàâãäéèêëíìîïóòôõöúùûüç ', 'aaaaaeeeeiiiiooooouuuuc '), '[[:space:]]+', ' ', 'g'))) > 0))
    and pg_catalog.strpos(pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.translate(pg_catalog.lower(pg_catalog.normalize(c.cidade, 'NFC')), 'áàâãäéèêëíìîïóòôõöúùûüç ', 'aaaaaeeeeiiiiooooouuuuc '), '[[:space:]]+', ' ', 'g')), pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.translate(pg_catalog.lower(pg_catalog.normalize(pg_catalog.left(pg_catalog.btrim(termo_cidade),120), 'NFC')), 'áàâãäéèêëíìîïóòôõöúùûüç ', 'aaaaaeeeeiiiiooooouuuuc '), '[[:space:]]+', ' ', 'g'))) > 0
  order by pg_catalog.lower(c.nome),c.id
  limit 20 offset least(greatest(pagina,0),10000)::bigint * 20
$function$;

revoke all on function public.buscar_profissionais_com_nota(text,text,integer) from public,anon,authenticated,service_role;
grant execute on function public.buscar_profissionais_com_nota(text,text,integer) to anon,authenticated;
notify pgrst, 'reload schema';
