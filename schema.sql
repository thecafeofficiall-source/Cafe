-- Café 851 database schema. Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin'))
);
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  price bigint not null default 0 check (price >= 0),
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  available boolean not null default true,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.cafe_settings (
  id integer primary key default 1 check (id = 1),
  cafe_name text not null default 'کافه ۸۵۱',
  intro text default 'به کافه ۸۵۱ خوش آمدید.',
  instagram_url text,
  logo_url text,
  banner_url text
);
insert into public.cafe_settings(id) values(1) on conflict(id) do nothing;
insert into public.categories(name,sort_order) select x.name,x.n from (values
 ('قهوه گرم',1),('قهوه سرد',2),('نوشیدنی گرم',3),('نوشیدنی سرد',4),('دسر',5),('کیک',6),('سایر محصولات',7)
) as x(name,n) where not exists(select 1 from public.categories);

alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cafe_settings enable row level security;

-- Public visitors can read only visible categories/products and public café settings.
create policy "public read visible categories" on public.categories for select using (visible = true or exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "admin manage categories" on public.categories for all using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin')) with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "public read visible products" on public.products for select using (visible = true or exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "admin manage products" on public.products for all using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin')) with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "public read café settings" on public.cafe_settings for select using (true);
create policy "admin manage café settings" on public.cafe_settings for all using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin')) with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "user can read own role" on public.user_roles for select using (user_id=auth.uid());
-- Do not allow public role assignment. Create the first admin row manually in SQL Editor.

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('menu-images','menu-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create policy "public read menu images" on storage.objects for select using (bucket_id='menu-images');
create policy "admins upload menu images" on storage.objects for insert to authenticated with check (bucket_id='menu-images' and exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "admins update menu images" on storage.objects for update to authenticated using (bucket_id='menu-images' and exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin')) with check (bucket_id='menu-images' and exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "admins delete menu images" on storage.objects for delete to authenticated using (bucket_id='menu-images' and exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));