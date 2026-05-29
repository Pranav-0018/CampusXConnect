-- Campus Connect Supabase Cloud Database DDL migration script.
-- Copy and paste this complete schema into your Supabase SQL Editor and click Run.

-- 1. PROFILES TABLE
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  role text not null check (role in ('student', 'teacher')),
  full_name text default '',
  avatar_url text default '',
  college_name text default '',
  department text default '',
  year text default '',
  section text default '',
  bio text default '',
  skills text[] default '{}',
  linkedin_url text default '',
  github_url text default '',
  subjects_taught text default '',
  experience text default '',
  points integer default 50
);

-- RLS policies for profiles
alter table profiles enable row level security;
drop policy if exists "Allow public read access to profiles" on profiles;
create policy "Allow public read access to profiles" on profiles for select using (true);
drop policy if exists "Allow users to update own profile" on profiles;
create policy "Allow users to update own profile" on profiles for update using (auth.uid() = id);
drop policy if exists "Allow users to insert their own profile" on profiles;
create policy "Allow users to insert their own profile" on profiles for insert with check (true);

-- 2. POSTS TABLE
create table if not exists posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  likes_count integer default 0,
  comments_count integer default 0,
  bookmarks_count integer default 0
);

alter table posts enable row level security;
drop policy if exists "Allow public read to posts" on posts;
create policy "Allow public read to posts" on posts for select using (true);
drop policy if exists "Allow authenticated users to create posts" on posts;
create policy "Allow authenticated users to create posts" on posts for insert with check (auth.role() = 'authenticated');
drop policy if exists "Allow users to update own posts" on posts;
create policy "Allow users to update own posts" on posts for update using (auth.uid() = user_id);
drop policy if exists "Allow users to delete own posts" on posts;
create policy "Allow users to delete own posts" on posts for delete using (auth.uid() = user_id);

-- 3. LIKES TABLE
create table if not exists likes (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references posts(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(post_id, user_id)
);

alter table likes enable row level security;
drop policy if exists "Allow read access to likes" on likes;
create policy "Allow read access to likes" on likes for select using (true);
drop policy if exists "Allow authenticated user to like" on likes;
create policy "Allow authenticated user to like" on likes for insert with check (auth.role() = 'authenticated');
drop policy if exists "Allow users to unlike" on likes;
create policy "Allow users to unlike" on likes for delete using (auth.uid() = user_id);

-- 4. COMMENTS TABLE
create table if not exists comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references posts(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table comments enable row level security;
drop policy if exists "Allow public read to comments" on comments;
create policy "Allow public read to comments" on comments for select using (true);
drop policy if exists "Allow authenticated user to comment" on comments;
create policy "Allow authenticated user to comment" on comments for insert with check (auth.role() = 'authenticated');
drop policy if exists "Allow users to delete own comments" on comments;
create policy "Allow users to delete own comments" on comments for delete using (auth.uid() = user_id);

-- 5. EVENTS TABLE (Scheduled by teachers)
create table if not exists events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  date text not null,
  time text not null,
  venue text not null,
  category text not null check (category in ('hackathon', 'workshop', 'seminar', 'other')),
  organizer_id uuid references profiles(id) on delete cascade not null,
  banner_url text not null,
  seats_limit integer not null,
  seats_remaining integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table events enable row level security;
drop policy if exists "Allow public read to events" on events;
create policy "Allow public read to events" on events for select using (true);
drop policy if exists "Allow teachers to insert events" on events;
create policy "Allow teachers to insert events" on events for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'teacher')
);
drop policy if exists "Allow organizers to update events" on events;
create policy "Allow organizers to update events" on events for update using (auth.uid() = organizer_id);
drop policy if exists "Allow organizers to delete events" on events;
create policy "Allow organizers to delete events" on events for delete using (auth.uid() = organizer_id);

-- 6. EVENT REGISTRATIONS (RSVP)
create table if not exists event_registrations (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references events(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(event_id, user_id)
);

alter table event_registrations enable row level security;
drop policy if exists "Allow read access to rsvps" on event_registrations;
create policy "Allow read access to rsvps" on event_registrations for select using (true);
drop policy if exists "Allow authenticated users to rsvp" on event_registrations;
create policy "Allow authenticated users to rsvp" on event_registrations for insert with check (auth.role() = 'authenticated');
drop policy if exists "Allow users to cancel rsvp" on event_registrations;
create policy "Allow users to cancel rsvp" on event_registrations for delete using (auth.uid() = user_id);

-- 7. QUERIES TABLE (Asked by students)
create table if not exists queries (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references profiles(id) on delete cascade not null,
  subject text not null,
  content text not null,
  status text not null default 'unanswered' check (status in ('unanswered', 'answered')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table queries enable row level security;
drop policy if exists "Allow read access to queries" on queries;
create policy "Allow read access to queries" on queries for select using (true);
drop policy if exists "Allow students to post queries" on queries;
create policy "Allow students to post queries" on queries for insert with check (auth.role() = 'authenticated');
drop policy if exists "Allow updates to queries" on queries;
create policy "Allow updates to queries" on queries for update using (true);

-- 8. QUERY ANSWERS TABLE
create table if not exists query_answers (
  id uuid default gen_random_uuid() primary key,
  query_id uuid references queries(id) on delete cascade not null,
  author_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table query_answers enable row level security;
drop policy if exists "Allow read to query answers" on query_answers;
create policy "Allow read to query answers" on query_answers for select using (true);
drop policy if exists "Allow authenticated users to answer" on query_answers;
create policy "Allow authenticated users to answer" on query_answers for insert with check (auth.role() = 'authenticated');

-- 9. PROJECTS TABLE (Showcased by students)
create table if not exists projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  description text not null,
  tech_stack text[] not null default '{}',
  github_url text,
  live_url text,
  thumbnail_url text not null,
  likes_count integer default 0,
  comments_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table projects enable row level security;
drop policy if exists "Allow public read to projects" on projects;
create policy "Allow public read to projects" on projects for select using (true);
drop policy if exists "Allow students to showcase projects" on projects;
create policy "Allow students to showcase projects" on projects for insert with check (auth.role() = 'authenticated');
drop policy if exists "Allow students to delete own projects" on projects;
create policy "Allow students to delete own projects" on projects for delete using (auth.uid() = user_id);

-- 10. BOOKMARKS TABLE
create table if not exists bookmarks (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references posts(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(post_id, user_id)
);

alter table bookmarks enable row level security;
drop policy if exists "Allow user access to bookmarks" on bookmarks;
create policy "Allow user access to bookmarks" on bookmarks for select using (auth.uid() = user_id);
drop policy if exists "Allow user to create bookmark" on bookmarks;
create policy "Allow user to create bookmark" on bookmarks for insert with check (auth.uid() = user_id);
drop policy if exists "Allow user to delete bookmark" on bookmarks;
create policy "Allow user to delete bookmark" on bookmarks for delete using (auth.uid() = user_id);

-- 11. NOTIFICATIONS TABLE
create table if not exists notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  actor_id uuid references profiles(id) on delete cascade,
  action_type text not null check (action_type in ('like', 'comment', 'rsvp', 'answer', 'event', 'system')),
  content text not null,
  read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table notifications enable row level security;
drop policy if exists "Allow users to view own notifications" on notifications;
create policy "Allow users to view own notifications" on notifications for select using (auth.uid() = user_id);
drop policy if exists "Allow insertions to notifications" on notifications;
create policy "Allow insertions to notifications" on notifications for insert with check (true);
drop policy if exists "Allow users to update own notifications" on notifications;
create policy "Allow users to update own notifications" on notifications for update using (auth.uid() = user_id);

-- --- RPC FUNCTIONS AND TRIGGER HANDLERS ---

-- 1. ADD USER POINTS RPC
create or replace function add_user_points(
  target_user_id uuid,
  points_to_add integer,
  point_reason text
)
returns void as $$
begin
  update profiles
  set points = coalesce(points, 0) + points_to_add
  where id = target_user_id;
end;
$$ language plpgsql security definer;

-- 2. INCREMENT/DECREMENT POST LIKES COUNTER RPC
create or replace function increment_post_likes(target_post_id uuid)
returns integer as $$
declare
  updated_likes integer;
begin
  update posts
  set likes_count = likes_count + 1
  where id = target_post_id
  returning likes_count into updated_likes;
  
  return updated_likes;
end;
$$ language plpgsql security definer;

create or replace function decrement_post_likes(target_post_id uuid)
returns integer as $$
declare
  updated_likes integer;
begin
  update posts
  set likes_count = case when likes_count > 0 then likes_count - 1 else 0 end
  where id = target_post_id
  returning likes_count into updated_likes;
  
  return updated_likes;
end;
$$ language plpgsql security definer;

-- 3. REGISTER EVENT RSVP RPC
create or replace function register_event_rsvp(
  target_event_id uuid,
  target_user_id uuid
)
returns json as $$
declare
  registered boolean;
  remaining_seats integer;
  success_flag boolean;
begin
  -- Check if already registered
  select exists(
    select 1 from event_registrations 
    where event_id = target_event_id and user_id = target_user_id
  ) into registered;

  select seats_remaining into remaining_seats
  from events where id = target_event_id;

  if registered then
    -- Cancel RSVP
    delete from event_registrations 
    where event_id = target_event_id and user_id = target_user_id;

    update events 
    set seats_remaining = seats_remaining + 1 
    where id = target_event_id
    returning seats_remaining into remaining_seats;

    success_flag := true;
  else
    -- Try to register if seat is available
    if remaining_seats > 0 then
      insert into event_registrations (event_id, user_id) 
      values (target_event_id, target_user_id);

      update events 
      set seats_remaining = seats_remaining - 1 
      where id = target_event_id
      returning seats_remaining into remaining_seats;

      success_flag := true;
    else
      success_flag := false;
    end if;
  end if;

  return json_build_object(
    'success', success_flag,
    'seats_remaining', remaining_seats
  );
end;
$$ language plpgsql security definer;
