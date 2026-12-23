import { notFound, redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import { keluar } from "../aksi";

const judul: Record<string, string> = { pembeli: "Belanja", umkm: "Dashboard UMKM", kurir: "Dashboard Kurir", admin: "Super Admin" };

export default async function Dashboard({ params }: { params: Promise<{ peran: string }> }) {
  const { peran } = await params;
  if (!Object.hasOwn(judul, peran)) notFound();
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");
  const { data: p } = await supabase.from("profiles").select("nama, peran, status").eq("id", user.id).single();
  if (!p) redirect("/masuk?pesan=Profil%20belum%20ada");
  if (p.peran !== peran) redirect(`/${p.peran}`);
  return (<>
    <h2>{judul[peran]}</h2>
    <p>Halo, {p.nama}.</p>
    <p>{p.status === "disetujui" ? "Akun aktif. Fitur menyusul di modul berikutnya." : p.status === "ditolak" ? "Pendaftaran belum disetujui." : "Menunggu verifikasi admin."}</p>
    <form action={keluar}><button className="garis">Keluar</button></form>
  </>);
}
