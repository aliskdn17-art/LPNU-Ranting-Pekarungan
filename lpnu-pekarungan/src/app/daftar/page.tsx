import Link from "next/link";
import { daftar } from "../aksi";
export default async function Daftar({ searchParams }: { searchParams: Promise<{ pesan?: string; peran?: string }> }) {
  const { pesan, peran } = await searchParams;
  return (<>
    <h2>Buat akun</h2>
    {pesan && <p role="status">{pesan}</p>}
    <form action={daftar}>
      <select name="peran" aria-label="Daftar sebagai" defaultValue={peran === "kurir" ? "kurir" : "umkm"}>
        <option value="umkm">Pemilik UMKM</option><option value="kurir">Kurir</option>
      </select>
      <input name="nama" placeholder="Nama" aria-label="Nama" required />
      <input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input name="sandi" type="password" minLength={8} placeholder="Kata sandi (min. 8)" aria-label="Kata sandi" required />
      <button>Daftar</button>
    </form>
    <p>Sudah punya akun? <Link href="/masuk">Masuk</Link></p>
  </>);
}
