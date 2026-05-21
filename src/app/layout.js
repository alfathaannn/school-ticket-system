import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

/**
 * Font Setup — Geist dari Vercel
 * 
 * Kenapa pakai next/font/google?
 * → Font di-download saat build, BUKAN dari CDN saat user buka halaman
 * → Lebih cepat loading, tidak ada "flash of unstyled text"
 * → Google Fonts tanpa mengirim data ke Google (privacy-friendly)
 * 
 * `variable` artinya font disimpan sebagai CSS variable (--font-geist-sans)
 * sehingga bisa kita pakai di CSS manapun.
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Metadata — informasi halaman untuk SEO dan browser tab
 * 
 * Ini tampil di:
 * - Tab browser (title)
 * - Google search results (title + description)
 * - Share link di WhatsApp/Twitter (title + description)
 */
export const metadata = {
  title: "School Ticket System",
  description:
    "Sistem manajemen tiket internal sekolah — laporkan masalah, pantau progres.",
};

/**
 * RootLayout — "bungkus" untuk SEMUA halaman
 * 
 * Setiap halaman di app kita akan di-render DIDALAM layout ini.
 * Artinya:
 *   <html>
 *     <body>
 *       {children} ← ini halaman yang sedang dibuka (/login, /tickets, dll)
 *     </body>
 *   </html>
 * 
 * `lang="en"` → penting untuk accessibility (screen reader tahu bahasa halaman)
 * `antialiased` → font terlihat lebih halus di layar
 */
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
