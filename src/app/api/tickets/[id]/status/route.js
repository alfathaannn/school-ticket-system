import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * API Route Handler: PATCH /api/tickets/[id]/status
 * 
 * Mengubah status tiket tertentu. Hanya dapat diakses oleh Admin.
 * 
 * @param {Request} request 
 * @param {Object} context - Context berisi dynamic parameters dari router
 */
export async function PATCH(request, { params }) {
  try {
    const supabase = await createClient();

    // 1. Ambil ID tiket dari dynamic route params
    // PENTING: Pada Next.js 15+, `params` adalah Promise, sehingga WAJIB di-await!
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "ID Tiket tidak valid." },
        { status: 400 }
      );
    }

    // 2. Verifikasi Auth
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // 3. Verifikasi Role Admin (Hanya admin yang boleh ganti status tiket)
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden. Hanya Admin yang diperbolehkan mengubah status tiket." },
        { status: 403 }
      );
    }

    // 4. Ambil data status baru dari body request
    const body = await request.json();
    const { status } = body;

    // 5. Validasi status value
    const validStatuses = ["submitted", "ongoing", "done"];
    if (!status || !validStatuses.includes(status.toLowerCase())) {
      return NextResponse.json(
        { error: "Status tidak valid. Harus berupa: submitted, ongoing, atau done." },
        { status: 400 }
      );
    }

    // 6. Update status tiket di database Supabase
    // Karena kita sudah mengaktifkan RLS "Admin can update tickets" di SQL setup,
    // Supabase akan mengizinkan operasi ini jika user memiliki role admin di tabel profiles.
    const { data: updatedTicket, error: updateError } = await supabase
      .from("tickets")
      .update({ status: status.toLowerCase() })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      console.error("Database Update Error:", updateError);
      return NextResponse.json(
        { error: "Gagal memperbarui status tiket di database." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Status tiket berhasil diperbarui!", ticket: updatedTicket },
      { status: 200 }
    );
  } catch (error) {
    console.error("API PATCH Ticket Status Error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}
