-- Un vendedor no puede destacar sus productos. Siempre se revierte; falla con "FAIL:".
begin;

do $$
declare
  v_vendor uuid;
  v_product uuid;
begin
  select p.vendor_id, p.id into v_vendor, v_product
    from public.products p join public.profiles r on r.id = p.vendor_id
   where r.role = 'vendor' limit 1;
  if v_product is null then
    raise notice 'SKIP: no seller product to check with';
    return;
  end if;
  update public.products set is_featured = false where id = v_product;

  perform set_config('request.jwt.claims', json_build_object('sub', v_vendor, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  update public.products set is_featured = true where id = v_product;
  reset role;

  if (select is_featured from public.products where id = v_product) then
    raise exception 'FAIL: a seller featured a product';
  end if;
end $$;

rollback;
