-- =====================================================================
-- Gymate: cơ sở dữ liệu Supabase
-- Cách dùng: Supabase > SQL Editor > New query > dán toàn bộ file > Run.
-- Chạy lại nhiều lần vẫn an toàn.
-- =====================================================================

-- ---------- Bảng hồ sơ người dùng ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  role text not null default 'member' check (role in ('member', 'admin')),
  banned boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Bảng buổi tập ----------
-- exercises: mảng JSON, mỗi phần tử là một bài tập:
--   {"kind":"gym","name":"Bench press","sets":[{"n":1,"kg":80,"reps":12}]}
--   {"kind":"tread","name":"Treadmill","min":30,"spd":8,"inc":3}
--   {"kind":"free","name":"Đi bộ tự do","min":45}
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  tags text[] not null default '{}',
  note text not null default '',
  exercises jsonb not null default '[]'::jsonb check (jsonb_typeof(exercises) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sessions_user_date_idx on public.sessions (user_id, date);

-- ---------- Hàm tiện ích ----------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_banned()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select banned from public.profiles where id = auth.uid()), false);
$$;

-- Tự tạo hồ sơ khi có người đăng ký
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
                  nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
                  split_part(new.email, '@', 1), 'Thành viên'), 40)
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Hồ sơ cho những tài khoản đã tạo trước khi chạy file này
insert into public.profiles (id, display_name)
select u.id, left(coalesce(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''), split_part(u.email, '@', 1), 'Thành viên'), 40)
from auth.users u
on conflict (id) do nothing;

-- Cập nhật updated_at khi sửa buổi tập
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists sessions_touch on public.sessions;
create trigger sessions_touch before update on public.sessions
  for each row execute function public.touch_updated_at();

-- ---------- Phân quyền (Row Level Security) ----------
alter table public.profiles enable row level security;
alter table public.sessions enable row level security;

-- Hồ sơ: thành viên đã đăng nhập xem được tên của nhau (cho bảng xếp hạng),
-- mỗi người chỉ sửa được tên hiển thị của chính mình.
drop policy if exists "profiles_read" on public.profiles;
create policy "profiles_read" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Buổi tập: chỉ chủ nhân xem và sửa được; tài khoản bị khoá không ghi được.
drop policy if exists "sessions_select_own" on public.sessions;
create policy "sessions_select_own" on public.sessions
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "sessions_insert_own" on public.sessions;
create policy "sessions_insert_own" on public.sessions
  for insert to authenticated with check (user_id = auth.uid() and not public.is_banned());

drop policy if exists "sessions_update_own" on public.sessions;
create policy "sessions_update_own" on public.sessions
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_banned());

drop policy if exists "sessions_delete_own" on public.sessions;
create policy "sessions_delete_own" on public.sessions
  for delete to authenticated using (user_id = auth.uid());

revoke all on public.sessions from anon, authenticated;
grant select, insert, update, delete on public.sessions to authenticated;

-- ---------- Bảng xếp hạng ----------
-- Chỉ trả về số ngày tập trong tháng và chuỗi ngày hiện tại, không lộ chi tiết buổi tập.
-- p_today: ngày hôm nay theo giờ máy người dùng (để đúng múi giờ).
create or replace function public.leaderboard(p_month date, p_today date)
returns table (user_id uuid, display_name text, days int, streak int)
language sql stable security definer set search_path = public as $$
  with d as (
    select distinct s.user_id, s.date
    from public.sessions s join public.profiles p on p.id = s.user_id
    where not p.banned and s.date <= p_today
  ),
  isl as (
    select d.user_id, d.date,
           d.date - (row_number() over (partition by d.user_id order by d.date))::int as g
    from d
  ),
  runs as (
    select isl.user_id, count(*)::int as n, max(isl.date) as mx from isl group by isl.user_id, isl.g
  ),
  st as (
    select distinct on (runs.user_id) runs.user_id,
           case when runs.mx >= p_today - 1 then runs.n else 0 end as streak
    from runs order by runs.user_id, runs.mx desc
  ),
  m as (
    select d.user_id, count(*)::int as days from d
    where d.date >= date_trunc('month', p_month)::date
      and d.date < (date_trunc('month', p_month) + interval '1 month')::date
    group by d.user_id
  )
  select p.id, p.display_name, coalesce(m.days, 0), coalesce(st.streak, 0)
  from public.profiles p
  left join m on m.user_id = p.id
  left join st on st.user_id = p.id
  where auth.uid() is not null
    and not p.banned
    and (coalesce(m.days, 0) > 0 or p.id = auth.uid())
  order by 3 desc, 4 desc, 2;
$$;

-- ---------- Hàm cho trang quản trị (chỉ admin gọi được) ----------
create or replace function public.admin_users(p_today date)
returns table (id uuid, display_name text, email text, role text, banned boolean,
               created_at timestamptz, last_sign_in_at timestamptz,
               sessions int, last_session date, days_this_month int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Chỉ admin mới dùng được chức năng này' using errcode = '42501';
  end if;
  return query
  select p.id, p.display_name, u.email::text, p.role, p.banned, p.created_at, u.last_sign_in_at,
         (select count(*)::int from public.sessions s where s.user_id = p.id),
         (select max(s.date) from public.sessions s where s.user_id = p.id and s.date <= p_today),
         (select count(distinct s.date)::int from public.sessions s
           where s.user_id = p.id and s.date <= p_today
             and s.date >= date_trunc('month', p_today)::date)
  from public.profiles p join auth.users u on u.id = p.id
  order by p.created_at;
end $$;

create or replace function public.admin_update_user(p_id uuid, p_role text, p_banned boolean, p_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Chỉ admin mới dùng được chức năng này' using errcode = '42501';
  end if;
  if p_id = auth.uid() and (p_role <> 'admin' or p_banned) then
    raise exception 'Không thể tự bỏ quyền admin hoặc tự khoá tài khoản của mình';
  end if;
  if p_role not in ('member', 'admin') then
    raise exception 'Quyền không hợp lệ';
  end if;
  update public.profiles
     set role = p_role, banned = p_banned,
         display_name = left(coalesce(nullif(trim(p_name), ''), display_name), 40)
   where id = p_id;
end $$;

create or replace function public.admin_delete_user(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Chỉ admin mới dùng được chức năng này' using errcode = '42501';
  end if;
  if p_id = auth.uid() then
    raise exception 'Không thể tự xoá tài khoản của mình ở đây';
  end if;
  delete from auth.users where id = p_id;
end $$;

revoke execute on function public.leaderboard(date, date) from public, anon;
revoke execute on function public.admin_users(date) from public, anon;
revoke execute on function public.admin_update_user(uuid, text, boolean, text) from public, anon;
revoke execute on function public.admin_delete_user(uuid) from public, anon;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_banned() from public, anon;
grant execute on function public.leaderboard(date, date) to authenticated;
grant execute on function public.admin_users(date) to authenticated;
grant execute on function public.admin_update_user(uuid, text, boolean, text) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_banned() to authenticated;

-- =====================================================================
-- SAU KHI ĐĂNG KÝ TÀI KHOẢN CỦA BẠN TRÊN APP, chạy lệnh dưới (thay email)
-- để tự cấp quyền admin:
--
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'email-cua-ban@example.com');
-- =====================================================================
