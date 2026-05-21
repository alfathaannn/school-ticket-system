import { updateSession } from "@/lib/supabase/middleware";

/**
 * Proxy — Konvensi Baru Next.js 16 (Menggantikan Middleware)
 *
 * Di Next.js 16+, file src/middleware.js didepresiasi dan digantikan dengan src/proxy.js.
 * Berfungsi sebagai gerbang pengaman (route protection) di tingkat server sebelum halaman diakses.
 */
export async function proxy(request) {
  return await updateSession(request);
}

/**
 * Config matcher — halaman mana yang di-filter oleh proxy
 */
export const config = {
  matcher: [
    /*
     * Match semua path kecuali static files, images, favicon, dan assets gambar
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
