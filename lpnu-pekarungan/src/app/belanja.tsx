"use client";
import { useState } from "react";
import { produk, nomorWA } from "@/lib/isi";
import { simpanPesanan } from "./pesanan";

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function Belanja() {
  const [isi, setIsi] = useState<Record<number, number>>({});
  const [km, setKm] = useState(3);
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [pesan, setPesan] = useState("");
  const [wa, setWa] = useState("");
  const [kirimLagi, setKirim] = useState(false);

  const baris = Object.entries(isi).map(([i, n]) => ({ ...produk[+i], i: +i, n }));
  const hpp = baris.reduce((a, b) => a + b.harga * b.n, 0);
  const ongkir = 8000 + Math.max(0, km - 3) * 2000;
  const komisi = Math.round(hpp * 0.07);
  const total = hpp + ongkir + komisi;

  function ubah(i: number, d: number) {
    const lain = baris.find((b) => b.toko !== produk[i].toko);
    if (d > 0 && lain) return setPesan(`Satu pesanan untuk satu toko. Selesaikan dulu pesanan ${lain.toko}.`);
    setPesan("");
    setIsi((lama) => {
      const baru = { ...lama, [i]: (lama[i] ?? 0) + d };
      if (baru[i] <= 0) delete baru[i];
      return baru;
    });
  }

  async function kirim() {
    if (!nama.trim() || !alamat.trim()) return setPesan("Isi nama dan alamat dulu.");
    if (wa.replace(/\D/g, "").length < 9) return setPesan("Isi nomor WhatsApp Anda.");
    setKirim(true);
    const hasil = await simpanPesanan({ isi, km, nama, wa, alamat });
    setKirim(false);
    if (hasil.gagal) return setPesan(hasil.gagal);
    const teks = [
      "Pesanan LPNU Ranting Pekarungan",
      ...baris.map((b) => `${b.n} x ${b.nama} (${b.toko})`),
      `Harga barang: ${rp(hpp)}`,
      `Ongkir ${km} km: ${rp(ongkir)}`,
      `Komisi penjualan: ${rp(komisi)}`,
      `Total: ${rp(total)}`,
      `Nama: ${nama}`,
      `Alamat: ${alamat}`,
    ].join("\n");
    window.location.href = `https://wa.me/${nomorWA}?text=${encodeURIComponent(teks)}`;
  }

  return (<>
    {produk.map((p, i) => (
      <div className="produk" key={p.nama}>
        <span className="ikon" aria-hidden="true">{p.ikon}</span>
        <div className="info"><b>{p.nama}</b><br />{p.toko}<br />{rp(p.harga)}</div>
        {isi[i] ? (
          <div className="jumlah">
            <button onClick={() => ubah(i, -1)} aria-label="Kurangi">−</button>{isi[i]}
            <button onClick={() => ubah(i, 1)} aria-label="Tambah">+</button>
          </div>
        ) : <button className="pilih" onClick={() => ubah(i, 1)}>Pilih</button>}
      </div>
    ))}
    <p role="status">{pesan}</p>
    {baris.length > 0 && (<>
      <h2>Pesanan Anda</h2>
      <label>Jarak antar: {km} km
        <input type="range" min={1} max={10} value={km} onChange={(e) => setKm(+e.target.value)} />
      </label>
      <p>Harga barang {rp(hpp)}<br />Ongkir {rp(ongkir)}<br />Komisi penjualan {rp(komisi)}<br /><b>Total {rp(total)}</b></p>
      <input placeholder="Nama Anda" aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />
      <input placeholder="Nomor WhatsApp Anda" aria-label="Nomor WhatsApp" inputMode="numeric" value={wa} onChange={(e) => setWa(e.target.value)} />
      <input placeholder="Alamat antar" aria-label="Alamat" value={alamat} onChange={(e) => setAlamat(e.target.value)} />
      <button onClick={kirim} disabled={kirimLagi}>{kirimLagi ? "Menyimpan..." : "Pesan lewat WhatsApp"}</button>
      <p role="status">{pesan}</p>
    </>)}
  </>);
}
