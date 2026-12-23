import Link from "next/link";
import { judul, catatan, produk } from "@/lib/isi";
export default function Beranda() {
  return (<>
    <h2>{judul}</h2>
    <p>{catatan}</p>
    {produk.map((p) => (
      <div className="produk" key={p.nama}>
        <span className="ikon" aria-hidden="true">{p.ikon}</span>
        <div><b>{p.nama}</b><br />{p.toko}<br />Rp{p.harga.toLocaleString("id-ID")}</div>
      </div>
    ))}
    <h2>Ingin bergabung?</h2>
    <Link className="tombol" href="/daftar?peran=umkm">Daftar UMKM</Link>
    <Link className="tombol garis" href="/daftar?peran=kurir">Daftar Kurir</Link>
    <p style={{ marginTop: 16, textAlign: "center" }}>Sudah terdaftar? <Link href="/masuk">Masuk</Link></p>
  </>);
}
