# ============================================
# Dockerfile — Resep untuk "memasak" aplikasi kita
#
# Analogi: 
# Dockerfile itu seperti resep masakan.
# Docker membaca resep ini dan membuat "kontainer" (wadah) 
# yang berisi semua bahan (Node.js, kode kita, dependencies)
# sehingga app bisa jalan di komputer siapapun.
#
# STRATEGI: Multi-stage build
# Stage 1 (deps)   → Install dependencies saja
# Stage 2 (builder) → Build app
# Stage 3 (runner)  → Jalankan app (image paling kecil)
#
# Kenapa 3 tahap? Supaya image akhir KECIL.
# Kita tidak butuh devDependencies atau source code di production.
# ============================================

# ---- Stage 1: Install Dependencies ----
FROM node:20-alpine AS deps
WORKDIR /app

# Copy file-file yang dibutuhkan untuk install dependencies
# Kenapa copy ini dulu (bukan seluruh project)?
# → Docker punya "cache layer". Kalau package.json tidak berubah,
#   Docker skip step ini dan pakai cache → build lebih cepat!
COPY package.json package-lock.json ./
RUN npm ci

# ---- Stage 2: Build Application ----
FROM node:20-alpine AS builder
WORKDIR /app

# Copy dependencies dari stage sebelumnya
COPY --from=deps /app/node_modules ./node_modules
# Copy seluruh source code
COPY . .

# Set environment variables untuk build
# "standalone" mode membuat Next.js output yang lebih kecil untuk Docker
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ---- Stage 3: Production Runner ----
FROM node:20-alpine AS runner
WORKDIR /app

# Set ke production mode
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Buat user non-root untuk keamanan
# (jangan jalankan app sebagai root di production!)
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy file-file yang dibutuhkan saja
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

# Port yang digunakan Next.js
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Jalankan aplikasi
CMD ["node", "server.js"]
