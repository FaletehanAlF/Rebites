create table if not exists public.store_chat_threads (
  id uuid primary key default gen_random_uuid(),
  umkm_id uuid not null references public.umkm_profiles(id) on delete cascade,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  last_message_preview text,
  last_sender_kind text check (last_sender_kind in ('buyer', 'seller')),
  buyer_unread_count integer not null default 0 check (buyer_unread_count >= 0),
  seller_unread_count integer not null default 0 check (seller_unread_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (umkm_id, buyer_id)
);

create index if not exists idx_store_chat_threads_buyer
  on public.store_chat_threads (buyer_id, last_message_at desc);
create index if not exists idx_store_chat_threads_umkm
  on public.store_chat_threads (umkm_id, last_message_at desc);

alter table public.store_chat_threads enable row level security;

drop policy if exists "store_chat_threads_select_participant" on public.store_chat_threads;
create policy "store_chat_threads_select_participant"
on public.store_chat_threads for select to authenticated
using (
  buyer_id = auth.uid()
  or exists (
    select 1 from public.umkm_profiles u
    where u.id = umkm_id and u.user_id = auth.uid()
  )
);

create table if not exists public.store_chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.store_chat_threads(id) on delete cascade,
  sender_kind text not null check (sender_kind in ('buyer', 'seller')),
  sender_user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists idx_store_chat_messages_thread
  on public.store_chat_messages (thread_id, created_at);

alter table public.store_chat_messages enable row level security;

drop policy if exists "store_chat_messages_select_participant" on public.store_chat_messages;
create policy "store_chat_messages_select_participant"
on public.store_chat_messages for select to authenticated
using (
  exists (
    select 1 from public.store_chat_threads t
    where t.id = thread_id
      and (
        t.buyer_id = auth.uid()
        or exists (
          select 1 from public.umkm_profiles u
          where u.id = t.umkm_id and u.user_id = auth.uid()
        )
      )
  )
);

revoke all on public.store_chat_threads, public.store_chat_messages
  from public, anon, authenticated;
grant select on public.store_chat_threads, public.store_chat_messages to authenticated;
grant all on public.store_chat_threads, public.store_chat_messages to service_role;

create or replace function public.store_chat_apply_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.store_chat_threads
     set last_message_at = new.created_at,
         last_message_preview = left(new.body, 140),
         last_sender_kind = new.sender_kind,
         buyer_unread_count = case
           when new.sender_kind = 'seller' then buyer_unread_count + 1
           else buyer_unread_count
         end,
         seller_unread_count = case
           when new.sender_kind = 'buyer' then seller_unread_count + 1
           else seller_unread_count
         end,
         updated_at = now()
   where id = new.thread_id;
  return new;
end;
$$;

drop trigger if exists trg_store_chat_message on public.store_chat_messages;
create trigger trg_store_chat_message
  after insert on public.store_chat_messages
  for each row execute function public.store_chat_apply_message();

create or replace function public.store_chat_mark_read(p_thread uuid, p_side text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_side = 'buyer' then
    update public.store_chat_threads
       set buyer_unread_count = 0
     where id = p_thread and buyer_id = auth.uid();
  elsif p_side = 'seller' then
    update public.store_chat_threads
       set seller_unread_count = 0
     where id = p_thread
       and exists (
         select 1 from public.umkm_profiles u
         where u.id = umkm_id and u.user_id = auth.uid()
       );
  end if;
end;
$$;

revoke execute on function public.store_chat_mark_read(uuid, text) from public, anon;
grant execute on function public.store_chat_mark_read(uuid, text) to authenticated, service_role;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'store_chat_messages'
  ) then
    alter publication supabase_realtime add table public.store_chat_messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'store_chat_threads'
  ) then
    alter publication supabase_realtime add table public.store_chat_threads;
  end if;
end $$;
