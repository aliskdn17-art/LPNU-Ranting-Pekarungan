import Link from "next/link";
import { judul, catatan } from "@/lib/isi";
import Belanja from "./belanja";
export default function Beranda() {
  return (<>
    <h2>{judul}</h2>
    <p>{catatan}</p>
    <Belanja />
    <h2>Ingin bergabung?</h2>
    <Link className="tombol" href="/daftar?peran=umkm">Daftar UMKM</Link>
    <Link className="tombol garis" href="/daftar?peran=kurir">Daftar Kurir</Link>
    <p style={{ marginTop: 16, textAlign: "center" }}>Sudah terdaftar? <Link href="/masuk">Masuk</Link></p>
  </>);
}
