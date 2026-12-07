-- Medición de la página de venta: de dónde llega cada visita (el enlace etiquetado por el que
-- entró), qué hace (clics que importan) y qué solicitudes trae cada canal. Sirve para decidir dónde
-- publicar y en qué anuncios invertir.
--
-- Sin cookies ni nada guardado en el navegador del visitante: cada visita lleva un identificador
-- diario calculado aquí con su IP, su navegador y una sal secreta que cambia cada día. La IP no se
-- guarda y el identificador no sirve para seguir a nadie de un día para otro. Solo se mide la venta
-- y los ejemplos: las invitaciones, el panel y el editor no.
--
-- Nadie lee estas tablas desde la API: se escriben con las funciones de abajo y se leen con el
-- informe, que solo pueden pedir las cuentas de site_admins.

-- Sal diaria: se crea sola la primera vez que se necesita cada día y no sale de la base de datos.
create table public.tracking_salts (
  day date primary key,
  salt bytea not null default extensions.gen_random_bytes(32)
);
alter table public.tracking_salts enable row level security;
revoke all on public.tracking_salts from anon, authenticated;

create table public.site_visits (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor text not null check (length(visitor) = 64),
  path text not null check (length(path) between 1 and 200),
  source text check (length(source) <= 80),
  medium text check (length(medium) <= 80),
  campaign text check (length(campaign) <= 120),
  content text check (length(content) <= 120),
  term text check (length(term) <= 120),
  referrer text check (length(referrer) <= 120),
  device text check (device in ('movil', 'tableta', 'ordenador')),
  country text check (length(country) <= 2)
);
create index site_visits_created on public.site_visits (created_at desc);
create index site_visits_visitor on public.site_visits (visitor, created_at);

create table public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor text not null check (length(visitor) = 64),
  name text not null check (name ~ '^[a-z0-9-]{1,40}$'),
  path text not null check (length(path) between 1 and 200),
  detail text check (length(detail) <= 120)
);
create index site_events_created on public.site_events (created_at desc);
create index site_events_visitor on public.site_events (visitor, created_at);

alter table public.site_visits enable row level security;
alter table public.site_events enable row level security;
revoke all on public.site_visits from anon, authenticated;
revoke all on public.site_events from anon, authenticated;

-- Quién puede ver el informe (se añade a mano: insert into site_admins values ('<id del usuario>')).
create table public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from anon, authenticated;

-- Las solicitudes guardan el canal por el que llegó quien las envía.
alter table public.contact_requests
  add column source text,
  add column medium text,
  add column campaign text,
  add column content text,
  add column referrer text,
  add column landing_path text;

-- Identificador diario del visitante (privado: solo lo usan las funciones de abajo).
create function public.visitor_id(p_ip text, p_agent text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_salt bytea;
begin
  insert into public.tracking_salts (day) values (current_date) on conflict (day) do nothing;
  select salt into v_salt from public.tracking_salts where day = current_date;
  return encode(
    extensions.digest(
      v_salt || convert_to(coalesce(p_ip, '') || '|' || coalesce(left(p_agent, 300), ''), 'UTF8'),
      'sha256'
    ),
    'hex'
  );
end;
$$;
revoke execute on function public.visitor_id(text, text) from public, anon, authenticated;

-- Texto limpio y corto (o nulo si viene vacío).
create function public.clean_text(p_value text, p_max int) returns text
language sql immutable set search_path = '' as $$
  select nullif(left(lower(trim(p_value)), p_max), '');
$$;
revoke execute on function public.clean_text(text, int) from public, anon, authenticated;

create function public.track_visit(
  p_ip text, p_agent text, p_path text,
  p_source text default null, p_medium text default null, p_campaign text default null,
  p_content text default null, p_term text default null, p_referrer text default null,
  p_device text default null, p_country text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_visitor text := public.visitor_id(p_ip, p_agent);
begin
  -- Límites contra abusos: 200 visitas por visitante y día, 50 000 en total.
  if (select count(*) from public.site_visits
      where visitor = v_visitor and created_at > now() - interval '1 day') >= 200
    or (select count(*) from public.site_visits
      where created_at > now() - interval '1 day') >= 50000 then
    return;
  end if;
  insert into public.site_visits
    (visitor, path, source, medium, campaign, content, term, referrer, device, country)
  values (
    v_visitor, left(coalesce(nullif(p_path, ''), '/'), 200),
    public.clean_text(p_source, 80), public.clean_text(p_medium, 80),
    public.clean_text(p_campaign, 120), public.clean_text(p_content, 120),
    public.clean_text(p_term, 120), public.clean_text(p_referrer, 120),
    case when p_device in ('movil', 'tableta', 'ordenador') then p_device end,
    upper(left(nullif(p_country, ''), 2))
  );
  -- De vez en cuando se borra lo que pasa de 13 meses (lo que dice la política de privacidad).
  if random() < 0.002 then
    delete from public.site_visits where created_at < now() - interval '13 months';
    delete from public.site_events where created_at < now() - interval '13 months';
    delete from public.tracking_salts where day < current_date - 2;
  end if;
end;
$$;
revoke execute on function public.track_visit(text, text, text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.track_visit(text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;
comment on function public.track_visit(text, text, text, text, text, text, text, text, text, text, text) is
  'Público por diseño: anota una visita a la venta, con límites diarios y sin guardar la IP.';

create function public.track_event(
  p_ip text, p_agent text, p_name text, p_path text, p_detail text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_visitor text := public.visitor_id(p_ip, p_agent);
begin
  if p_name !~ '^[a-z0-9-]{1,40}$' then
    return;
  end if;
  if (select count(*) from public.site_events
      where visitor = v_visitor and created_at > now() - interval '1 day') >= 300
    or (select count(*) from public.site_events
      where created_at > now() - interval '1 day') >= 100000 then
    return;
  end if;
  insert into public.site_events (visitor, name, path, detail)
  values (v_visitor, p_name, left(coalesce(nullif(p_path, ''), '/'), 200), left(p_detail, 120));
end;
$$;
revoke execute on function public.track_event(text, text, text, text, text) from public;
grant execute on function public.track_event(text, text, text, text, text) to anon, authenticated;
comment on function public.track_event(text, text, text, text, text) is
  'Público por diseño: anota un clic importante en la venta, con límites diarios.';

-- La solicitud de contacto, ahora con el canal: el de la primera visita de ese día que trajo
-- etiqueta (o, si no la hubo, la primera visita del día).
drop function public.request_contact(text, text, date, text);
create function public.request_contact(
  p_names text, p_email text, p_wedding_date date, p_message text,
  p_ip text default null, p_agent text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_visit public.site_visits;
begin
  -- Límites contra envíos en masa: 3 por correo al día y 200 en total al día.
  if (select count(*) from public.contact_requests
      where lower(email) = lower(trim(p_email)) and created_at > now() - interval '1 day') >= 3
    or (select count(*) from public.contact_requests
      where created_at > now() - interval '1 day') >= 200 then
    raise exception 'Demasiadas solicitudes' using errcode = '22023';
  end if;
  if p_ip is not null or p_agent is not null then
    select * into v_visit from public.site_visits
    where visitor = public.visitor_id(p_ip, p_agent) and created_at > now() - interval '1 day'
    order by (source is null), created_at
    limit 1;
  end if;
  insert into public.contact_requests
    (names, email, wedding_date, message, source, medium, campaign, content, referrer, landing_path)
  values (
    trim(p_names), trim(p_email), p_wedding_date, coalesce(trim(p_message), ''),
    v_visit.source, v_visit.medium, v_visit.campaign, v_visit.content, v_visit.referrer,
    v_visit.path
  );
end;
$$;
revoke execute on function public.request_contact(text, text, date, text, text, text) from public;
grant execute on function public.request_contact(text, text, date, text, text, text) to anon, authenticated;
comment on function public.request_contact(text, text, date, text, text, text) is
  'Público por diseño: guarda una solicitud de la página de venta, con límites diarios.';

-- Informe para quien lleva el negocio: por canal, por día, clics y páginas de entrada.
create function public.marketing_report(p_since date, p_until date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_from timestamptz := p_since::timestamptz;
  v_to timestamptz := (p_until + 1)::timestamptz;
begin
  if not exists (select 1 from public.site_admins where user_id = auth.uid()) then
    raise exception 'Sin permiso' using errcode = '42501';
  end if;
  return jsonb_build_object(
    -- Canal de cada visitante: el de su primera visita etiquetada del día (o la primera).
    'channels', coalesce((
      with firsts as (
        select distinct on (visitor, created_at::date)
          visitor, created_at::date as day,
          coalesce(source, case when referrer is not null then referrer end, 'directo') as source,
          coalesce(medium, case when referrer is not null then 'referencia' end, '') as medium,
          coalesce(campaign, '') as campaign
        from public.site_visits
        where created_at >= v_from and created_at < v_to
        order by visitor, created_at::date, (source is null), created_at
      ),
      clicks as (
        select visitor, created_at::date as day, count(*) as n
        from public.site_events
        where created_at >= v_from and created_at < v_to and name like 'pedir%'
        group by 1, 2
      ),
      leads as (
        select coalesce(source, case when referrer is not null then referrer end, 'directo') as source,
          coalesce(medium, case when referrer is not null then 'referencia' end, '') as medium,
          coalesce(campaign, '') as campaign, count(*) as n
        from public.contact_requests
        where created_at >= v_from and created_at < v_to
        group by 1, 2, 3
      ),
      by_channel as (
        select f.source, f.medium, f.campaign,
          count(*) as visitors,
          count(c.visitor) as clicked
        from firsts f left join clicks c on c.visitor = f.visitor and c.day = f.day
        group by 1, 2, 3
      )
      select jsonb_agg(jsonb_build_object(
        'source', coalesce(b.source, l.source), 'medium', coalesce(b.medium, l.medium),
        'campaign', coalesce(b.campaign, l.campaign),
        'visitors', coalesce(b.visitors, 0), 'clicked', coalesce(b.clicked, 0),
        'leads', coalesce(l.n, 0)
      ) order by coalesce(b.visitors, 0) desc, coalesce(l.n, 0) desc)
      from by_channel b
      full join leads l on l.source = b.source and l.medium = b.medium and l.campaign = b.campaign
    ), '[]'::jsonb),
    'days', coalesce((
      select jsonb_agg(jsonb_build_object('day', day, 'visitors', visitors, 'visits', visits)
        order by day)
      from (
        select created_at::date as day, count(distinct visitor) as visitors, count(*) as visits
        from public.site_visits
        where created_at >= v_from and created_at < v_to
        group by 1
      ) d
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('name', name, 'detail', detail, 'count', n,
        'visitors', people) order by n desc)
      from (
        select name, coalesce(detail, '') as detail, count(*) as n,
          count(distinct visitor) as people
        from public.site_events
        where created_at >= v_from and created_at < v_to
        group by 1, 2
        order by 3 desc
        limit 40
      ) e
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_object_agg(coalesce(device, 'desconocido'), n)
      from (
        select device, count(distinct visitor) as n
        from public.site_visits
        where created_at >= v_from and created_at < v_to
        group by 1
      ) v
    ), '{}'::jsonb),
    'pages', coalesce((
      select jsonb_agg(jsonb_build_object('path', path, 'visits', n) order by n desc)
      from (
        select path, count(*) as n
        from public.site_visits
        where created_at >= v_from and created_at < v_to
        group by 1
        order by 2 desc
        limit 15
      ) p
    ), '[]'::jsonb),
    'leads', (
      select count(*) from public.contact_requests
      where created_at >= v_from and created_at < v_to
    )
  );
end;
$$;
revoke execute on function public.marketing_report(date, date) from public, anon;
grant execute on function public.marketing_report(date, date) to authenticated;
comment on function public.marketing_report(date, date) is
  'Solo para las cuentas de site_admins: informe de visitas, clics y solicitudes por canal.';

-- ¿La cuenta que entra puede ver el informe? (para decidir si se enseña la página).
create function public.is_site_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.site_admins where user_id = auth.uid());
$$;
revoke execute on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;
