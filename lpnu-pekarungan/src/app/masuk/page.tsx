import Link from "next/link";
import { masuk } from "../aksi";
export default async function Masuk({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const { pesan } = await searchParams;
  return (<>
    <h2>Masuk</h2>
    {pesan && <p role="status">{pesan}</p>}
    <form action={masuk}>
      <input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input name="sandi" type="password" placeholder="Kata sandi" aria-label="Kata sandi" required />
      <button>Masuk</button>
    </form>
    <p>Belum punya akun? <Link href="/daftar">Daftar</Link></p>
  </>);
}
