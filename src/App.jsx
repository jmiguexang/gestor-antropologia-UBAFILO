-- 1. Habilitar extensión de encriptación en Supabase
create extension if not exists pgcrypto;

-- 2. Tabla privada para credenciales de administrador (sin acceso desde anon)
create table if not exists public.admin_usuarios (
  usuario text primary key,
  password_hash text not null,
  creado_en timestamptz not null default now()
);

alter table public.admin_usuarios enable row level security;
-- No se crean políticas para anon: nadie puede leer ni modificar esta tabla desde el cliente

-- 3. Insertar o actualizar el usuario adminpuan con clave hasheada (bcrypt)
insert into public.admin_usuarios (usuario, password_hash)
values ('adminpuan', crypt('1a2b3c4d@', gen_salt('bf')))
on conflict (usuario) do update
set password_hash = excluded.password_hash;

-- 4. Función RPC para validar el login del administrador en el servidor
create or replace function public.verificar_admin(p_usuario text, p_password text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
begin
  select password_hash into v_hash
  from public.admin_usuarios
  where usuario = btrim(p_usuario);

  if v_hash is null then
    return false;
  end if;

  return (v_hash = crypt(p_password, v_hash));
end;
$$;

grant execute on function public.verificar_admin(text, text) to anon, authenticated;

-- 5. Asegurar RLS en public.materias: lectura pública, escritura bloqueada al acceso directo anon
alter table public.materias enable row level security;

drop policy if exists "Permitir lectura publica de materias" on public.materias;
drop policy if exists "Permitir insertar materias" on public.materias;
drop policy if exists "Permitir actualizar materias" on public.materias;
drop policy if exists "Permitir eliminar materias" on public.materias;

create policy "Permitir lectura publica de materias"
  on public.materias
  for select
  to anon, authenticated
  using (true);

-- 6. Funciones RPC protegidas para que SOLO quien valide usuario+clave admin pueda crear/editar/borrar materias
create or replace function public.admin_guardar_materia(
  p_usuario text,
  p_password text,
  p_id text,
  p_codigo text,
  p_plan text,
  p_orientacion text,
  p_bloque text,
  p_nombre text,
  p_etapa text,
  p_duracion text,
  p_horas numeric,
  p_regimen_default text,
  p_es_obligatoria boolean,
  p_activa boolean,
  p_orden integer,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.verificar_admin(p_usuario, p_password) then
    raise exception 'No autorizado: credenciales de administrador inválidas';
  end if;

  insert into public.materias (
    id, codigo, plan, orientacion, bloque, nombre, etapa,
    duracion, horas, regimen_default, es_obligatoria, activa, orden, metadata
  )
  values (
    btrim(p_id),
    nullif(btrim(coalesce(p_codigo, '')), ''),
    btrim(p_plan),
    coalesce(nullif(btrim(p_orientacion), ''), 'comun'),
    btrim(p_bloque),
    btrim(p_nombre),
    nullif(btrim(coalesce(p_etapa, '')), ''),
    coalesce(nullif(btrim(p_duracion), ''), 'cuatrimestral'),
    p_horas,
    coalesce(nullif(btrim(p_regimen_default), ''), 'promocion'),
    coalesce(p_es_obligatoria, true),
    coalesce(p_activa, true),
    coalesce(p_orden, 0),
    coalesce(p_metadata, '{}'::jsonb)
  )
  on conflict (id) do update set
    codigo = excluded.codigo,
    plan = excluded.plan,
    orientacion = excluded.orientacion,
    bloque = excluded.bloque,
    nombre = excluded.nombre,
    etapa = excluded.etapa,
    duracion = excluded.duracion,
    horas = excluded.horas,
    regimen_default = excluded.regimen_default,
    es_obligatoria = excluded.es_obligatoria,
    activa = excluded.activa,
    orden = excluded.orden,
    metadata = excluded.metadata;
end;
$$;

grant execute on function public.admin_guardar_materia(
  text, text, text, text, text, text, text, text, text, text, numeric, text, boolean, boolean, integer, jsonb
) to anon, authenticated;

create or replace function public.admin_eliminar_materia(
  p_usuario text,
  p_password text,
  p_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.verificar_admin(p_usuario, p_password) then
    raise exception 'No autorizado: credenciales de administrador inválidas';
  end if;

  delete from public.materias where id = btrim(p_id);
end;
$$;

grant execute on function public.admin_eliminar_materia(text, text, text) to anon, authenticated;
