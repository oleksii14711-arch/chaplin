alter table public.users enable row level security;
alter table public.cinemas enable row level security;
alter table public.halls enable row level security;
alter table public.hall_seats enable row level security;
alter table public.movies enable row level security;
alter table public.movie_genres enable row level security;
alter table public.movie_to_genre enable row level security;
alter table public.sessions enable row level security;
alter table public.seat_holds enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.tickets enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.is_admin() returns boolean language sql stable as $$
  select exists(
    select 1 from public.users u
    where u.id = auth.uid() and u.role in ('admin','manager')
  );
$$;

drop policy if exists users_self_select on public.users;
create policy users_self_select on public.users for select using (auth.uid() = id or public.is_admin());

drop policy if exists users_self_update on public.users;
create policy users_self_update on public.users for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists users_admin_all on public.users;
create policy users_admin_all on public.users for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists cinemas_read on public.cinemas;
create policy cinemas_read on public.cinemas for select using (true);
drop policy if exists halls_read on public.halls;
create policy halls_read on public.halls for select using (true);
drop policy if exists seats_read on public.hall_seats;
create policy seats_read on public.hall_seats for select using (true);
drop policy if exists movies_read on public.movies;
create policy movies_read on public.movies for select using (is_published or public.is_admin());
drop policy if exists genres_read on public.movie_genres;
create policy genres_read on public.movie_genres for select using (true);
drop policy if exists movie_genre_read on public.movie_to_genre;
create policy movie_genre_read on public.movie_to_genre for select using (true);
drop policy if exists sessions_read on public.sessions;
create policy sessions_read on public.sessions for select using (not is_cancelled or public.is_admin());

drop policy if exists cinemas_admin on public.cinemas;
create policy cinemas_admin on public.cinemas for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists halls_admin on public.halls;
create policy halls_admin on public.halls for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists seats_admin on public.hall_seats;
create policy seats_admin on public.hall_seats for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists movies_admin on public.movies;
create policy movies_admin on public.movies for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists genres_admin on public.movie_genres;
create policy genres_admin on public.movie_genres for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists mg_admin on public.movie_to_genre;
create policy mg_admin on public.movie_to_genre for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists sessions_admin on public.sessions;
create policy sessions_admin on public.sessions for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists holds_read on public.seat_holds;
create policy holds_read on public.seat_holds for select using (true);
drop policy if exists holds_ins on public.seat_holds;
create policy holds_ins on public.seat_holds for insert with check (auth.uid() = user_id);
drop policy if exists holds_del on public.seat_holds;
create policy holds_del on public.seat_holds for delete using (auth.uid() = user_id or public.is_admin());

drop policy if exists orders_self on public.orders;
create policy orders_self on public.orders for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists orders_ins on public.orders;
create policy orders_ins on public.orders for insert with check (auth.uid() = user_id);
drop policy if exists orders_admin_upd on public.orders;
create policy orders_admin_upd on public.orders for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists items_self on public.order_items;
create policy items_self on public.order_items for select
using (exists(select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
drop policy if exists items_ins on public.order_items;
create policy items_ins on public.order_items for insert
with check (exists(select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

drop policy if exists tickets_self on public.tickets;
create policy tickets_self on public.tickets for select
using (exists(select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

drop policy if exists payments_view on public.payments;
create policy payments_view on public.payments for select
using (public.is_admin() or exists(select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
drop policy if exists webhook_admin on public.webhook_events;
create policy webhook_admin on public.webhook_events for select using (public.is_admin());
drop policy if exists audit_admin on public.audit_logs;
create policy audit_admin on public.audit_logs for select using (public.is_admin());
