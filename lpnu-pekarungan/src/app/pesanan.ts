"use server";
import { produk } from "@/lib/isi";
import { supabaseServer } from "@/lib/supabase";

// Harga dihitung di server dari daftar produk, bukan dari browser.
export async function simpanPesanan(d: { isi: Record<string, number>; km: number; nama: string; wa: string; alamat: string }) {
  const baris = Object.entries(d.isi)
    .map(([i, n]) => ({ p: produk[+i], n: Math.floor(n) }))
    .filter((b) => b.p && b.n > 0 && b.n <= 100);
  const km = Math.floor(d.km);
  if (!baris.length || km < 1 || km > 10) return { gagal: "Pesanan tidak sah." };
  const hpp = baris.reduce((a, b) => a + b.p.harga * b.n, 0);
  const ongkir = 8000 + Math.max(0, km - 3) * 2000;
  const komisi = Math.round(hpp * 0.07);
  const toko = [...new Set(baris.map((b) => b.p.toko))];
  const supabase = await supabaseServer();
  const { error } = await supabase.from("pesanan").insert({
    nama: d.nama.trim(), whatsapp: d.wa.replace(/\D/g, ""), alamat: d.alamat.trim(),
    toko: toko.length > 1 ? `${toko.length} toko` : toko[0], barang: baris.map((b) => `${b.n} x ${b.p.nama} (${b.p.toko})`).join(", "),
    jarak_km: km, hpp, ongkir, komisi, total: hpp + ongkir + komisi,
  });
  return error ? { gagal: "Pesanan belum tersimpan. Periksa isian, lalu coba lagi." } : { gagal: "" };
}
