-- Somente homologação: fotos privadas e imutáveis até aprovação do perfil.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('fotos-profissionais','fotos-profissionais',false,262144,array['image/jpeg']);
alter table public.profissionais add column foto_path text, add column foto_objeto_id uuid;
alter table public.catalogo_profissionais add column foto_path text, add column foto_objeto_id uuid;
grant select(id,foto_path,foto_objeto_id),update(foto_path) on public.profissionais to authenticated;
grant select(foto_path) on public.catalogo_profissionais to anon,authenticated;

create function private.pode_ler_foto_profissional(caminho text,objeto uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select char_length(caminho)=77 and (
 exists(select 1 from public.catalogo_profissionais c where c.ativo and c.foto_path=caminho and c.foto_objeto_id=objeto)
 or (auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false')='false'
 and exists(select 1 from private.revisores_perfil r where r.usuario_id=auth.uid() and r.ativo)
 and exists(select 1 from public.profissionais p where p.foto_path=caminho and p.foto_objeto_id=objeto)));
$$;
revoke all on function private.pode_ler_foto_profissional(text,uuid) from public,anon,authenticated,service_role;
grant execute on function private.pode_ler_foto_profissional(text,uuid) to anon,authenticated;

create policy fotos_proprias_enviar on storage.objects for insert to authenticated
with check(bucket_id='fotos-profissionais'
 and auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false')='false'
 and owner_id=auth.uid()::text
 and name ~ '^[0-9a-f-]{36}/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jpg$'
 and exists(select 1 from public.profissionais p where p.usuario_id=auth.uid() and p.id::text=split_part(name,'/',1)));
create policy fotos_proprias_ler on storage.objects for select to authenticated
using(bucket_id='fotos-profissionais' and auth.uid() is not null
 and coalesce(auth.jwt()->>'is_anonymous','false')='false' and owner_id=auth.uid()::text);
create policy fotos_aprovadas_ler on storage.objects for select to anon,authenticated
using(bucket_id='fotos-profissionais'
 and storage.allow_any_operation(array['object.get_authenticated','object.get_authenticated_info'])
 and private.pode_ler_foto_profissional(name,id));
-- Sem UPDATE: o conteúdo de uma versão aprovada nunca é sobrescrito.
create policy fotos_proprias_remover_orfas on storage.objects for delete to authenticated
using(bucket_id='fotos-profissionais' and auth.uid() is not null
 and coalesce(auth.jwt()->>'is_anonymous','false')='false' and owner_id=auth.uid()::text
 and not exists(select 1 from public.profissionais p where p.foto_path=name)
 and not exists(select 1 from public.catalogo_profissionais c where c.foto_path=name));

create function private.validar_foto_profissional() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.foto_path is null then new.foto_objeto_id:=null;return new;end if;
 if tg_op='UPDATE' and new.foto_path is not distinct from old.foto_path then return new;end if;
 if auth.uid() is distinct from new.usuario_id or coalesce(auth.jwt()->>'is_anonymous','false')<>'false' then
 raise exception 'Titular autenticado obrigatório' using errcode='42501';end if;
 if char_length(new.foto_path)<>77 or split_part(new.foto_path,'/',1)<>new.id::text
 or new.foto_path !~ '^[0-9a-f-]{36}/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jpg$' then
 raise exception 'Caminho de foto inválido' using errcode='22023';end if;
 select o.id into new.foto_objeto_id from storage.objects o where o.bucket_id='fotos-profissionais' and o.name=new.foto_path
 and o.owner_id=new.usuario_id::text and o.metadata->>'mimetype'='image/jpeg'
 and (o.metadata->>'size')::bigint between 1 and 262144 for key share;
 if not found then raise exception 'Foto enviada obrigatória' using errcode='22023';end if;
 return new;
end;$$;
revoke all on function private.validar_foto_profissional() from public,anon,authenticated,service_role;
create trigger validar_foto_profissional before insert or update of foto_path on public.profissionais
for each row execute function private.validar_foto_profissional();

create or replace function private.versao_perfil_especialidades(p public.profissionais) returns jsonb
language sql immutable security invoker set search_path='' as $$
 select jsonb_build_object('nome',p.nome,'cidade',p.cidade,'servico',p.servico,'descricao',p.descricao,
 'tipo_prestador',p.tipo_prestador,'tipo_atividade',p.tipo_atividade)
 || case when cardinality(p.especialidades)=0 then '{}'::jsonb else jsonb_build_object('especialidades',p.especialidades) end
 || case when p.emite_nota_fiscal then jsonb_build_object('emite_nota_fiscal',true) else '{}'::jsonb end
 || case when p.foto_path is null then '{}'::jsonb else jsonb_build_object('foto_path',p.foto_path,'foto_objeto_id',p.foto_objeto_id) end;
$$;
create or replace function private.reavaliar_publicacao_profissional() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if old.publicado and row(new.nome,new.cidade,new.servico,new.descricao,new.tipo_prestador,new.tipo_atividade,new.especialidades,new.emite_nota_fiscal,new.foto_path,new.foto_objeto_id)
 is distinct from row(old.nome,old.cidade,old.servico,old.descricao,old.tipo_prestador,old.tipo_atividade,old.especialidades,old.emite_nota_fiscal,old.foto_path,old.foto_objeto_id)
 then new.publicado:=false;end if;return new;
end;$$;
create or replace function private.sincronizar_catalogo() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.catalogo_profissionais(id,nome,cidade,servico,descricao,ativo,especialidades,emite_nota_fiscal,foto_path,foto_objeto_id)
 values(new.id,new.nome,new.cidade,new.servico,new.descricao,new.publicado and not new.pausado,new.especialidades,new.emite_nota_fiscal,new.foto_path,new.foto_objeto_id)
 on conflict(id) do update set nome=excluded.nome,cidade=excluded.cidade,servico=excluded.servico,descricao=excluded.descricao,ativo=excluded.ativo,
 especialidades=excluded.especialidades,emite_nota_fiscal=excluded.emite_nota_fiscal,foto_path=excluded.foto_path,foto_objeto_id=excluded.foto_objeto_id;
 return new;
end;$$;
notify pgrst,'reload schema';
