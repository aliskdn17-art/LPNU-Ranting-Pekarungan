"use client";
import { useEffect, useState } from "react";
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
  const [tersimpan, setTersimpan] = useState(false);
  const [sukses, setSukses] = useState("");

  // Data pembeli diingat di HP/browser ini saja.
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem("pembeli") ?? "null");
      if (d?.nama && d?.wa && d?.alamat) { setNama(d.nama); setWa(d.wa); setAlamat(d.alamat); setKm(d.km || 3); setTersimpan(true); }
    } catch {}
  }, []);

  const baris = Object.entries(isi).map(([i, n]) => ({ ...produk[+i], i: +i, n }));
  const hpp = baris.reduce((a, b) => a + b.harga * b.n, 0);
  const ongkir = 8000 + Math.max(0, km - 3) * 2000;
  const komisi = Math.round(hpp * 0.07);
  const total = hpp + ongkir + komisi;

  function ubah(i: number, d: number) {
    setSukses("");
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
    try { localStorage.setItem("pembeli", JSON.stringify({ nama, wa, alamat, km })); } catch {}
    const teks = ["Pesanan baru LPNU Ranting Pekarungan", ...baris.map((x) => `${x.n} x ${x.nama} (${x.toko})`), `Total: ${rp(total)}`, `Nama: ${nama}`, `WA: ${wa}`, `Alamat: ${alamat}`].join("\n");
    setSukses(`https://wa.me/${nomorWA}?text=${encodeURIComponent(teks)}`);
    setTersimpan(true);
    setPesan("");
    setIsi({});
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
    {sukses && (<div role="status">
      <p><b>Pesanan sudah diterima.</b></p>
      <a className="tombol garis" href={sukses}>Beri tahu lewat WhatsApp</a>
    </div>)}
    {baris.length > 0 && (<>
      <h2>Pesanan Anda</h2>
      {tersimpan ? (<>
        <p>Dikirim ke: <b>{nama}</b> ({wa})<br />{alamat}, {km} km</p>
        <button className="garis" onClick={() => setTersimpan(false)}>Ubah data pengiriman</button>
      </>) : (<>
        <input placeholder="Nama Anda" aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />
        <input placeholder="Nomor WhatsApp Anda" aria-label="Nomor WhatsApp" inputMode="numeric" value={wa} onChange={(e) => setWa(e.target.value)} />
        <input placeholder="Alamat antar" aria-label="Alamat" value={alamat} onChange={(e) => setAlamat(e.target.value)} />
        <label>Jarak antar: {km} km
          <input type="range" min={1} max={10} value={km} onChange={(e) => setKm(+e.target.value)} />
        </label>
      </>)}
      <p>Harga barang {rp(hpp)}<br />Ongkir {rp(ongkir)}<br />Komisi penjualan {rp(komisi)}<br /><b>Total {rp(total)}</b></p>
      <button onClick={kirim} disabled={kirimLagi}>{kirimLagi ? "Menyimpan..." : "Pesan"}</button>
      <p role="status">{pesan}</p>
    </>)}
  </>);
}
