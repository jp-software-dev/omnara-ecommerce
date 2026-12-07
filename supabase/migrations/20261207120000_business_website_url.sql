-- A seller can put a link to their own website on the store profile.
-- Only web addresses (http / https), at most 300 characters. The form and the server action
-- normalize it; this check is the last line of defense for anything that writes to the table.
-- Sellers already update their own row (policy businesses_owner_or_admin_update), so no policy change.

alter table public.businesses
  add column if not exists website_url text;

alter table public.businesses
  drop constraint if exists businesses_website_url_check,
  add constraint businesses_website_url_check
    check (website_url is null or (website_url ~* '^https?://[^[:space:]]+$' and char_length(website_url) <= 300));
