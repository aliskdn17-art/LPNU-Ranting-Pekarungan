"use server";
import { produk } from "@/lib/isi";
import { supabaseServer } from "@/lib/supabase";

// Harga dihitung di server dari daftar produk, bukan dari browser.
export async function simpanPesanan(d: { isi: Record<string, number>; km: number; nama: string; wa: string; alamat: string }) {
  const baris = Object.entries(d.isi)
    .map(([i, n]) => ({ p: produk[+i], n: Math.floor(n) }))
    .filter((b) => b.p && b.n > 0 && b.n <= 100);
  const km = Math.floor(d.km);
  if (!baris.length || km < 1 || km > 10 || baris.some((b) => b.p.toko !== baris[0].p.toko)) return { gagal: "Pesanan tidak sah." };
  const hpp = baris.reduce((a, b) => a + b.p.harga * b.n, 0);
  const ongkir = 8000 + Math.max(0, km - 3) * 2000;
  const komisi = Math.round(hpp * 0.07);
  const supabase = await supabaseServer();
  const { error } = await supabase.from("pesanan").insert({
    nama: d.nama.trim(), whatsapp: d.wa.replace(/\D/g, ""), alamat: d.alamat.trim(),
    toko: baris[0].p.toko, barang: baris.map((b) => `${b.n} x ${b.p.nama}`).join(", "),
    jarak_km: km, hpp, ongkir, komisi, total: hpp + ongkir + komisi,
  });
  return error ? { gagal: "Pesanan belum tersimpan. Periksa isian, lalu coba lagi." } : { gagal: "" };
}
