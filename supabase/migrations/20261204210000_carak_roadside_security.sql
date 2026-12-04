-- CARAK roadside request security hardening.
-- Admins can review and update requests; customers retain their existing owner-scoped insert/read policies.
drop policy if exists "roadside_admin_select" on public.roadside_requests;
drop policy if exists "roadside_admin_update" on public.roadside_requests;

create policy "roadside_admin_select" on public.roadside_requests
for select to authenticated
using (exists (
  select 1 from public.admin_roles ar
  where ar.user_id = (select auth.uid()) and ar.is_active = true
));

create policy "roadside_admin_update" on public.roadside_requests
for update to authenticated
using (exists (
  select 1 from public.admin_roles ar
  where ar.user_id = (select auth.uid()) and ar.is_active = true
))
with check (exists (
  select 1 from public.admin_roles ar
  where ar.user_id = (select auth.uid()) and ar.is_active = true
));

create or replace function public.guard_roadside_request_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_is_admin boolean := exists (
    select 1 from public.admin_roles ar
    where ar.user_id = v_uid and ar.is_active = true
  );
  v_is_assigned_provider boolean := false;
begin
  if tg_op = 'INSERT' then
    if v_uid is null or new.customer_id <> v_uid then
      raise exception 'Unauthorized roadside request owner';
    end if;
    new.status := 'pending';
    new.assigned_provider_id := null;
    new.quoted_price := null;
    new.created_at := now();
    new.updated_at := now();
    return new;
  end if;

  if v_is_admin then
    new.updated_at := now();
    return new;
  end if;

  select exists (
    select 1 from public.provider_profiles pp
    where pp.id = old.assigned_provider_id and pp.user_id = v_uid
  ) into v_is_assigned_provider;

  if not v_is_assigned_provider then
    raise exception 'Not authorized to update this roadside request';
  end if;

  if new.customer_id is distinct from old.customer_id
     or new.vehicle_id is distinct from old.vehicle_id
     or new.assigned_provider_id is distinct from old.assigned_provider_id
     or new.service_type is distinct from old.service_type
     or new.description is distinct from old.description
     or new.location_text is distinct from old.location_text
     or new.latitude is distinct from old.latitude
     or new.longitude is distinct from old.longitude
     or new.quoted_price is distinct from old.quoted_price then
    raise exception 'Provider cannot change customer request details or price';
  end if;

  if new.status not in ('accepted','on_the_way','in_progress','completed','cancelled') then
    raise exception 'Invalid provider status';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_guard_roadside_request_write on public.roadside_requests;
create trigger trg_guard_roadside_request_write
before insert or update on public.roadside_requests
for each row execute function public.guard_roadside_request_write();
