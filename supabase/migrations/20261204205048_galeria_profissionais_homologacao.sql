-- Somente homologação; galeria vazia não muda aprovações existentes.
alter table public.profissionais add column galeria jsonb not null default '[]'::jsonb
 check(jsonb_typeof(galeria)='array' and jsonb_array_length(galeria)<=6);
alter table public.catalogo_profissionais add column galeria jsonb not null default '[]'::jsonb
 check(jsonb_typeof(galeria)='array' and jsonb_array_length(galeria)<=6);
grant select(galeria),update(galeria) on public.profissionais to authenticated;
grant select(galeria) on public.catalogo_profissionais to anon,authenticated;

create function private.validar_galeria_profissional() returns trigger
language plpgsql security definer set search_path='' as $$
declare item jsonb; caminho text; legenda text; objeto uuid; resultado jsonb:='[]'; vistos text[]:='{}';
begin
 if new.galeria is null or jsonb_typeof(new.galeria)<>'array' or jsonb_array_length(new.galeria)>6 then
 raise exception 'Informe até seis trabalhos' using errcode='22023';end if;
 if jsonb_array_length(new.galeria)>0 and (auth.uid() is distinct from new.usuario_id or coalesce(auth.jwt()->>'is_anonymous','false')<>'false') then
 raise exception 'Titular autenticado obrigatório' using errcode='42501';end if;
 for item in select value from jsonb_array_elements(new.galeria) loop
  if jsonb_typeof(item)<>'object' then raise exception 'Trabalho inválido' using errcode='22023';end if;
  if exists(select 1 from jsonb_object_keys(item) k where k not in ('foto_path','foto_objeto_id','legenda'))
  or jsonb_typeof(item->'foto_path') is distinct from 'string' or jsonb_typeof(item->'legenda') is distinct from 'string' then
  raise exception 'Trabalho inválido' using errcode='22023';end if;
  caminho:=item->>'foto_path';legenda:=normalize(btrim(item->>'legenda'),NFC);
  if char_length(caminho)<>77 or split_part(caminho,'/',1)<>new.id::text
  or caminho !~ '^[0-9a-f-]{36}/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jpg$'
  or caminho=any(vistos) or char_length(legenda) not between 2 and 120 or (item->>'legenda') ~ '[[:cntrl:]]' then
  raise exception 'Descrição ou imagem de trabalho inválida' using errcode='22023';end if;
  select o.id into objeto from storage.objects o where o.bucket_id='fotos-profissionais' and o.name=caminho
  and o.owner_id=new.usuario_id::text and o.metadata->>'mimetype'='image/jpeg'
  and (o.metadata->>'size')::bigint between 1 and 262144 for key share;
  if not found then raise exception 'Imagem enviada obrigatória' using errcode='22023';end if;
  resultado:=resultado||jsonb_build_array(jsonb_build_object('foto_path',caminho,'foto_objeto_id',objeto,'legenda',legenda));
  vistos:=array_append(vistos,caminho);
 end loop;
 new.galeria:=resultado;
 if tg_op='UPDATE' and old.publicado and new.galeria is distinct from old.galeria then new.publicado:=false;end if;
 return new;
end;$$;
revoke all on function private.validar_galeria_profissional() from public,anon,authenticated,service_role;
create trigger galeria_validar before insert or update of galeria on public.profissionais
for each row execute function private.validar_galeria_profissional();

create or replace function private.pode_ler_foto_profissional(caminho text,objeto uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select char_length(caminho)=77 and (
 exists(select 1 from public.catalogo_profissionais c where c.ativo and
 ((c.foto_path=caminho and c.foto_objeto_id=objeto) or exists(select 1 from jsonb_array_elements(c.galeria) g where g->>'foto_path'=caminho and g->>'foto_objeto_id'=objeto::text)))
 or (auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false')='false'
 and exists(select 1 from private.revisores_perfil r where r.usuario_id=auth.uid() and r.ativo)
 and exists(select 1 from public.profissionais p where (p.foto_path=caminho and p.foto_objeto_id=objeto)
 or exists(select 1 from jsonb_array_elements(p.galeria) g where g->>'foto_path'=caminho and g->>'foto_objeto_id'=objeto::text))));
$$;
-- Mantém o bucket privado, operações pontuais e ausência de sobrescrita.
alter policy fotos_proprias_remover_orfas on storage.objects using(
 bucket_id='fotos-profissionais' and auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false')='false' and owner_id=auth.uid()::text
 and not exists(select 1 from public.profissionais p where p.foto_path=name or exists(select 1 from jsonb_array_elements(p.galeria) g where g->>'foto_path'=name))
 and not exists(select 1 from public.catalogo_profissionais c where c.foto_path=name or exists(select 1 from jsonb_array_elements(c.galeria) g where g->>'foto_path'=name)));

create or replace function private.versao_perfil_especialidades(p public.profissionais) returns jsonb
language sql immutable security invoker set search_path='' as $$
 select jsonb_build_object('nome',p.nome,'cidade',p.cidade,'servico',p.servico,'descricao',p.descricao,
 'tipo_prestador',p.tipo_prestador,'tipo_atividade',p.tipo_atividade)
 || case when cardinality(p.especialidades)=0 then '{}'::jsonb else jsonb_build_object('especialidades',p.especialidades) end
 || case when p.emite_nota_fiscal then jsonb_build_object('emite_nota_fiscal',true) else '{}'::jsonb end
 || case when p.foto_path is null then '{}'::jsonb else jsonb_build_object('foto_path',p.foto_path,'foto_objeto_id',p.foto_objeto_id) end
 || case when jsonb_array_length(p.galeria)=0 then '{}'::jsonb else jsonb_build_object('galeria',p.galeria) end;
$$;
create or replace function private.reavaliar_publicacao_profissional() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if old.publicado and row(new.nome,new.cidade,new.servico,new.descricao,new.tipo_prestador,new.tipo_atividade,new.especialidades,new.emite_nota_fiscal,new.foto_path,new.foto_objeto_id,new.galeria)
 is distinct from row(old.nome,old.cidade,old.servico,old.descricao,old.tipo_prestador,old.tipo_atividade,old.especialidades,old.emite_nota_fiscal,old.foto_path,old.foto_objeto_id,old.galeria)
 then new.publicado:=false;end if;return new;
end;$$;
create or replace function private.sincronizar_catalogo() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.catalogo_profissionais(id,nome,cidade,servico,descricao,ativo,especialidades,emite_nota_fiscal,foto_path,foto_objeto_id,galeria)
 values(new.id,new.nome,new.cidade,new.servico,new.descricao,new.publicado and not new.pausado,new.especialidades,new.emite_nota_fiscal,new.foto_path,new.foto_objeto_id,new.galeria)
 on conflict(id) do update set nome=excluded.nome,cidade=excluded.cidade,servico=excluded.servico,descricao=excluded.descricao,ativo=excluded.ativo,
 especialidades=excluded.especialidades,emite_nota_fiscal=excluded.emite_nota_fiscal,foto_path=excluded.foto_path,foto_objeto_id=excluded.foto_objeto_id,galeria=excluded.galeria;
 return new;
end;$$;

create function public.atualizar_galeria_profissional(esperada jsonb,nova jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); salva jsonb;
begin
 if uid is null or coalesce(auth.jwt()->>'is_anonymous','false')<>'false' then raise exception 'Conta autenticada obrigatória' using errcode='42501';end if;
 if esperada is null or nova is null or jsonb_typeof(esperada)<>'array' or jsonb_typeof(nova)<>'array'
 or jsonb_array_length(esperada)>6 or jsonb_array_length(nova)>6 then raise exception 'Galeria inválida' using errcode='22023';end if;
 update public.profissionais set galeria=nova where usuario_id=uid and galeria=esperada returning galeria into salva;
 if not found then raise exception 'Galeria mudou; atualize antes de salvar' using errcode='PT409';end if;
 return jsonb_build_object('usuario_id',uid,'galeria',salva);
end;$$;
revoke all on function public.atualizar_galeria_profissional(jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.atualizar_galeria_profissional(jsonb,jsonb) to authenticated;
notify pgrst,'reload schema';
