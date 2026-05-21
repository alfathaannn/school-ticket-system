/**
 * Next.js Configuration
 *
 * `output: "standalone"` → PENTING untuk Docker!
 *
 * Tanpa ini:
 *   Next.js butuh seluruh node_modules (ratusan MB) untuk jalan
 *
 * Dengan ini:
 *   Next.js membuat folder .next/standalone yang berisi HANYA file yang dibutuhkan
 *   Termasuk mini server (server.js) yang bisa langsung dijalankan
 *   Ukuran jauh lebih kecil → Docker image lebih ringan
 */
const nextConfig = {
  output: "standalone",
};

export default nextConfig;
