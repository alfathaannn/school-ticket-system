import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * API Route Handler: GET /api/tickets
 * 
 * Fungsi ini bertugas mengambil daftar tiket dari database.
 * - Jika login sebagai Teacher: hanya mengambil tiket miliknya sendiri.
 * - Jika login sebagai Admin: mengambil SEMUA tiket beserta profil pembuatnya.
 */
export async function GET() {
  try {
    const supabase = await createClient();

    // 1. Verifikasi Auth
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // 2. Ambil role user dari profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "Gagal memverifikasi profil user." },
        { status: 403 }
      );
    }

    let query = supabase.from("tickets").select(`
      *,
      profiles:created_by (
        email,
        full_name
      )
    `);

    // 3. Filter berdasarkan role
    if (profile.role === "teacher") {
      // Guru hanya bisa melihat tiket miliknya sendiri
      query = query.eq("created_by", user.id);
    } else if (profile.role !== "admin") {
      // Jika role tidak dikenal
      return NextResponse.json(
        { error: "Akses ditolak. Role tidak valid." },
        { status: 403 }
      );
    }
    // Catatan: Jika role === 'admin', query tidak difilter (mengambil semua)

    // Urutkan tiket berdasarkan tanggal pembuatan terbaru (descending)
    const { data: tickets, error: fetchError } = await query.order("created_at", {
      ascending: false,
    });

    if (fetchError) {
      console.error("Database Fetch Error:", fetchError);
      return NextResponse.json(
        { error: "Gagal mengambil data tiket." },
        { status: 500 }
      );
    }

    return NextResponse.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("API GET Tickets Error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}

/**
 * API Route Handler: POST /api/tickets
 * 
 * Fungsi ini bertugas menyimpan tiket baru dari Teacher.
 */
export async function POST(request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "teacher") {
      return NextResponse.json(
        { error: "Forbidden. Hanya Teacher yang diperbolehkan membuat tiket." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, priority } = body;

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: "Title tidak boleh kosong." },
        { status: 400 }
      );
    }

    if (!description || !description.trim()) {
      return NextResponse.json(
        { error: "Description tidak boleh kosong." },
        { status: 400 }
      );
    }

    const validPriorities = ["low", "medium", "high"];
    if (!priority || !validPriorities.includes(priority.toLowerCase())) {
      return NextResponse.json(
        { error: "Priority harus berupa: low, medium, atau high." },
        { status: 400 }
      );
    }

    const { data: ticket, error: insertError } = await supabase
      .from("tickets")
      .insert([
        {
          title: title.trim(),
          description: description.trim(),
          priority: priority.toLowerCase(),
          created_by: user.id,
        },
      ])
      .select()
      .single();

    if (insertError) {
      console.error("Database Insert Error:", insertError);
      return NextResponse.json(
        { error: "Gagal menyimpan tiket ke database." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Tiket berhasil dibuat!", ticket },
      { status: 201 }
    );
  } catch (error) {
    console.error("API POST Tickets Error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}
