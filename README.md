# School Ticket Management System 🎓

Aplikasi Web Helpdesk / Tiket Sekolah internal yang dirancang untuk memfasilitasi komunikasi pelaporan masalah fasilitas sekolah antara **Guru (Teacher)** dan **Staff Admin**. Dibuat menggunakan arsitektur modern Next.js App Router, Tailwind CSS, Supabase (Database & Auth), dan SweetAlert2.

Project ini merupakan pemenuhan **Technical Test Junior Full Stack Developer** untuk **Millenia World School**.

---

## 🚀 Fitur Utama

### 1. Sistem Autentikasi & Otorisasi (Supabase Auth)
* **Role-based Redirect**: User secara otomatis dialihkan ke halaman dashboard yang sesuai berdasarkan perannya (`teacher` -> `/tickets`, `admin` -> `/admin/tickets`).
* **Route Protection (Next.js Proxy)**: Mencegah user yang belum login mengakses halaman internal, serta memblokir Guru yang mencoba masuk ke halaman admin secara manual.
* **Session Management**: Session tetap terjaga dan otomatis ter-refresh dengan aman menggunakan cookies server-side.

### 2. Portal Guru (Teacher Dashboard)
* **Daftar Tiket Pribadi**: Tabel list tiket laporan yang dibuat secara personal oleh guru yang bersangkutan.
* **Form Laporan (Create Ticket)**: Form pembuatan tiket yang elegan dengan validasi client-side, status otomatis `submitted`, dan pilihan 3 tingkat urgensi prioritas (Low, Medium, High).

### 3. Portal Admin (Admin Dashboard)
* **Daftar Tiket Global**: Admin dapat memantau seluruh laporan yang diajukan oleh semua guru di sekolah.
* **Detail Modal Laporan**: Admin dapat mengklik tombol detail untuk melihat deskripsi lengkap laporan, identitas pembuat (nama dan email), serta timestamp pembuatan secara transparan.
* **Update Status Instan**: Mengubah status laporan secara real-time via dropdown (`Submitted` ➡️ `Ongoing` ➡️ `Done`) dengan indikator loading per baris dan toast notifikasi sukses yang non-intrusif.

### 4. Datatable Fitur Lengkap
* **Instant Search**: Menyaring baris data secara instan begitu user mengetik karakter.
* **Multi-Filter**: Filter data berdasarkan tingkat prioritas dan status secara bersamaan.
* **Pagination**: Membagi daftar tiket per 5 baris data untuk performa rendering browser yang optimal dan UX yang rapi.

---

## 🛠️ Tech Stack & Library

* **Framework**: Next.js 16.2 (App Router)
* **CSS & Styling**: Tailwind CSS, Vanilla CSS Variables (Global Dark Theme Tokens)
* **Database & Auth**: Supabase (PostgreSQL, Row Level Security, Triggers)
* **Pop-up / Alert**: SweetAlert2 (Notifikasi interaktif, Form Warning, Action Confirmation)
* **Containerization**: Docker & Docker Compose (Multi-stage build)

---

## 💻 Cara Install & Menjalankan Project (Lokal Dev)

### 1. Prasyarat
Pastikan komputer Anda sudah terinstal:
* [Node.js](https://nodejs.org/) (Rekomendasi v20 ke atas)
* NPM / PNPM

### 2. Setup Env File
Clone repositori ini, lalu buat file `.env.local` di root project dengan menyalin isi `.env.example`:
```bash
cp .env.example .env.local
```
Isi variabel dengan kredensial project Supabase Anda:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Jalankan SQL Schema di Supabase
Buka **SQL Editor** pada Supabase Dashboard Anda, lalu salin dan jalankan seluruh query dari file:
📂 [supabase/setup.sql](file:///c:/belajar/belajar-next-js/technical_test/school-ticket-system/supabase/setup.sql)

*Script ini akan otomatis membuat tabel `profiles` dan `tickets`, menyalakan Row Level Security (RLS) demi keamanan data, serta memasang Trigger otomatis yang menyalin user metadata baru dari Auth ke tabel profil publik.*

### 4. Jalankan Dev Server
```bash
npm install
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) pada browser Anda.

---

## 🐳 Cara Menjalankan Menggunakan Docker (Rekomendasi Produksi)

Aplikasi ini telah sepenuhnya dikonfigurasi untuk berjalan di dalam container Docker yang terisolasi menggunakan metode *multi-stage build* (mengurangi ukuran image akhir secara drastis hingga <150MB).

### Menjalankan dengan Docker Compose
Cukup jalankan satu perintah berikut di terminal root project Anda:
```bash
docker compose up --build
```
Aplikasi Next.js production server akan langsung dibangun dan berjalan di port `3000`. Akses sistem melalui [http://localhost:3000](http://localhost:3000).

---

## 🔑 Akun Demo Pengujian

Anda dapat mendaftarkan akun secara bebas di Supabase Auth Dashboard. Untuk keperluan evaluasi, berikut adalah konfigurasi user uji coba yang disarankan:

| Role | Email | Password | User Metadata (WAJIB diisi saat buat user) |
|------|-------|----------|--------------------------------------------|
| **Teacher** | `teacher@test.com` | `teacher123` | `{"role": "teacher", "full_name": "User Teacher"}` |
| **Admin** | `admin@test.com` | `admin123` | `{"role": "admin", "full_name": "User Admin"}` |

---

## 📂 Struktur Folder Project

```text
school-ticket-system/
├── supabase/
│   └── setup.sql              # Database schema, RLS, triggers & policies
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── tickets/
│   │   │       ├── route.js   # API GET/POST Tiket
│   │   │       └── [id]/
│   │   │           └── status/
│   │   │               └── route.js # API PATCH Update Status (Admin)
│   │   ├── login/
│   │   │   └── page.js        # Halaman Login
│   │   ├── dashboard/
│   │   │   └── page.js        # Server Redirect Controller (Role-based)
│   │   ├── tickets/
│   │   │   ├── page.js        # List Tiket Guru (Datatable)
│   │   │   └── new/
│   │   │       └── page.js    # Form Pembuatan Tiket Baru
│   │   ├── admin/
│   │   │   └── tickets/
│   │   │       └── page.js    # List Tiket Admin + Detail Modal + Status Update
│   │   ├── layout.js          # Root layout & font settings
│   │   ├── page.js            # Landing page (Antigravity-inspired design)
│   │   └── globals.css        # Variabel CSS & Global Styles
│   ├── components/
│   │   └── Badges.jsx         # Reusable Status & Priority Badge components
│   ├── proxy.js               # Route Proxy / Gatekeeper (Next.js 16)
│   └── lib/
│       └── supabase/
│           ├── client.js      # Supabase client (Browser side)
│           ├── server.js      # Supabase client (Server side)
│           └── middleware.js  # Auth session helper (Cookie refresh)
├── Dockerfile                 # Multi-stage Docker config
├── docker-compose.yml         # Container orchestrator
└── README.md                  # Dokumentasi Project (File ini)
```

---

*Jika Anda memiliki pertanyaan atau kendala seputar instalasi, silakan hubungi saya [Email](mailto:muhammadalfathan0433@gmail.com).*
