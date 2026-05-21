"use client";

/**
 * Halaman List Tiket (Teacher View)
 * 
 * Halaman ini memuat seluruh tiket milik guru yang sedang login.
 * Dilengkapi dengan Datatable lengkap:
 * - Search bar (judul/deskripsi)
 * - Filter status & prioritas
 * - Pagination interaktif
 */

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { PriorityBadge, StatusBadge } from "@/components/Badges";
import Swal from "sweetalert2";

export default function TeacherTicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");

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
   * Ambil info profile user saat halaman di-load
   */
  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single();
        
        setUserName(profile?.full_name || user.email);
      }
    }
    loadUser();
    fetchTickets();
  }, [fetchTickets]);

  /**
   * Fungsi Logout
   */
  async function handleLogout() {
    const result = await Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Anda akan keluar dari sesi saat ini.",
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

  // ==========================================
  // LOGIC DATATABLE (SEARCH & FILTER)
  // ==========================================
  const filteredTickets = tickets.filter((ticket) => {
    // 1. Filter Search (Judul Laporan atau Deskripsi)
    const matchesSearch =
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase());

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
            right: "-5%",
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
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm hidden sm:inline" style={{ color: "var(--foreground-secondary)" }}>
            Halo, <span className="font-semibold" style={{ color: "var(--foreground)" }}>{userName}</span>
          </span>
          <button onClick={handleLogout} className="btn-secondary px-4 py-2 text-xs font-semibold">
            Keluar
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-6 mt-10 flex-1 flex flex-col">
        {/* Title & Action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-wide" style={{ color: "var(--foreground)" }}>
              Daftar Tiket Laporan
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--foreground-secondary)" }}>
              Kelola dan pantau progres tiket bantuan yang telah kamu buat.
            </p>
          </div>
          <Link href="/tickets/new" className="btn-primary w-full sm:w-auto text-sm py-2.5 px-6">
            + Buat Tiket Baru
          </Link>
        </div>

        {/* DATATABLE CARD */}
        <div className="card p-6 flex-1 flex flex-col" style={{ background: "var(--background-card)" }}>
          
          {/* SEARCH & FILTERS BAR */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
            {/* Search Input (Takes 6 cols) */}
            <div className="md:col-span-6 relative">
              <input
                type="text"
                placeholder="Cari judul laporan atau deskripsi..."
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
                  <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"/>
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
                  <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* TABLE CONTAINER */}
          <div className="overflow-x-auto flex-1 rounded-lg border border-[var(--border)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs uppercase font-semibold border-b" style={{ background: "var(--background-secondary)", borderColor: "var(--border)", color: "var(--foreground-secondary)" }}>
                  <th className="py-4 px-6">Judul Laporan</th>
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
                      Tidak ditemukan tiket laporan yang cocok.
                    </td>
                  </tr>
                ) : (
                  // Data rows
                  currentTickets.map((ticket) => (
                    <tr key={ticket.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white">{ticket.title}</div>
                        <div className="text-xs mt-1 text-[var(--foreground-secondary)] max-w-md truncate">
                          {ticket.description}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="py-4 px-6">
                        <StatusBadge status={ticket.status} />
                      </td>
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
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                        currentPage === page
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
    </main>
  );
}
