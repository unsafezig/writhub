create type public.app_role as enum ('writer','publisher','admin');
create type public.verification_status as enum ('pending','verified','rejected','suspended','revoked');
create type public.book_visibility as enum ('private','discoverable');
create type public.manuscript_status as enum ('idea','in_progress','first_draft','editing','completed','seeking_publisher','under_consideration','contracted','withdrawn');
create type public.material_kind as enum ('sample','full');
create type public.access_status as enum ('requested','approved','rejected','revoked');

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  bio text not null default '',
  country text not null default '',
  languages text[] not null default '{}',
  genres text[] not null default '{}',
  experience text not null default '',
  published_works text not null default '',
  website text not null default '',
  public_fields text[] not null default '{display_name,bio,genres,languages}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Read own profile or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Read own roles or admin" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'writer') on conflict do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- organizations
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  country text not null default '',
  description text not null default '',
  website text not null default '',
  genres text[] not null default '{}',
  languages text[] not null default '{}',
  manuscript_types text not null default '',
  submission_preferences text not null default '',
  status public.verification_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index organizations_status_idx on public.organizations (status);
grant select on public.organizations to authenticated;
grant all on public.organizations to service_role;
alter table public.organizations enable row level security;
create policy "Read verified, own, or admin" on public.organizations for select to authenticated
  using (status = 'verified' or owner_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.is_verified_publisher(_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.organizations where owner_id = _uid and status = 'verified')
$$;
revoke execute on function public.is_verified_publisher(uuid) from public, anon;
grant execute on function public.is_verified_publisher(uuid) to authenticated, service_role;

create table public.publisher_verifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  legal_name text not null,
  registration_number text not null,
  country text not null,
  website text not null,
  business_email text not null,
  address text not null,
  contact_person text not null,
  activities text not null,
  status public.verification_status not null default 'pending',
  decision_note text not null default '',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index publisher_verifications_org_idx on public.publisher_verifications (organization_id, created_at desc);
create index publisher_verifications_applicant_idx on public.publisher_verifications (applicant_id);
create index publisher_verifications_status_idx on public.publisher_verifications (status, created_at);
grant select on public.publisher_verifications to authenticated;
grant all on public.publisher_verifications to service_role;
alter table public.publisher_verifications enable row level security;
create policy "Applicant or admin reads application" on public.publisher_verifications for select to authenticated
  using (applicant_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- books
create table public.books (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null,
  subtitle text not null default '',
  genre text not null default '',
  secondary_genres text[] not null default '{}',
  language text not null default '',
  short_description text not null default '',
  synopsis text not null default '',
  target_audience text not null default '',
  word_count integer not null default 0,
  status public.manuscript_status not null default 'in_progress',
  completion_percent integer,
  visibility public.book_visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_author_idx on public.books (author_id, updated_at desc);
create index books_discover_idx on public.books (visibility, updated_at desc, id);
grant select, insert, update, delete on public.books to authenticated;
grant all on public.books to service_role;
alter table public.books enable row level security;
create policy "Author or verified publisher reads" on public.books for select to authenticated
  using (author_id = (select auth.uid())
    or (visibility = 'discoverable' and status <> 'withdrawn' and (select public.is_verified_publisher((select auth.uid())))));
create policy "Author creates book" on public.books for insert to authenticated with check (author_id = (select auth.uid()));
create policy "Author updates book" on public.books for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy "Author deletes book" on public.books for delete to authenticated using (author_id = (select auth.uid()));

create table public.book_notes (
  book_id uuid primary key references public.books(id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  notes text not null default ''
);
create index book_notes_author_idx on public.book_notes (author_id);
grant select, insert, update, delete on public.book_notes to authenticated;
grant all on public.book_notes to service_role;
alter table public.book_notes enable row level security;
create policy "Author reads notes" on public.book_notes for select to authenticated using (author_id = (select auth.uid()));
create policy "Author adds notes" on public.book_notes for insert to authenticated
  with check (author_id = (select auth.uid()) and book_id in (select id from public.books where author_id = (select auth.uid())));
create policy "Author edits notes" on public.book_notes for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy "Author deletes notes" on public.book_notes for delete to authenticated using (author_id = (select auth.uid()));

-- manuscript versions: readable directly by the author only; publishers go through read_manuscript()
create table public.manuscript_versions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  label text not null,
  kind public.material_kind not null default 'sample',
  content text not null,
  word_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index manuscript_versions_book_idx on public.manuscript_versions (book_id, created_at desc);
create index manuscript_versions_author_idx on public.manuscript_versions (author_id);
grant select, insert, delete on public.manuscript_versions to authenticated;
grant all on public.manuscript_versions to service_role;
alter table public.manuscript_versions enable row level security;
create policy "Author reads versions" on public.manuscript_versions for select to authenticated using (author_id = (select auth.uid()));
create policy "Author adds versions" on public.manuscript_versions for insert to authenticated
  with check (author_id = (select auth.uid()) and book_id in (select id from public.books where author_id = (select auth.uid())));
create policy "Author deletes versions" on public.manuscript_versions for delete to authenticated using (author_id = (select auth.uid()));

-- access requests
create table public.manuscript_access_requests (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  requester_id uuid not null references public.profiles(id) on delete cascade,
  material public.material_kind not null,
  interest text not null,
  purpose text not null,
  message text not null default '',
  status public.access_status not null default 'requested',
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index mar_author_idx on public.manuscript_access_requests (author_id, created_at desc);
create index mar_requester_idx on public.manuscript_access_requests (requester_id, created_at desc);
create index mar_book_idx on public.manuscript_access_requests (book_id);
create index mar_org_idx on public.manuscript_access_requests (organization_id);
create unique index mar_one_open_idx on public.manuscript_access_requests (book_id, organization_id) where status = 'requested';
grant select on public.manuscript_access_requests to authenticated;
grant all on public.manuscript_access_requests to service_role;
alter table public.manuscript_access_requests enable row level security;
create policy "Parties or admin read requests" on public.manuscript_access_requests for select to authenticated
  using (author_id = (select auth.uid()) or requester_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create table public.manuscript_permissions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.manuscript_access_requests(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  version_id uuid not null references public.manuscript_versions(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  purpose text not null,
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz
);
create index mp_author_idx on public.manuscript_permissions (author_id, granted_at desc);
create index mp_org_idx on public.manuscript_permissions (organization_id, granted_at desc);
create index mp_book_idx on public.manuscript_permissions (book_id);
create index mp_version_idx on public.manuscript_permissions (version_id, organization_id);
create index mp_request_idx on public.manuscript_permissions (request_id);
grant select on public.manuscript_permissions to authenticated;
grant all on public.manuscript_permissions to service_role;
alter table public.manuscript_permissions enable row level security;
create policy "Parties or admin read permissions" on public.manuscript_permissions for select to authenticated
  using (author_id = (select auth.uid())
    or organization_id in (select id from public.organizations where owner_id = (select auth.uid()))
    or (select public.has_role((select auth.uid()), 'admin')));

create table public.manuscript_access_logs (
  id uuid primary key default gen_random_uuid(),
  permission_id uuid not null references public.manuscript_permissions(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  version_id uuid not null,
  organization_id uuid not null,
  reader_id uuid not null,
  author_id uuid not null,
  accessed_at timestamptz not null default now()
);
create index mal_author_idx on public.manuscript_access_logs (author_id, accessed_at desc);
create index mal_reader_idx on public.manuscript_access_logs (reader_id, accessed_at desc);
create index mal_book_idx on public.manuscript_access_logs (book_id, accessed_at desc);
create index mal_permission_idx on public.manuscript_access_logs (permission_id);
grant select on public.manuscript_access_logs to authenticated;
grant all on public.manuscript_access_logs to service_role;
alter table public.manuscript_access_logs enable row level security;
create policy "Author, reader or admin read logs" on public.manuscript_access_logs for select to authenticated
  using (author_id = (select auth.uid()) or reader_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.manuscript_access_requests(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index messages_request_idx on public.messages (request_id, created_at, id);
create index messages_sender_idx on public.messages (sender_id);
create index messages_recipient_idx on public.messages (recipient_id);
create index messages_book_idx on public.messages (book_id);
grant select on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
create policy "Sender or recipient reads" on public.messages for select to authenticated
  using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null default '',
  book_id uuid,
  request_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc, id);
grant select on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Read own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc, id);
create index audit_logs_actor_idx on public.audit_logs (actor_id);
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;
create policy "Admins read audit" on public.audit_logs for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  reported_user_id uuid not null,
  request_id uuid,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);
create index reports_reporter_idx on public.reports (reporter_id);
create index reports_status_idx on public.reports (status, created_at desc);
grant select, insert on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;
create policy "Reporter or admin reads reports" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "File own report" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));

create table public.blocks (
  blocker_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  blocked_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);
grant select, insert, delete on public.blocks to authenticated;
grant all on public.blocks to service_role;
alter table public.blocks enable row level security;
create policy "Read own blocks" on public.blocks for select to authenticated using (blocker_id = (select auth.uid()));
create policy "Add own block" on public.blocks for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy "Remove own block" on public.blocks for delete to authenticated using (blocker_id = (select auth.uid()));

create table public.saved_books (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, book_id)
);
create index saved_books_book_idx on public.saved_books (book_id);
grant select, insert, delete on public.saved_books to authenticated;
grant all on public.saved_books to service_role;
alter table public.saved_books enable row level security;
create policy "Read own saved" on public.saved_books for select to authenticated using (user_id = (select auth.uid()));
create policy "Save for self" on public.saved_books for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Unsave own" on public.saved_books for delete to authenticated using (user_id = (select auth.uid()));

-- internal helpers (not callable by app users)
create or replace function public._audit(_action text, _entity text, _entity_id uuid, _details jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values (auth.uid(), _action, _entity, _entity_id, coalesce(_details, '{}'::jsonb))
$$;
revoke execute on function public._audit(text, text, uuid, jsonb) from public, anon, authenticated;

create or replace function public._notify(_user uuid, _kind text, _title text, _body text, _book uuid, _request uuid)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, kind, title, body, book_id, request_id)
  values (_user, _kind, _title, coalesce(_body, ''), _book, _request)
$$;
revoke execute on function public._notify(uuid, text, text, text, uuid, uuid) from public, anon, authenticated;

create or replace function public.my_org()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.organizations where owner_id = auth.uid() and status = 'verified'
$$;
revoke execute on function public.my_org() from public, anon;
grant execute on function public.my_org() to authenticated, service_role;

-- publisher application
create or replace function public.apply_publisher(
  _legal_name text, _registration_number text, _country text, _website text, _business_email text,
  _address text, _contact_person text, _activities text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _org public.organizations%rowtype;
begin
  if _uid is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  select * into _org from public.organizations where owner_id = _uid;
  if found then
    if _org.status in ('pending','verified','suspended') then
      raise exception 'An application already exists for this account' using errcode = '23505';
    end if;
    update public.organizations set name = _legal_name, country = _country, website = _website,
      description = _activities, status = 'pending', updated_at = now() where id = _org.id;
  else
    insert into public.organizations (owner_id, name, country, website, description)
    values (_uid, _legal_name, _country, _website, _activities) returning * into _org;
  end if;
  insert into public.publisher_verifications (organization_id, applicant_id, legal_name, registration_number, country,
    website, business_email, address, contact_person, activities)
  values (_org.id, _uid, _legal_name, _registration_number, _country, _website, _business_email, _address, _contact_person, _activities);
  perform public._audit('publisher.applied', 'organization', _org.id, '{}'::jsonb);
  return _org.id;
end $$;
revoke execute on function public.apply_publisher(text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.apply_publisher(text,text,text,text,text,text,text,text) to authenticated;

create or replace function public.review_publisher(_org uuid, _status public.verification_status, _note text)
returns void language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _owner uuid; _ver uuid;
begin
  if _uid is null or not public.has_role(_uid, 'admin') then
    raise exception 'Administrators only' using errcode = '42501';
  end if;
  if _status = 'pending' then raise exception 'Choose a decision' using errcode = '22023'; end if;
  update public.organizations set status = _status, updated_at = now() where id = _org returning owner_id into _owner;
  if _owner is null then raise exception 'Organization not found' using errcode = 'P0002'; end if;
  select id into _ver from public.publisher_verifications where organization_id = _org order by created_at desc limit 1;
  update public.publisher_verifications set status = _status, decision_note = coalesce(_note, ''),
    reviewed_by = _uid, reviewed_at = now() where id = _ver;
  if _status = 'verified' then
    insert into public.user_roles (user_id, role) values (_owner, 'publisher') on conflict do nothing;
  else
    delete from public.user_roles where user_id = _owner and role = 'publisher';
  end if;
  perform public._notify(_owner, 'verification', 'Publisher verification: ' || _status::text, coalesce(_note, ''), null, null);
  perform public._audit('publisher.' || _status::text, 'organization', _org, jsonb_build_object('note', coalesce(_note, '')));
end $$;
revoke execute on function public.review_publisher(uuid, public.verification_status, text) from public, anon;
grant execute on function public.review_publisher(uuid, public.verification_status, text) to authenticated;

-- access workflow
create or replace function public.request_access(_book uuid, _material public.material_kind, _interest text, _purpose text, _message text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _org uuid := public.my_org(); _b public.books%rowtype; _id uuid; _org_name text;
begin
  if _uid is null or _org is null then
    raise exception 'Only verified publishers can request access' using errcode = '42501';
  end if;
  select * into _b from public.books where id = _book and visibility = 'discoverable' and status <> 'withdrawn';
  if not found then raise exception 'Book not found' using errcode = 'P0002'; end if;
  if _b.author_id = _uid then raise exception 'This is your own book' using errcode = '22023'; end if;
  if exists (select 1 from public.blocks where blocker_id = _b.author_id and blocked_id = _uid) then
    raise exception 'Book not found' using errcode = 'P0002';
  end if;
  insert into public.manuscript_access_requests (book_id, author_id, organization_id, requester_id, material, interest, purpose, message)
  values (_book, _b.author_id, _org, _uid, _material, _interest, _purpose, coalesce(_message, '')) returning id into _id;
  select name into _org_name from public.organizations where id = _org;
  perform public._notify(_b.author_id, 'access_requested', _org_name || ' asked to read ' || _b.title, _purpose, _book, _id);
  perform public._audit('access.requested', 'request', _id, jsonb_build_object('book', _book, 'organization', _org, 'material', _material));
  return _id;
end $$;
revoke execute on function public.request_access(uuid, public.material_kind, text, text, text) from public, anon;
grant execute on function public.request_access(uuid, public.material_kind, text, text, text) to authenticated;

create or replace function public.decide_request(_request uuid, _approve boolean, _version uuid, _days integer)
returns void language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _r public.manuscript_access_requests%rowtype; _title text;
begin
  select * into _r from public.manuscript_access_requests where id = _request for update;
  if not found or _uid is null or _r.author_id <> _uid then
    raise exception 'Request not found' using errcode = 'P0002';
  end if;
  if _r.status <> 'requested' then raise exception 'This request was already decided' using errcode = '23505'; end if;
  select title into _title from public.books where id = _r.book_id;
  if _approve then
    if not exists (select 1 from public.manuscript_versions where id = _version and book_id = _r.book_id and author_id = _uid) then
      raise exception 'Choose the material to share' using errcode = '22023';
    end if;
    if _days is not null and (_days < 1 or _days > 365) then
      raise exception 'Access can last 1 to 365 days' using errcode = '22023';
    end if;
    insert into public.manuscript_permissions (request_id, book_id, version_id, organization_id, author_id, purpose, expires_at)
    values (_r.id, _r.book_id, _version, _r.organization_id, _uid, _r.purpose,
      case when _days is null then null else now() + make_interval(days => _days) end);
    update public.manuscript_access_requests set status = 'approved', decided_at = now() where id = _r.id;
    perform public._notify(_r.requester_id, 'access_approved', 'Access approved: ' || _title, '', _r.book_id, _r.id);
    perform public._audit('access.approved', 'request', _r.id, jsonb_build_object('version', _version, 'days', _days));
  else
    update public.manuscript_access_requests set status = 'rejected', decided_at = now() where id = _r.id;
    perform public._notify(_r.requester_id, 'access_rejected', 'Access declined: ' || _title, '', _r.book_id, _r.id);
    perform public._audit('access.rejected', 'request', _r.id, '{}'::jsonb);
  end if;
end $$;
revoke execute on function public.decide_request(uuid, boolean, uuid, integer) from public, anon;
grant execute on function public.decide_request(uuid, boolean, uuid, integer) to authenticated;

create or replace function public.revoke_permission(_permission uuid)
returns void language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _p public.manuscript_permissions%rowtype; _owner uuid; _title text;
begin
  select * into _p from public.manuscript_permissions where id = _permission for update;
  if not found or _uid is null or _p.author_id <> _uid then
    raise exception 'Permission not found' using errcode = 'P0002';
  end if;
  if _p.revoked_at is not null then return; end if;
  update public.manuscript_permissions set revoked_at = now() where id = _p.id;
  update public.manuscript_access_requests set status = 'revoked', decided_at = now() where id = _p.request_id;
  select owner_id into _owner from public.organizations where id = _p.organization_id;
  select title into _title from public.books where id = _p.book_id;
  perform public._notify(_owner, 'access_revoked', 'Access withdrawn: ' || _title, '', _p.book_id, _p.request_id);
  perform public._audit('access.revoked', 'permission', _p.id, '{}'::jsonb);
end $$;
revoke execute on function public.revoke_permission(uuid) from public, anon;
grant execute on function public.revoke_permission(uuid) to authenticated;

-- the only way a publisher reaches manuscript text; checks permission on every read and records it
create or replace function public.read_manuscript(_version uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _v public.manuscript_versions%rowtype; _title text; _org uuid; _org_name text;
  _p public.manuscript_permissions%rowtype;
begin
  if _uid is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  select * into _v from public.manuscript_versions where id = _version;
  if not found then raise exception 'You do not have access to this manuscript' using errcode = '42501'; end if;
  select title into _title from public.books where id = _v.book_id;
  if _v.author_id = _uid then
    return jsonb_build_object('title', _title, 'label', _v.label, 'kind', _v.kind, 'content', _v.content,
      'reader', null, 'accessed_at', now(), 'expires_at', null);
  end if;
  _org := public.my_org();
  if _org is null then raise exception 'You do not have access to this manuscript' using errcode = '42501'; end if;
  select * into _p from public.manuscript_permissions
    where version_id = _version and organization_id = _org and revoked_at is null
      and (expires_at is null or expires_at > now())
    order by granted_at desc limit 1;
  if not found then raise exception 'You do not have access to this manuscript' using errcode = '42501'; end if;
  select name into _org_name from public.organizations where id = _org;
  insert into public.manuscript_access_logs (permission_id, book_id, version_id, organization_id, reader_id, author_id)
  values (_p.id, _v.book_id, _v.id, _org, _uid, _v.author_id);
  perform public._audit('manuscript.viewed', 'version', _v.id, jsonb_build_object('organization', _org, 'permission', _p.id));
  return jsonb_build_object('title', _title, 'label', _v.label, 'kind', _v.kind, 'content', _v.content,
    'reader', _org_name, 'accessed_at', now(), 'expires_at', _p.expires_at);
end $$;
revoke execute on function public.read_manuscript(uuid) from public, anon;
grant execute on function public.read_manuscript(uuid) to authenticated;

-- only the fields the author chose to show
create or replace function public.author_card(_author uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _p public.profiles%rowtype; _out jsonb := '{}'::jsonb; _f text;
begin
  if _uid is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  if _uid <> _author and not (
    (public.my_org() is not null and exists (select 1 from public.books where author_id = _author and visibility = 'discoverable'))
    or exists (select 1 from public.manuscript_access_requests where author_id = _author and requester_id = _uid)
  ) then
    return _out;
  end if;
  select * into _p from public.profiles where id = _author;
  if not found then return _out; end if;
  foreach _f in array _p.public_fields loop
    if _f = any (array['display_name','bio','country','languages','genres','experience','published_works','website']) then
      _out := _out || jsonb_build_object(_f, to_jsonb(_p) -> _f);
    end if;
  end loop;
  return _out;
end $$;
revoke execute on function public.author_card(uuid) from public, anon;
grant execute on function public.author_card(uuid) to authenticated;

create or replace function public.send_message(_request uuid, _body text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid(); _r public.manuscript_access_requests%rowtype; _to uuid; _id uuid;
begin
  select * into _r from public.manuscript_access_requests where id = _request;
  if not found or _uid is null or _uid not in (_r.author_id, _r.requester_id) then
    raise exception 'Conversation not found' using errcode = 'P0002';
  end if;
  if _r.status <> 'approved' then
    raise exception 'Messages open once the author approves access' using errcode = '42501';
  end if;
  _to := case when _uid = _r.author_id then _r.requester_id else _r.author_id end;
  if exists (select 1 from public.blocks where (blocker_id = _to and blocked_id = _uid) or (blocker_id = _uid and blocked_id = _to)) then
    raise exception 'Messages are closed for this conversation' using errcode = '42501';
  end if;
  if length(btrim(coalesce(_body, ''))) = 0 or length(_body) > 4000 then
    raise exception 'Write a message of up to 4000 characters' using errcode = '22023';
  end if;
  insert into public.messages (request_id, book_id, sender_id, recipient_id, body)
  values (_r.id, _r.book_id, _uid, _to, btrim(_body)) returning id into _id;
  perform public._notify(_to, 'message', 'New message', left(btrim(_body), 120), _r.book_id, _r.id);
  return _id;
end $$;
revoke execute on function public.send_message(uuid, text) from public, anon;
grant execute on function public.send_message(uuid, text) to authenticated;

create or replace function public.mark_notifications_read()
returns void language sql security definer set search_path = public as $$
  update public.notifications set read_at = now() where user_id = auth.uid() and read_at is null
$$;
revoke execute on function public.mark_notifications_read() from public, anon;
grant execute on function public.mark_notifications_read() to authenticated;

-- making a book private or withdrawn ends every publisher's access
create or replace function public.books_close_access()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (new.visibility = 'private' and old.visibility <> 'private') or (new.status = 'withdrawn' and old.status <> 'withdrawn') then
    update public.manuscript_permissions set revoked_at = now() where book_id = new.id and revoked_at is null;
    update public.manuscript_access_requests set status = 'revoked', decided_at = now() where book_id = new.id and status = 'approved';
    update public.manuscript_access_requests set status = 'rejected', decided_at = now() where book_id = new.id and status = 'requested';
    perform public._audit('access.closed', 'book', new.id, jsonb_build_object('visibility', new.visibility, 'status', new.status));
  end if;
  return new;
end $$;
revoke execute on function public.books_close_access() from public, anon, authenticated;
create trigger books_close_access after update on public.books
  for each row execute function public.books_close_access();
