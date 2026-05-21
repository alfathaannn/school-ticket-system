import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase Browser Client
 *
 * Digunakan di komponen yang punya "use client" (client components).
 * Contoh: halaman login, form buat tiket, tombol logout, dll.
 *
 * Kenapa pakai createBrowserClient (bukan createClient biasa)?
 * → createBrowserClient dari @supabase/ssr otomatis menyimpan
 *   session di COOKIE (bukan localStorage).
 * → Ini PENTING karena middleware Next.js berjalan di server
 *   dan tidak bisa akses localStorage. Cookie bisa diakses di mana saja.
 *
 * Variabel NEXT_PUBLIC_ bisa diakses di browser karena Next.js
 * secara otomatis meng-expose variabel dengan prefix ini ke client-side.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
