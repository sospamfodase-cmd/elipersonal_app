-- Remove a FK que obrigava perfis.id existir em auth.users (impedia fallback/manual)
alter table if exists public.perfis drop constraint if exists perfis_id_fkey;

-- Garante default de UUID no id (para evitar valores nulos)
create extension if not exists "uuid-ossp";
alter table if exists public.perfis alter column id set default uuid_generate_v4();
