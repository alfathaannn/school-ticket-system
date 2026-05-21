"use client";

/**
 * Halaman List Tiket (Admin View)
 * 
 * Halaman ini memuat SELURUH tiket dari semua guru di sekolah.
 * Dilengkapi dengan Datatable lengkap:
 * - Search bar (judul/deskripsi/nama guru pembuat)
 * - Filter status & prioritas
 * - Pagination interaktif
 * - Tampilan kolom "Dibuat Oleh" (nama guru + email)
 */

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PriorityBadge, StatusBadge } from "@/components/Badges";
import Swal from "sweetalert2";

export default function AdminTicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState("");

  // State untuk Datatable (Search, Filter, Pagination)
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Batasan jumlah data per halaman table

  /**
   * Fungsi fetch data tiket dari API Route GET /api/tickets
   */
  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/tickets");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal memuat data tiket.");
      }

      setTickets(data.tickets || []);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Gagal Load Data",
        text: err.message,
        confirmButtonColor: "var(--accent)",
        background: "#16161f",
        color: "#f0f0f5",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Ambil info profile admin saat halaman di-load
   */
  useEffect(() => {
    async function loadAdmin() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single();

        setAdminName(profile?.full_name || user.email);
      }
    }
    loadAdmin();
    fetchTickets();
  }, [fetchTickets]);

  /**
   * Fungsi Logout
   */
  async function handleLogout() {
    const result = await Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Anda akan keluar dari sesi admin.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "var(--accent)",
      cancelButtonColor: "var(--foreground-muted)",
      confirmButtonText: "Ya, Keluar",
      cancelButtonText: "Batal",
      background: "#16161f",
      color: "#f0f0f5",
    });

    if (result.isConfirmed) {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.refresh();
      router.push("/login");
    }
  }

  // State tambahan untuk melacak ID tiket mana saja yang sedang di-update statusnya
  const [updatingIds, setUpdatingIds] = useState(new Set());

  // State untuk modal detail tiket
  const [selectedTicket, setSelectedTicket] = useState(null);

  /**
   * Fungsi untuk mengubah status tiket via API Route PATCH
   */
  async function handleStatusChange(ticketId, newStatus) {
    // 1. Masukkan ticketId ke set loading
    setUpdatingIds((prev) => {
      const next = new Set(prev);
      next.add(ticketId);
      return next;
    });

    try {
      // 2. Tembak endpoint API PATCH
      const response = await fetch(`/api/tickets/${ticketId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal mengubah status tiket.");
      }

      // 3. Update status tiket secara lokal di state frontend agar UI langsung berubah (Optimistic Update)
      setTickets((prevTickets) =>
        prevTickets.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
      );

      // Tampilkan toast notifikasi sukses kecil di kanan atas (tidak mengganggu)
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Status Diperbarui",
        showConfirmButton: false,
        timer: 2000,
        background: "#16161f",
        color: "#f0f0f5",
      });

    } catch (err) {
      console.error("Change status error:", err);
      Swal.fire({
        icon: "error",
        title: "Gagal Update",
        text: err.message,
        confirmButtonColor: "var(--accent)",
        background: "#16161f",
        color: "#f0f0f5",
      });
    } finally {
      // 4. Hapus ticketId dari set loading
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(ticketId);
        return next;
      });
    }
  }

  // ==========================================
  // LOGIC DATATABLE (SEARCH & FILTER)
  // ==========================================
  const filteredTickets = tickets.filter((ticket) => {
    // 1. Filter Search (Judul, Deskripsi, atau Nama Pembuat Laporan)
    const creatorName = ticket.profiles?.full_name || "";
    const creatorEmail = ticket.profiles?.email || "";

    const matchesSearch =
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      creatorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      creatorEmail.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Filter Status
    const matchesStatus =
      statusFilter === "all" || ticket.status.toLowerCase() === statusFilter.toLowerCase();

    // 3. Filter Prioritas
    const matchesPriority =
      priorityFilter === "all" || ticket.priority.toLowerCase() === priorityFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // ==========================================
  // LOGIC DATATABLE (PAGINATION)
  // ==========================================
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTickets = filteredTickets.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);

  // Reset ke halaman 1 jika filter/search diubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, priorityFilter]);

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <main className="min-h-screen flex flex-col relative overflow-hidden pb-12">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute rounded-full blur-3xl opacity-10"
          style={{
            width: "500px",
            height: "500px",
            top: "-15%",
            left: "-5%",
            background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* NAVBAR */}
      <header
        className="relative z-10 w-full px-6 py-4 flex items-center justify-between border-b"
        style={{
          background: "rgba(10, 10, 15, 0.7)",
          backdropFilter: "blur(12px)",
          borderColor: "var(--border)",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg uppercase tracking-wider">
            Ticket <span style={{ color: "var(--accent)" }}>System</span>
            <span className="ml-2 text-xs py-0.5 px-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded font-semibold tracking-normal lowercase first-letter:uppercase">Admin</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm hidden sm:inline" style={{ color: "var(--foreground-secondary)" }}>
            Halo, <span className="font-semibold" style={{ color: "var(--foreground)" }}>{adminName}</span>
          </span>
          <button onClick={handleLogout} className="btn-secondary px-4 py-2 text-xs font-semibold">
            Keluar
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-6 mt-10 flex-1 flex flex-col">
        {/* Title Info */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold uppercase tracking-wide" style={{ color: "var(--foreground)" }}>
            Panel Kelola Tiket (Admin)
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--foreground-secondary)" }}>
            Melihat seluruh laporan masuk dari guru, memfilter prioritas, dan mengelola status.
          </p>
        </div>

        {/* DATATABLE CARD */}
        <div className="card p-6 flex-1 flex flex-col" style={{ background: "var(--background-card)" }}>

          {/* SEARCH & FILTERS BAR */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
            {/* Search Input (Takes 6 cols) */}
            <div className="md:col-span-6 relative">
              <input
                type="text"
                placeholder="Cari judul, deskripsi, atau nama guru..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10"
              />
              <span className="absolute left-3 top-3.5 text-gray-500 text-sm"></span>
            </div>

            {/* Filter Status (Takes 3 cols) */}
            <div className="md:col-span-3 relative group">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field cursor-pointer appearance-none w-full"
              >
                <option value="all">Semua Status</option>
                <option value="submitted">SUBMITTED</option>
                <option value="ongoing">ONGOING</option>
                <option value="done">DONE</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--foreground-secondary)] transition-transform duration-200 group-focus-within:rotate-180">
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor">
                  <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z" />
                </svg>
              </div>
            </div>

            {/* Filter Priority (Takes 3 cols) */}
            <div className="md:col-span-3 relative group">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="input-field cursor-pointer appearance-none w-full"
              >
                <option value="all">Semua Prioritas</option>
                <option value="low">🟢 LOW</option>
                <option value="medium">🟡 MEDIUM</option>
                <option value="high">🔴 HIGH</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--foreground-secondary)] transition-transform duration-200 group-focus-within:rotate-180">
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor">
                  <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z" />
                </svg>
              </div>
            </div>
          </div>

          {/* TABLE CONTAINER */}
          <div className="overflow-x-auto flex-1 rounded-lg border border-[var(--border)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs uppercase font-semibold border-b" style={{ background: "var(--background-secondary)", borderColor: "var(--border)", color: "var(--foreground-secondary)" }}>
                  <th className="py-4 px-6">Laporan</th>
                  <th className="py-4 px-6">Prioritas</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Tanggal Dibuat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {loading ? (
                  // Loading state
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-[var(--foreground-secondary)]">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <svg className="h-6 w-6 animate-spin text-[var(--accent)]" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Memuat data tiket...
                      </div>
                    </td>
                  </tr>
                ) : currentTickets.length === 0 ? (
                  // Empty state
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-[var(--foreground-secondary)]">
                      Tidak ditemukan tiket laporan dari guru.
                    </td>
                  </tr>
                ) : (
                  // Data rows
                  currentTickets.map((ticket) => (
                    <tr key={ticket.id} className="transition-colors hover:bg-white/[0.02]">
                      {/* Judul & Deskripsi */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-white">{ticket.title}</div>
                          <button
                            onClick={() => setSelectedTicket(ticket)}
                            className="flex items-center justify-center p-1.5 rounded-md transition-all hover:bg-[var(--accent)] text-[var(--foreground-secondary)] hover:text-white"
                            title="Lihat Detail"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor"><path d="M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm0-72q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200Zm0-300Zm0 220q113 0 207.5-59.5T832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T88-500q50 101 144.5 160.5T480-280Z" /></svg>
                          </button>
                        </div>
                      </td>

                      {/* Prioritas */}
                      <td className="py-4 px-6">
                        <PriorityBadge priority={ticket.priority} />
                      </td>

                      {/* Status Dropdown (Admin Action) */}
                      <td className="py-4 px-6">
                        <div className="relative inline-block w-36 group">
                          <select
                            value={ticket.status}
                            onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                            disabled={updatingIds.has(ticket.id)}
                            className="w-full text-xs font-semibold py-1.5 pl-2.5 pr-8 rounded-md border cursor-pointer outline-none transition-all uppercase tracking-wider appearance-none"
                            style={{
                              background: "var(--background-secondary)",
                              borderColor: ticket.status === "done" ? "rgba(16, 185, 129, 0.3)" :
                                ticket.status === "ongoing" ? "rgba(245, 158, 11, 0.3)" :
                                  "rgba(59, 130, 246, 0.3)",
                              color: ticket.status === "done" ? "var(--priority-low)" :
                                ticket.status === "ongoing" ? "var(--priority-medium)" :
                                  "var(--status-submitted)",
                              opacity: updatingIds.has(ticket.id) ? 0.5 : 1,
                            }}
                          >
                            <option value="submitted" style={{ background: "var(--background-card)", color: "var(--status-submitted)" }}>
                              SUBMITTED
                            </option>
                            <option value="ongoing" style={{ background: "var(--background-card)", color: "var(--priority-medium)" }}>
                              ONGOING
                            </option>
                            <option value="done" style={{ background: "var(--background-card)", color: "var(--priority-low)" }}>
                              DONE
                            </option>
                          </select>

                          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-200 group-focus-within:rotate-180" style={{
                            color: ticket.status === "done" ? "var(--priority-low)" :
                              ticket.status === "ongoing" ? "var(--priority-medium)" :
                                "var(--status-submitted)"
                          }}>
                            <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor">
                              <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z" />
                            </svg>
                          </div>

                          {/* Spinner kecil saat proses update berjalan */}
                          {updatingIds.has(ticket.id) && (
                            <span className="absolute right-7 top-2 flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Tanggal dibuat */}
                      <td className="py-4 px-6 text-xs text-[var(--foreground-secondary)]">
                        {new Date(ticket.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION PANEL */}
          {!loading && filteredTickets.length > 0 && (
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Info text */}
              <div className="text-xs text-[var(--foreground-secondary)]">
                Menampilkan <span className="font-semibold text-white">{indexOfFirstItem + 1}</span> sampai{" "}
                <span className="font-semibold text-white">
                  {Math.min(indexOfLastItem, filteredTickets.length)}
                </span>{" "}
                dari <span className="font-semibold text-white">{filteredTickets.length}</span> tiket
              </div>

              {/* Page buttons */}
              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-secondary px-3 py-1.5 text-xs rounded-md disabled:opacity-30 disabled:pointer-events-none"
                  >
                    Sebelumnya
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => paginate(page)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${currentPage === page
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border)] text-[var(--foreground-secondary)] hover:bg-white/[0.05]"
                        }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="btn-secondary px-3 py-1.5 text-xs rounded-md disabled:opacity-30 disabled:pointer-events-none"
                  >
                    Selanjutnya
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* MODAL DETAIL TIKET */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div
            className="bg-[var(--background-card)] border border-[var(--border)] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="sticky top-0 bg-[var(--background-card)] z-10 px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
              <h2 className="text-lg font-bold text-white uppercase tracking-wider">Detail Laporan</h2>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-1 rounded-full text-[var(--foreground-secondary)] hover:text-white hover:bg-[var(--background-elevated)] transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
              </button>
            </div>

            {/* Content Modal */}
            <div className="p-6 space-y-6">
              {/* Judul & Badge */}
              <div>
                <h3 className="text-xl font-bold text-white mb-3 leading-tight">{selectedTicket.title}</h3>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={selectedTicket.status} />
                  <PriorityBadge priority={selectedTicket.priority} />
                </div>
              </div>

              {/* Deskripsi */}
              <div className="bg-[var(--background-secondary)] p-4 rounded-lg border border-[var(--border)]">
                <h4 className="text-xs font-semibold text-[var(--foreground-secondary)] uppercase mb-2">Deskripsi Detail</h4>
                <p className="text-sm text-white whitespace-pre-wrap leading-relaxed">
                  {selectedTicket.description}
                </p>
              </div>

              {/* Info Tambahan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[var(--background-secondary)] p-4 rounded-lg border border-[var(--border)]">
                  <h4 className="text-xs font-semibold text-[var(--foreground-secondary)] uppercase mb-1">Dibuat Oleh</h4>
                  <p className="text-sm text-white font-medium">{selectedTicket.profiles?.full_name || "Tidak Diketahui"}</p>
                  <p className="text-xs text-[var(--foreground-muted)]">{selectedTicket.profiles?.email}</p>
                </div>
                <div className="bg-[var(--background-secondary)] p-4 rounded-lg border border-[var(--border)]">
                  <h4 className="text-xs font-semibold text-[var(--foreground-secondary)] uppercase mb-1">Tanggal Laporan</h4>
                  <p className="text-sm text-white font-medium">
                    {new Date(selectedTicket.created_at).toLocaleDateString("id-ID", {
                      day: "numeric", month: "long", year: "numeric"
                    })}
                  </p>
                  <p className="text-xs text-[var(--foreground-muted)]">
                    {new Date(selectedTicket.created_at).toLocaleTimeString("id-ID", {
                      hour: "2-digit", minute: "2-digit"
                    })} WIB
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="sticky bottom-0 bg-[var(--background-card)] z-10 px-6 py-4 border-t border-[var(--border)] flex justify-end">
              <button
                onClick={() => setSelectedTicket(null)}
                className="btn-secondary"
              >
                Tutup
              </button>
            </div>
          </div>
          {/* Overlay click to close */}
          <div className="absolute inset-0 -z-10" onClick={() => setSelectedTicket(null)}></div>
        </div>
      )}
    </main>
  );
}
