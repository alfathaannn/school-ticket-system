import Link from "next/link";

/**
 * Landing Page — Halaman pertama yang dilihat user
 *
 * DESAIN:
 * - Full screen, centered (flexbox), dark background
 * - Nama aplikasi besar di tengah
 * - Subtitle kecil menjelaskan fungsi app
 * - Tombol "Login" yang menonjol
 * - Ada dekorasi gradient blur di background (ornamen visual)
 *
 * KENAPA pakai Link dari next/link (bukan <a href>)?
 * → Link dari Next.js melakukan "client-side navigation"
 * → Artinya halaman tidak reload penuh, hanya bagian yang berubah yang di-update
 * → Lebih cepat dan smooth dibanding <a href> biasa
 */
export default function HomePage() {
  return (
    <main className="relative flex flex-1 items-center justify-center min-h-screen overflow-hidden">
      {/* ================================================
          BACKGROUND DECORATIONS
          
          Ini adalah lingkaran blur yang memberi efek "glow" 
          di background. Murni dekorasi, tidak ada fungsi.
          
          - `absolute` → posisi bebas di layar, tidak ikut flow layout
          - `rounded-full` → bentuk lingkaran
          - `blur-3xl` → blur besar supaya terlihat seperti cahaya lembut
          - `opacity-20` → transparan 80%, supaya tidak mengganggu konten
          - `pointer-events-none` → tidak bisa di-klik (biar tidak ganggu UX)
          ================================================ */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Glow atas-kiri — warna accent (biru keunguan) */}
        <div
          className="absolute rounded-full blur-3xl opacity-20"
          style={{
            width: "500px",
            height: "500px",
            top: "-10%",
            left: "-5%",
            background:
              "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
          }}
        />
        {/* Glow bawah-kanan — warna lebih gelap */}
        <div
          className="absolute rounded-full blur-3xl opacity-10"
          style={{
            width: "400px",
            height: "400px",
            bottom: "-5%",
            right: "-5%",
            background:
              "radial-gradient(circle, #4f46e5 0%, transparent 70%)",
          }}
        />
      </div>

      {/* ================================================
          MAIN CONTENT — konten yang ditampilkan di tengah layar
          
          `relative z-10` → supaya konten tampil DI ATAS glow background
          `text-center` → semua teks rata tengah
          `animate-fadeIn` → animasi muncul perlahan dari bawah
          ================================================ */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Icon / Logo kecil */}
        {/* <div
          className="animate-fadeIn mb-6 flex h-16 w-16 items-center justify-center rounded-2xl animate-float"
          style={{
            background: "var(--accent-subtle)",
            border: "1px solid var(--border)",
          }}
        >
          <span className="text-3xl">🎓</span>
        </div> */}

        {/* Nama Aplikasi */}
        <h1
          className="flex animate-fadeIn text-4xl font-bold uppercase tracking-tight sm:text-5xl md:text-6xl"
          style={{ color: "var(--foreground)" }}
        >
          Ticket
          <span className="block" style={{ color: "var(--accent)" }}>
            System
          </span>
        </h1>

        {/* Subtitle — jelaskan fungsi app dalam 1 kalimat */}
        <p
          className="animate-fadeIn-delay mt-5 max-w-md text-base sm:text-lg"
          style={{ color: "var(--foreground-secondary)" }}
        >
          Kelola laporan dan permintaan sekolah dengan mudah. Satu platform
          untuk guru dan admin.
        </p>

        {/* Tombol Login */}
        <div className="animate-fadeIn-delay-2 mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className="btn-primary text-base px-10 py-3.5">
            Masuk ke Sistem
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>
        </div>

        {/* Keterangan kecil di bawah */}
        <p
          className="animate-fadeIn-delay-2 mt-8 text-xs"
          style={{ color: "var(--foreground-muted)" }}
        >
          Technical Test Junior Full Stack Developer - Millenia World School
        </p>
      </div>

      {/* ================================================
          BOTTOM GRID PATTERN — garis-garis halus di bawah layar
          Memberikan kesan "teknologi" dan depth pada design
          ================================================ */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-48 opacity-5"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--foreground) 1px, transparent 1px), linear-gradient(to top, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "linear-gradient(to top, white, transparent)",
          WebkitMaskImage: "linear-gradient(to top, white, transparent)",
        }}
      />
    </main>
  );
}
