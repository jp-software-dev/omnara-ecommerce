-- Solo un administrador decide qué productos salen destacados en la portada.

create or replace function private.protect_product_featured()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin() then
    if tg_op = 'INSERT' then
      new.is_featured := false;
    else
      new.is_featured := old.is_featured;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_protect_featured on public.products;
create trigger products_protect_featured
  before insert or update on public.products
  for each row execute function private.protect_product_featured();
