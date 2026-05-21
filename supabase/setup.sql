-- ============================================================
-- 🏫 SCHOOL TICKET SYSTEM — Database Setup
-- 
-- Jalankan script ini di Supabase Dashboard → SQL Editor → New Query
-- Copy-paste SELURUH isi file ini, lalu klik "Run"
--
-- Script ini membuat:
-- 1. Tabel "profiles" (data user + role)
-- 2. Tabel "tickets" (tiket laporan)
-- 3. RLS Policies (siapa boleh akses apa)
-- 4. Trigger auto-create profile saat user signup
-- ============================================================


-- ============================================================
-- TABEL 1: profiles
--
-- Menyimpan data tambahan user yang tidak ada di Supabase Auth.
-- Supabase Auth hanya tahu email + password.
-- Tabel ini menyimpan: nama lengkap dan ROLE (teacher/admin).
--
-- PENTING: kolom "id" SAMA dengan id di auth.users
-- Ini dihubungkan dengan REFERENCES auth.users(id)
-- Artinya: kalau user dihapus dari Auth, profile-nya juga terhapus (CASCADE)
-- ============================================================

CREATE TABLE public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT UNIQUE NOT NULL,
  full_name  TEXT NOT NULL,
  role       TEXT NOT NULL CHECK (role IN ('teacher', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Aktifkan Row Level Security (RLS)
-- Tanpa RLS, SIAPAPUN bisa baca/tulis semua data → bahaya!
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policy 1: Semua user yang sudah login bisa baca profile sendiri
CREATE POLICY "Users can read own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Policy 2: Admin bisa baca SEMUA profile (untuk lihat nama pembuat tiket)
CREATE POLICY "Admin can read all profiles"
  ON public.profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );


-- ============================================================
-- TABEL 2: tickets
--
-- Menyimpan semua tiket laporan dari guru.
-- 
-- CHECK constraint memastikan hanya nilai valid yang bisa masuk:
-- - priority: hanya 'low', 'medium', atau 'high'
-- - status: hanya 'submitted', 'ongoing', atau 'done'
--
-- DEFAULT 'submitted': tiket baru otomatis berstatus "submitted"
-- ============================================================

CREATE TABLE public.tickets (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  priority    TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  status      TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'ongoing', 'done')),
  created_by  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- Aktifkan RLS
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

-- Policy: Teacher hanya bisa baca tiket MILIKNYA sendiri
CREATE POLICY "Teacher can read own tickets"
  ON public.tickets
  FOR SELECT
  USING (auth.uid() = created_by);

-- Policy: Admin bisa baca SEMUA tiket
CREATE POLICY "Admin can read all tickets"
  ON public.tickets
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Teacher bisa membuat tiket baru (INSERT)
-- auth.uid() = created_by memastikan teacher hanya bisa buat tiket atas namanya sendiri
CREATE POLICY "Teacher can create tickets"
  ON public.tickets
  FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- Policy: Admin bisa update tiket (untuk ganti status)
CREATE POLICY "Admin can update tickets"
  ON public.tickets
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );


-- ============================================================
-- TRIGGER: Auto-update "updated_at" saat tiket diupdate
--
-- Kenapa perlu ini?
-- Kalau admin update status tiket, kita mau kolom updated_at
-- otomatis berubah ke waktu sekarang. Tanpa trigger, kita harus
-- set manual di kode setiap kali update → rawan lupa.
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- TRIGGER: Auto-create profile saat user signup
--
-- Kenapa perlu ini?
-- Saat kita buat user di Authentication → Users → Add User,
-- Supabase hanya menambahkan ke tabel auth.users.
-- Tabel profiles kita BELUM terisi.
--
-- Trigger ini otomatis membuat row di profiles setiap kali
-- ada user baru di auth.users.
--
-- Data role dan full_name diambil dari raw_user_meta_data
-- yang kita set saat membuat user.
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'teacher')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- ✅ Setup selesai!
-- 
-- Langkah selanjutnya:
-- 1. Buka Authentication → Users → Add User
-- 2. Buat teacher@test.com (password: teacher123)
--    → Di bagian "User Metadata", isi: {"role": "teacher", "full_name": "Guru Budi"}
-- 3. Buat admin@test.com (password: admin123)
--    → Di bagian "User Metadata", isi: {"role": "admin", "full_name": "Admin Sari"}
-- ============================================================
