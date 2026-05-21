import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Supabase Server Client
 *
 * Digunakan di:
 * - Server Components (halaman tanpa "use client")
 * - API Routes (route.js)
 *
 * Bedanya dengan browser client:
 * - Browser client akses cookie lewat document.cookie (browser API)
 * - Server client akses cookie lewat next/headers (server API)
 *
 * Kenapa async?
 * → cookies() di Next.js App Router adalah async function
 *   (sejak Next.js 15+, untuk mendukung streaming/partial rendering)
 *
 * try-catch di setAll:
 * → Di Server Components, kita TIDAK BISA menulis cookie (read-only)
 * → Tapi di Route Handlers (API), kita BISA menulis cookie
 * → try-catch memastikan kode tidak error di Server Components
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Bisa diabaikan kalau dipanggil dari Server Component
            // (Server Component tidak bisa set cookie, hanya bisa baca)
          }
        },
      },
    }
  );
}
