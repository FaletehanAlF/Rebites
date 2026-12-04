alter table public.store_chat_threads
  add column if not exists hidden_at timestamptz;

alter table public.store_chat_messages
  add column if not exists read_by_other_at timestamptz;

create index if not exists idx_store_chat_threads_visible
  on public.store_chat_threads (hidden_at, last_message_at desc);

alter table public.store_chat_messages replica identity full;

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
         hidden_at = null,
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

revoke all on function public.store_chat_apply_message() from public, anon, authenticated;
