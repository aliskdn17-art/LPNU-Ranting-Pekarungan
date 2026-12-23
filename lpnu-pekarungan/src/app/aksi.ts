"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

const isi = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const pesan = (hal: string, teks: string): never => redirect(`${hal}?pesan=${encodeURIComponent(teks)}`);

export async function daftar(f: FormData) {
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signUp({
    email: isi(f, "email"),
    password: String(f.get("sandi")),
    options: { data: { nama: isi(f, "nama"), peran: isi(f, "peran") } },
  });
  if (error) pesan("/daftar", "Pendaftaran gagal. Periksa email dan kata sandi.");
  pesan("/masuk", "Akun dibuat. Jika diminta, buka email untuk konfirmasi, lalu masuk.");
}

export async function masuk(f: FormData) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email: isi(f, "email"), password: String(f.get("sandi")) });
  if (error) pesan("/masuk", "Email atau kata sandi salah, atau email belum dikonfirmasi.");
  const { data: p } = await supabase.from("profiles").select("peran").eq("id", data.user!.id).single();
  redirect(`/${p?.peran ?? "pembeli"}`);
}

export async function keluar() {
  await (await supabaseServer()).auth.signOut();
  redirect("/masuk");
}
