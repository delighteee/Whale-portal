create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions;

create schema portal_private;
revoke all on schema portal_private from public;
grant usage on schema portal_private to authenticated;

create table public.cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  time_zone text not null
);

create table public.coordinators (
  user_id uuid primary key references auth.users on delete cascade
);

create table public.cohort_memberships (
  cohort_id uuid not null references public.cohorts on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  active boolean not null default true,
  primary key (cohort_id, user_id)
);
create index cohort_memberships_user_active on public.cohort_memberships (user_id, cohort_id) where active;

create table public.instructors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  time_zone text not null
);

create table public.instructor_weekly_windows (
  instructor_id uuid not null references public.instructors on delete cascade,
  iso_weekday smallint not null check (iso_weekday between 1 and 7),
  opens_at time not null,
  closes_at time not null check (closes_at > opens_at),
  primary key (instructor_id, iso_weekday, opens_at)
);

create table public.instructor_date_overrides (
  instructor_id uuid not null references public.instructors on delete cascade,
  local_date date not null,
  -- Empty multirange means a blackout. Windows use local minutes after midnight.
  windows int4multirange not null check (windows <@ '{[0,1440)}'::int4multirange),
  primary key (instructor_id, local_date)
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts,
  instructor_id uuid not null references public.instructors,
  title text not null,
  topic text not null,
  summary text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  time_zone text not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  live_url text check (live_url like 'https://%'),
  published_at timestamptz,
  unique (id, cohort_id),
  exclude using gist (cohort_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
    where (status = 'scheduled'),
  exclude using gist (instructor_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
    where (status = 'scheduled')
);
create index classes_cohort_start on public.classes (cohort_id, starts_at);

-- This table is the fellow-facing publication record. Keep uploads and drafts out of it.
create table public.class_resources (
  class_id uuid primary key references public.classes on delete cascade,
  recording_state text check (recording_state in ('processing', 'ready')),
  mux_playback_id text,
  slides_path text,
  check ((recording_state is not distinct from 'ready') = (mux_playback_id is not null))
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts,
  class_id uuid,
  title text not null,
  instructions text not null,
  due_at timestamptz,
  attachment_path text,
  whole_cohort boolean not null default false,
  published_at timestamptz,
  unique (id, cohort_id),
  foreign key (class_id, cohort_id) references public.classes (id, cohort_id)
);
create index assignments_cohort_due on public.assignments (cohort_id, due_at);
create index assignments_class on public.assignments (class_id) where class_id is not null;

create table public.assignment_recipients (
  assignment_id uuid not null,
  cohort_id uuid not null,
  user_id uuid not null,
  primary key (assignment_id, user_id),
  foreign key (assignment_id, cohort_id) references public.assignments (id, cohort_id) on delete cascade,
  foreign key (cohort_id, user_id) references public.cohort_memberships on delete cascade
);
create index assignment_recipients_user on public.assignment_recipients (user_id);

create table public.class_rsvps (
  class_id uuid not null references public.classes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  confirmed boolean not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
create index class_rsvps_user on public.class_rsvps (user_id);

create table public.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  class_id uuid not null references public.classes,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('rsvp_confirmed', 'rsvp_withdrawn', 'class_rescheduled', 'class_cancelled')),
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  provider_id text,
  last_error text,
  created_at timestamptz not null default now()
);
create index notification_outbox_pending on public.notification_outbox (available_at) where status = 'pending';

alter table public.cohorts enable row level security;
alter table public.coordinators enable row level security;
alter table public.cohort_memberships enable row level security;
alter table public.instructors enable row level security;
alter table public.instructor_weekly_windows enable row level security;
alter table public.instructor_date_overrides enable row level security;
alter table public.classes enable row level security;
alter table public.class_resources enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_recipients enable row level security;
alter table public.class_rsvps enable row level security;
alter table public.notification_outbox enable row level security;

revoke all on public.cohorts, public.coordinators, public.cohort_memberships, public.instructors,
  public.instructor_weekly_windows, public.instructor_date_overrides, public.classes, public.class_resources,
  public.assignments, public.assignment_recipients, public.class_rsvps, public.notification_outbox
  from public, anon, authenticated;

grant select on public.cohorts, public.coordinators, public.cohort_memberships, public.instructors,
  public.instructor_weekly_windows, public.instructor_date_overrides, public.classes, public.class_resources,
  public.assignments, public.assignment_recipients, public.class_rsvps, public.notification_outbox
  to authenticated;

create policy "Own staff role" on public.coordinators for select to authenticated
  using (user_id = (select auth.uid()));

create function portal_private.is_coordinator() returns boolean
  language sql stable set search_path = ''
  as 'select exists (select 1 from public.coordinators where user_id = (select auth.uid()))';

create policy "Own active or staff membership" on public.cohort_memberships for select to authenticated
  using ((active and user_id = (select auth.uid())) or (select portal_private.is_coordinator()));

create function portal_private.in_cohort(target_cohort uuid) returns boolean
  language sql stable set search_path = ''
  as 'select exists (
    select 1 from public.cohort_memberships
    where cohort_id = target_cohort and user_id = (select auth.uid()) and active
  )';

create policy "Enrolled or staff cohorts" on public.cohorts for select to authenticated
  using (portal_private.in_cohort(id) or (select portal_private.is_coordinator()));

create policy "Staff instructors" on public.instructors for select to authenticated
  using ((select portal_private.is_coordinator()));
create policy "Staff weekly windows" on public.instructor_weekly_windows for select to authenticated
  using ((select portal_private.is_coordinator()));
create policy "Staff overrides" on public.instructor_date_overrides for select to authenticated
  using ((select portal_private.is_coordinator()));

create policy "Published cohort classes or staff" on public.classes for select to authenticated
  using ((published_at is not null and portal_private.in_cohort(cohort_id)) or (select portal_private.is_coordinator()));

create policy "Visible class resources" on public.class_resources for select to authenticated
  using (exists (select 1 from public.classes c where c.id = class_id and c.status <> 'cancelled'));

create policy "Staff recipient lists" on public.assignment_recipients for select to authenticated
  using ((select portal_private.is_coordinator()));

-- Read only the caller's audience membership without exposing draft recipient rows.
create function portal_private.is_assignment_recipient(target_assignment uuid) returns boolean
  language sql stable security definer set search_path = ''
  as 'select exists (
    select 1 from public.assignment_recipients
    where assignment_id = target_assignment and user_id = (select auth.uid())
  )';

create policy "Published assignment for audience or staff" on public.assignments for select to authenticated
  using (
    (select portal_private.is_coordinator()) or (
      published_at is not null and portal_private.in_cohort(cohort_id)
      and (whole_cohort or portal_private.is_assignment_recipient(id))
    )
  );

create policy "Own visible class RSVP or staff" on public.class_rsvps for select to authenticated
  using (
    (user_id = (select auth.uid()) and exists (select 1 from public.classes c where c.id = class_id))
    or (select portal_private.is_coordinator())
  );

create policy "Staff outbox reads" on public.notification_outbox for select to authenticated
  using ((select portal_private.is_coordinator()));

-- No browser role may mint its own PDF URLs. The server signs after a user-scoped read.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('portal-pdfs', 'portal-pdfs', false, array['application/pdf']);

create function portal_private.write_rsvp(target_class uuid, attending boolean) returns void
  language plpgsql security definer set search_path = ''
  as $$
declare
  actor uuid := auth.uid();
  session_row public.classes%rowtype;
  current_revision integer;
begin
  if actor is null or attending is null then
    raise exception 'Sign-in and RSVP status required' using errcode = '42501';
  end if;

  select * into session_row from public.classes where id = target_class for share;
  if not found or session_row.published_at is null or session_row.status <> 'scheduled'
    or session_row.starts_at <= clock_timestamp() then
    raise exception 'RSVP closed' using errcode = '42501';
  end if;

  perform 1 from public.cohort_memberships
    where cohort_id = session_row.cohort_id and user_id = actor and active for share;
  if not found then
    raise exception 'Active enrollment required' using errcode = '42501';
  end if;

  insert into public.class_rsvps as r (class_id, user_id, confirmed)
    select target_class, actor, attending
    where attending or exists (
      select 1 from public.class_rsvps where class_id = target_class and user_id = actor
    )
  on conflict (class_id, user_id) do update
    set confirmed = excluded.confirmed, revision = r.revision + 1, updated_at = now()
    where r.confirmed is distinct from excluded.confirmed
  returning revision into current_revision;

  if current_revision is null then return; end if;

  insert into public.notification_outbox (event_key, class_id, user_id, kind, payload)
  values (
    format('rsvp:%s:%s:%s', target_class, actor, current_revision), target_class, actor,
    case when attending then 'rsvp_confirmed' else 'rsvp_withdrawn' end,
    jsonb_build_object('title', session_row.title, 'starts_at', session_row.starts_at,
      'ends_at', session_row.ends_at, 'time_zone', session_row.time_zone, 'path', '/classes/' || target_class)
  );
end;
$$;

create function public.set_class_rsvp(target_class uuid, attending boolean) returns void
  language sql security invoker set search_path = ''
  as 'select portal_private.write_rsvp(target_class, attending)';

revoke all on function portal_private.is_coordinator(), portal_private.in_cohort(uuid),
  portal_private.is_assignment_recipient(uuid), portal_private.write_rsvp(uuid, boolean),
  public.set_class_rsvp(uuid, boolean) from public, anon, authenticated;
grant execute on function portal_private.is_coordinator(), portal_private.in_cohort(uuid),
  portal_private.is_assignment_recipient(uuid), portal_private.write_rsvp(uuid, boolean),
  public.set_class_rsvp(uuid, boolean) to authenticated;
