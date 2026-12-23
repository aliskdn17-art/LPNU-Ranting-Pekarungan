create table public.pesanan (
  id bigint generated always as identity primary key,
  dibuat_pada timestamptz not null default now(),
  nama text not null check (char_length(nama) between 2 and 80),
  whatsapp text not null check (whatsapp ~ '^[0-9]{9,15}$'),
  alamat text not null check (char_length(alamat) between 5 and 300),
  toko text not null check (char_length(toko) <= 80),
  barang text not null check (char_length(barang) <= 500),
  jarak_km int not null check (jarak_km between 1 and 10),
  hpp int not null check (hpp > 0),
  ongkir int not null check (ongkir >= 0),
  komisi int not null check (komisi >= 0),
  total int not null check (total = hpp + ongkir + komisi),
  status text not null default 'baru' check (status in ('baru','diproses','diantar','selesai','batal'))
);
alter table public.pesanan enable row level security;
-- Siapa saja boleh mengirim pesanan baru, tetapi tidak boleh membaca atau mengubah.
create policy "kirim pesanan" on public.pesanan for insert to anon, authenticated with check (status = 'baru');
-- Hanya admin yang boleh membaca.
create policy "admin baca pesanan" on public.pesanan for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.peran = 'admin'));
