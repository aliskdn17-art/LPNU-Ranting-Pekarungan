import "./globals.css";
export const metadata = { title: "LPNU Ranting Pekarungan", description: "Pasar UMKM LPNU Ranting Pekarungan" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="id"><body><main>
    <img className="logo" src="/logo.png" alt="Logo LP-NU" />
    <h1 className="nama">LPNU Ranting Pekarungan</h1>
    {children}
  </main></body></html>);
}
