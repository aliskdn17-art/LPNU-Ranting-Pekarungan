create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nama text not null,
  peran text not null check (peran in ('pembeli','umkm','kurir','admin')),
  status text not null check (status in ('menunggu','disetujui','ditolak')),
  dibuat_pada timestamptz not null default now()
);
alter table public.profiles enable row level security;
-- Pengguna hanya bisa membaca profilnya sendiri; tidak ada izin ubah dari browser.
create policy "baca profil sendiri" on public.profiles for select using (auth.uid() = id);

create function public.buat_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p text := new.raw_user_meta_data->>'peran';
begin
  -- admin tidak bisa didaftarkan dari halaman daftar
  if p is null or p not in ('pembeli','umkm','kurir') then p := 'pembeli'; end if;
  insert into public.profiles (id, nama, peran, status)
  values (new.id, coalesce(new.raw_user_meta_data->>'nama',''), p,
          case when p = 'pembeli' then 'disetujui' else 'menunggu' end);
  return new;
end $$;
create trigger setelah_daftar after insert on auth.users
  for each row execute function public.buat_profil();
