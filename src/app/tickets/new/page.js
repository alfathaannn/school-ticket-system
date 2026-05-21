"use client";

/**
 * Halaman Form Buat Tiket Baru
 * 
 * "use client" diaktifkan karena halaman ini memanipulasi local state (useState),
 * meng-handle event submit form, dan memicu notifikasi SweetAlert2.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Swal from "sweetalert2";

export default function NewTicketPage() {
  const router = useRouter();

  // 1. State management untuk field formulir
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("low"); // Default ke 'low'
  const [loading, setLoading] = useState(false);

  /**
   * Mengirim data form ke API Route
   */
  async function handleSubmit(e) {
    e.preventDefault(); // Mencegah reload halaman secara default

    // Validasi Client-side dasar (Double safety)
    if (!title.trim() || !description.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Validasi Gagal",
        text: "Semua kolom input wajib diisi!",
        confirmButtonColor: "var(--accent)",
        background: "#16161f",
        color: "#f0f0f5",
      });
      return;
    }

    setLoading(true);

    try {
      // Panggil API Route POST /api/tickets yang baru kita buat
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          priority,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Terjadi kesalahan saat membuat tiket.");
      }

      // Tampilkan notifikasi sukses yang cantik
      Swal.fire({
        icon: "success",
        title: "Tiket Terkirim!",
        text: "Laporan kamu berhasil masuk ke sistem.",
        timer: 2000,
        showConfirmButton: false,
        background: "#16161f",
        color: "#f0f0f5",
      });

      // Redirect kembali ke halaman list tiket Guru
      setTimeout(() => {
        router.push("/tickets");
        router.refresh(); // Supaya halaman list tiket mengambil data terbaru
      }, 2000);

    } catch (err) {
      console.error("Submit Ticket Error:", err);
      Swal.fire({
        icon: "error",
        title: "Gagal Kirim Tiket",
        text: err.message,
        confirmButtonColor: "var(--accent)",
        background: "#16161f",
        color: "#f0f0f5",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex flex-1 items-center justify-center min-h-screen p-6 overflow-hidden">
      {/* Background decorations - consistent with login design */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute rounded-full blur-3xl opacity-10"
          style={{
            width: "400px",
            height: "400px",
            top: "-10%",
            left: "-5%",
            background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute rounded-full blur-3xl opacity-10"
          style={{
            width: "300px",
            height: "300px",
            bottom: "-5%",
            right: "-5%",
            background: "radial-gradient(circle, #4f46e5 0%, transparent 70%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-lg animate-fadeIn">
        {/* Tombol Back */}
        <div className="mb-6">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 text-sm transition-colors hover:text-[var(--accent)]"
            style={{ color: "var(--foreground-secondary)" }}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali ke Daftar Tiket
          </Link>
        </div>

        {/* Card Form */}
        <div className="card p-8 sm:p-10" style={{ background: "var(--background-card)" }}>
          <div className="mb-6">
            <h1 className="text-2xl font-bold uppercase" style={{ color: "var(--foreground)" }}>
              Buat Tiket Baru
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--foreground-secondary)" }}>
              Laporkan masalah teknis atau fasilitas sekolah di sini.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Input: Title */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="title"
                className="text-sm font-semibold"
                style={{ color: "var(--foreground-secondary)" }}
              >
                Judul Laporan <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                maxLength={100}
                placeholder="Masukan Judul Laporan.."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={loading}
                className="input-field"
              />
            </div>

            {/* Input: Description */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="description"
                className="text-sm font-semibold"
                style={{ color: "var(--foreground-secondary)" }}
              >
                Deskripsi Detail Masalah <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                rows={4}
                maxLength={500}
                placeholder="Masukan Deskripsi Laporan.."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                disabled={loading}
                className="input-field resize-none"
              />
            </div>

            {/* Input: Priority */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="priority"
                className="text-sm font-semibold"
                style={{ color: "var(--foreground-secondary)" }}
              >
                Tingkat Prioritas <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <select
                  id="priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  disabled={loading}
                  className="input-field cursor-pointer appearance-none w-full"
                  style={{
                    color: priority === "low" ? "var(--priority-low)" : 
                           priority === "medium" ? "var(--priority-medium)" : "var(--priority-high)"
                  }}
                >
                  <option value="low" style={{ color: "var(--priority-low)", background: "var(--background-card)" }}>
                    🟢 Low (Rendah - Tidak mendesak)
                  </option>
                  <option value="medium" style={{ color: "var(--priority-medium)", background: "var(--background-card)" }}>
                    🟡 Medium (Sedang - Butuh perhatian segera)
                  </option>
                  <option value="high" style={{ color: "var(--priority-high)", background: "var(--background-card)" }}>
                    🔴 High (Tinggi - Sangat mendesak / mengganggu kelas)
                  </option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--foreground-secondary)] transition-transform duration-200 group-focus-within:rotate-180">
                  <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor">
                    <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Submit & Cancel Buttons */}
            <div className="flex items-center justify-end gap-3 mt-4">
              <Link
                href="/tickets"
                className={`btn-secondary text-center flex-1 sm:flex-initial ${loading ? 'pointer-events-none opacity-50' : ''}`}
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 sm:flex-initial"
                style={{
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Mengirim...
                  </>
                ) : (
                  "Kirim Laporan"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
