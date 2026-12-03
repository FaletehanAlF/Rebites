create table if not exists public.product_photos (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  position smallint not null default 0 check (position between 0 and 3),
  created_at timestamptz not null default now()
);

create index if not exists product_photos_product_id_idx
  on public.product_photos (product_id, position);

alter table public.product_photos enable row level security;

drop policy if exists "product_photos public read" on public.product_photos;
create policy "product_photos public read"
  on public.product_photos for select
  using (true);

drop policy if exists "product_photos owner insert" on public.product_photos;
create policy "product_photos owner insert"
  on public.product_photos for insert
  with check (
    exists (
      select 1 from public.products p
      join public.umkm_profiles u on u.id = p.umkm_id
      where p.id = product_id and u.user_id = auth.uid()
    )
  );

drop policy if exists "product_photos owner delete" on public.product_photos;
create policy "product_photos owner delete"
  on public.product_photos for delete
  using (
    exists (
      select 1 from public.products p
      join public.umkm_profiles u on u.id = p.umkm_id
      where p.id = product_id and u.user_id = auth.uid()
    )
  );

drop policy if exists "product_photos admin all" on public.product_photos;
create policy "product_photos admin all"
  on public.product_photos for all
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.product_photos from anon, authenticated;
grant select on public.product_photos to anon;
grant select, insert, delete on public.product_photos to authenticated;
