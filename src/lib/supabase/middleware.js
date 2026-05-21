import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

/**
 * Supabase Middleware Helper
 *
 * File ini melakukan 2 hal:
 *
 * 1. REFRESH SESSION
 *    → Supabase session punya expiry (default 1 jam)
 *    → Middleware berjalan di SETIAP request
 *    → Jadi ini tempat terbaik untuk refresh session yang akan expired
 *    → Tanpa ini, user tiba-tiba "dikeluarkan" setelah 1 jam
 *
 * 2. ROUTE PROTECTION
 *    → Cek apakah user sudah login
 *    → Cek apakah role-nya sesuai dengan halaman yang diakses
 *    → Redirect kalau tidak sesuai
 *
 * Kenapa cookie handling-nya lebih rumit di middleware?
 * → Middleware ada di "tengah-tengah" antara request dan response
 * → Kita perlu membaca cookie dari REQUEST yang masuk
 * → Dan menulis cookie ke RESPONSE yang keluar
 * → Ini seperti satpam yang cek KTP masuk, lalu stempel KTP keluar
 */
export async function updateSession(request) {
  // Buat response default (lanjutkan ke halaman yang diminta)
  let supabaseResponse = NextResponse.next({ request });

  // Buat Supabase client khusus middleware
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          // Baca semua cookie dari request yang masuk
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Tulis cookie ke request (untuk downstream)
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          // Buat response baru dengan cookie yang sudah di-update
          supabaseResponse = NextResponse.next({ request });
          // Tulis cookie ke response (untuk browser)
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // ============================================================
  // REFRESH SESSION
  //
  // getUser() melakukan 2 hal:
  // 1. Membaca session dari cookie
  // 2. Kalau session hampir expired → refresh token otomatis
  //
  // PENTING: Jangan pakai getSession() untuk auth check!
  // getSession() hanya membaca data LOKAL tanpa verifikasi.
  // getUser() menghubungi server Supabase untuk memastikan
  // session benar-benar valid (lebih aman).
  // ============================================================
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // ============================================================
  // ROUTE PROTECTION RULES
  //
  // Aturan:
  // 1. "/" dan "/login" → boleh diakses tanpa login
  // 2. Kalau sudah login dan buka "/login" → redirect ke /dashboard
  // 3. Kalau belum login dan buka halaman protected → redirect ke /login
  // 4. /tickets dan /tickets/new → hanya teacher
  // 5. /admin/* → hanya admin
  // ============================================================

  // Halaman publik (tidak perlu login)
  const publicPaths = ["/", "/login"];
  const isPublicPath = publicPaths.includes(pathname);

  // Kalau sudah login dan mencoba buka /login → redirect ke dashboard
  if (user && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // Kalau belum login dan mencoba buka halaman protected → redirect ke login
  if (!user && !isPublicPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // ============================================================
  // ROLE-BASED PROTECTION
  //
  // Untuk cek role, kita query tabel profiles.
  // Kenapa tidak simpan role di cookie saja?
  // → Cookie bisa dimanipulasi oleh user (kurang aman)
  // → Query database memastikan role SELALU akurat
  // → Untuk app kecil (2 user), overhead-nya minimal
  // ============================================================
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    // Fallback ke "teacher" jika role tidak ditemukan untuk mencegah infinite redirect loop
    const role = profile?.role || "teacher";

    // Teacher mencoba akses halaman admin → redirect ke /tickets
    if (pathname.startsWith("/admin") && role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/tickets";
      const redirectResponse = NextResponse.redirect(url);
      
      // Harus copy cookies dari supabaseResponse agar session tidak out-of-sync
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie.name, cookie.value, cookie.options);
      });
      return redirectResponse;
    }

    // Admin mencoba akses halaman teacher → redirect ke /admin/tickets
    if (
      (pathname.startsWith("/tickets")) &&
      role !== "teacher"
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/tickets";
      const redirectResponse = NextResponse.redirect(url);
      
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie.name, cookie.value, cookie.options);
      });
      return redirectResponse;
    }
  }

  return supabaseResponse;
}
