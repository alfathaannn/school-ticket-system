import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Dashboard Page — "Persimpangan Jalan"
 *
 * Halaman ini TIDAK punya UI sendiri. Tugasnya cuma:
 * 1. Cek siapa yang login
 * 2. Ambil role-nya dari database
 * 3. Redirect ke halaman yang sesuai
 *
 * Ini adalah SERVER COMPONENT (tidak ada "use client").
 *
 * Kenapa Server Component?
 * → Kita butuh akses ke database (query profiles)
 * → Server Component bisa langsung query tanpa API route
 * → Lebih aman: kode ini TIDAK pernah dikirim ke browser
 * → User tidak bisa lihat logic redirect kita
 *
 * Kenapa buat halaman ini (bukan redirect langsung dari login)?
 * → Single Responsibility: login page HANYA handle login
 * → Dashboard handle routing berdasarkan role
 * → Kalau nanti ada perubahan routing logic, cukup ubah di sini
 */
export default async function DashboardPage() {
  const supabase = await createClient();

  // Ambil user yang sedang login
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Kalau tidak ada user → redirect ke login (seharusnya sudah di-handle middleware)
  if (!user) {
    redirect("/login");
  }

  // Ambil profile (role) dari database
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  // Redirect berdasarkan role
  if (profile?.role === "admin") {
    redirect("/admin/tickets");
  } else {
    redirect("/tickets");
  }
}
