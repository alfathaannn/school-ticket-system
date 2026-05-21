"use client";

/**
 * Halaman Login
 *
 * "use client" di baris pertama → ini CLIENT COMPONENT
 *
 * Kenapa harus "use client"?
 * → Halaman ini punya interaksi user (form submit, useState, dll)
 * → Server Components TIDAK BISA handle event (onClick, onSubmit)
 * → Jadi kita tandai sebagai Client Component
 *
 * FLOW:
 * 1. User isi email + password
 * 2. Klik Submit → panggil supabase.auth.signInWithPassword()
 * 3. Supabase cek credential → kalau cocok → kirim session cookie
 * 4. Redirect ke /dashboard
 * 5. Middleware di /dashboard cek role → redirect ke /tickets atau /admin/tickets
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import Swal from "sweetalert2";

export default function LoginPage() {
  // State untuk menyimpan value form
  // useState → "ingatan" React. Setiap kali state berubah, halaman re-render.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // useRouter → untuk navigasi programmatic (redirect lewat kode)
  const router = useRouter();

  /**
   * Handle Login — dipanggil saat form di-submit
   *
   * async/await → karena signInWithPassword() menghubungi Supabase server (perlu waktu)
   */
  async function handleLogin(e) {
    // preventDefault → mencegah browser reload halaman saat form di-submit
    // Tanpa ini, browser akan reload dan state hilang
    e.preventDefault();

    setLoading(true);

    // Buat koneksi ke Supabase
    const supabase = createClient();

    // Coba login dengan email + password
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Login gagal → tampilkan pesan error pakai SweetAlert2
      // SweetAlert2 jauh lebih cantik daripada alert() bawaan browser
      Swal.fire({
        icon: "error",
        title: "Login Gagal",
        text: error.message,
        confirmButtonColor: "var(--accent)",
        background: "#16161f",
        color: "#f0f0f5",
      });
      setLoading(false);
      return;
    }

    // Login berhasil!
    Swal.fire({
      icon: "success",
      title: "Login Berhasil!",
      text: "Mengalihkan ke dashboard...",
      timer: 1500, // Otomatis tutup setelah 1.5 detik
      showConfirmButton: false,
      background: "#16161f",
      color: "#f0f0f5",
    });

    // Redirect ke /dashboard setelah delay supaya user bisa baca pesan sukses
    // router.refresh() memastikan middleware berjalan ulang dengan session baru
    setTimeout(() => {
      router.refresh();
      router.push("/dashboard");
    }, 1500);
  }

  return (
    <main className="relative flex flex-1 items-center justify-center min-h-screen overflow-hidden">
      {/* Background decorations — sama seperti landing page */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute rounded-full blur-3xl opacity-15"
          style={{
            width: "400px",
            height: "400px",
            top: "-8%",
            right: "-5%",
            background:
              "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute rounded-full blur-3xl opacity-10"
          style={{
            width: "300px",
            height: "300px",
            bottom: "10%",
            left: "-5%",
            background:
              "radial-gradient(circle, #4f46e5 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Login Card */}
      <div
        className="relative z-10 w-full max-w-lg px-6 animate-fadeIn"
      >
        <div
          className="card p-8 sm:p-10"
          style={{ background: "var(--background-card)" }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <Link
              href="/"
              className="inline-block mb-4 text-sm transition-colors hover:text-accent"
              style={{ color: "var(--foreground-muted)" }}
            >
              ← Kembali
            </Link>
            <h1 className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>
              Masuk ke Sistem
            </h1>
            <p className="mt-2 text-sm" style={{ color: "var(--foreground-secondary)" }}>
              Gunakan akun yang sudah terdaftar
            </p>
          </div>

          {/* 
            FORM LOGIN
            
            onSubmit={handleLogin} → saat form di-submit, panggil fungsi handleLogin
            
            Kenapa pakai <form> dan bukan cuma <div> + onClick?
            → <form> mendukung submit dengan tombol Enter (keyboard)
            → Lebih accessible (screen reader mengerti ini form)
            → Best practice HTML semantics
          */}
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            {/* Email Field */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="email"
                className="text-sm font-medium"
                style={{ color: "var(--foreground-secondary)" }}
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="contoh@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field"
              />
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="password"
                className="text-sm font-medium"
                style={{ color: "var(--foreground-secondary)" }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input-field"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 w-full"
              style={{
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? (
                <>
                  {/* Loading spinner — SVG lingkaran yang berputar */}
                  <svg
                    className="h-5 w-5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Memproses...
                </>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          {/* Info akun test */}
          <div
            className="mt-8 rounded-lg p-4 text-xs"
            style={{
              background: "var(--accent-subtle)",
              border: "1px solid var(--border)",
              color: "var(--foreground-secondary)",
            }}
          >
            <p className="font-semibold uppercase mb-2" style={{ color: "var(--foreground)" }}>
              Account Demo
            </p>
            <div className="space-y-1">
              <p>
                <span className="font-medium">Teacher:</span> teacher@test.com / teacher123
              </p>
              <p>
                <span className="font-medium">Admin:</span> admin@test.com / admin123
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
