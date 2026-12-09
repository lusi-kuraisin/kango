# Panduan deploy KanGO ke Vercel (gratis) + Neon Postgres

Dibuat berdasarkan panduan resmi Vercel "Deploy Laravel on Vercel with Docker"
(https://vercel.com/kb/guide/laravel-php-with-docker, diperbarui 29 Okt 2026).

**Catatan jujur:** Container Runtime di Vercel masih Beta dan paket gratis punya kuota. Langkah di bawah
sudah disusun supaya masalah ketahuan di laptop dulu (langkah 6), tetapi tidak ada jaminan 100% berhasil.

## Gambaran

| Bagian          | Dipakai                                                                   | Kenapa                                                              |
| --------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Aplikasi        | Vercel (Container Runtime + FrankenPHP)                                   | Satu-satunya cara Laravel jalan di Vercel                           |
| Database        | Neon Postgres (paket gratis)                                              | Filesystem container tidak permanen, SQLite tidak bisa              |
| Session & cache | Tabel di database                                                         | Memori per instance tidak dibagi                                    |
| Foto menu       | Tabel `menu_photos` di database                                           | Upload ke disk akan hilang; foto dikecilkan otomatis (maks. 900 px) |
| Frontend        | Dibangun di laptop (`npm run build`), hasilnya (`public/build`) di-commit | Menghindari Node + Wayfinder di dalam Docker                        |

## Langkah

### 0. Siapkan akun

GitHub, Vercel (login dengan GitHub), Neon (neon.com). Opsional tapi disarankan: Docker Desktop / Docker Engine
di laptop untuk langkah 6.

### 1. Pasang paket ini

```bash
unzip -o kango-deploy-vercel.zip -d ~/Documents/Project/kango
cd ~/Documents/Project/kango
composer dump-autoload
php artisan migrate          # menambah tabel menu_photos di database lokal
```

Ganti nama file bila perlu: `Dockerfile.vercel`, `Caddyfile`, `vercel.json`, `.dockerignore` harus berada di folder root project
(sejajar dengan `artisan`).

### 2. Uji unggah foto di lokal

Jalankan aplikasi (`npm run build` lalu `php artisan serve`), login pedagang, tambah/ubah menu dan unggah foto.
Foto harus tampil di katalog mahasiswa. Foto sekarang disimpan di database, jadi `storage:link` tidak diperlukan lagi.

### 3. Biarkan hasil build ikut di-commit

Buka `.gitignore`, **hapus baris `/public/build`**. Lalu:

```bash
npm run build
git add public/build
```

Ulangi `npm run build` + commit setiap kali kode frontend berubah.

### 4. Buat database Neon

1. Neon → New Project (pilih region terdekat, mis. Singapore).
2. Klik **Connect**, **matikan** pilihan "Connection pooling" untuk mendapat alamat langsung, lalu salin connection string:
   `postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require`
3. Kalau password mengandung karakter khusus (`@`, `#`, `/`), ubah menjadi bentuk URL-encode.

### 5. Isi database Neon (dari laptop)

Pilih salah satu:

**A. Pakai PHP lokal** (butuh ekstensi `pdo_pgsql`; cek dengan `php -m | grep -i pgsql`, kalau kosong pasang `php-pgsql`
sesuai versi PHP-mu):

```bash
export DB_CONNECTION=pgsql
export DB_URL='postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require'
export DB_SSLMODE=require
php artisan migrate --force
ADMIN_EMAIL=admin@contoh.com ADMIN_PASSWORD='GantiDenganKataSandiKuat' php artisan db:seed --class=ProductionSeeder --force
```

**B. Pakai Docker** (tidak perlu ekstensi lokal; jalankan setelah langkah 6 membuat image `kango-test`):

```bash
docker run --rm \
  -e APP_KEY='base64:ISI_APP_KEY' -e DB_CONNECTION=pgsql \
  -e DB_URL='postgresql://...' -e DB_SSLMODE=require \
  kango-test php artisan migrate --force
docker run --rm \
  -e APP_KEY='base64:ISI_APP_KEY' -e DB_CONNECTION=pgsql -e DB_URL='postgresql://...' -e DB_SSLMODE=require \
  -e ADMIN_EMAIL=admin@contoh.com -e ADMIN_PASSWORD='GantiDenganKataSandiKuat' \
  kango-test php artisan db:seed --class=ProductionSeeder --force
```

`ProductionSeeder` hanya membuat **satu akun admin**. Jangan memakai `DatabaseSeeder` di produksi, karena itu memuat akun
contoh berpassword `password`.

Buat `APP_KEY` dengan: `php artisan key:generate --show`

### 6. Uji image Docker di laptop (sangat disarankan)

```bash
docker build -f Dockerfile.vercel -t kango-test .
docker run --rm -p 8080:80 \
  -e APP_ENV=local -e APP_DEBUG=true \
  -e APP_KEY='base64:ISI_APP_KEY' -e APP_URL=http://localhost:8080 \
  -e DB_CONNECTION=pgsql -e DB_URL='postgresql://...' -e DB_SSLMODE=require \
  -e SESSION_DRIVER=database -e CACHE_STORE=database -e INERTIA_SSR_ENABLED=false \
  kango-test
```

Buka http://localhost:8080/health (harus `{"status":"ok"}`), lalu http://localhost:8080/login dan coba masuk sebagai admin.
Jika ini berhasil, risiko terbesar tinggal di sisi Vercel. (`APP_ENV=local` di sini sengaja, supaya tautan tidak dipaksa https.)

### 7. Push ke GitHub

```bash
git add .
git commit -m "Siap deploy Vercel"
git push
```

Pastikan `.env` tidak ikut ter-commit.

### 8. Buat proyek di Vercel

1. Vercel → Add New → Project → Import repositori GitHub-mu.
2. Cek **Framework Preset** harus **Container**. Kalau terbaca Vite/lainnya, jalankan sekali dari folder project:
   `npx vercel link` lalu `npx vercel project update --framework container --yes`.
3. Isi **Environment Variables** (tabel di bawah), lalu **Deploy**.
4. Setelah deploy pertama selesai dan alamat `https://xxxx.vercel.app` diketahui, isi `APP_URL` dengan alamat itu dan
   **Redeploy** (perubahan environment variable baru berlaku setelah deploy ulang).

### 9. Uji setelah online

1. `/health` menjawab `ok`.
2. Masuk sebagai admin (tab Admin).
3. Daftar akun mahasiswa; daftar pedagang di `/daftar-pedagang`, lalu setujui gerainya dari akun admin.
4. Pedagang: tambah menu + unggah foto. Mahasiswa: pesan, pedagang proses sampai selesai.

### 10. Memperbarui aplikasi

- Perubahan kode: `npm run build` (jika frontend berubah) → commit → push. Vercel deploy otomatis.
- Migrasi baru: jalankan `php artisan migrate --force` ke Neon (langkah 5) sebelum push.

## Environment variables di Vercel

| Nama                    | Nilai                                                  |
| ----------------------- | ------------------------------------------------------ |
| `APP_NAME`              | `KanGO`                                                |
| `APP_ENV`               | `production`                                           |
| `APP_DEBUG`             | `false`                                                |
| `APP_KEY`               | hasil `php artisan key:generate --show`                |
| `APP_URL`               | `https://xxxx.vercel.app` (isi setelah deploy pertama) |
| `APP_TIMEZONE`          | `Asia/Jakarta`                                         |
| `LOG_CHANNEL`           | `stderr`                                               |
| `DB_CONNECTION`         | `pgsql`                                                |
| `DB_URL`                | connection string Neon (langkah 4)                     |
| `DB_SSLMODE`            | `require`                                              |
| `SESSION_DRIVER`        | `database`                                             |
| `SESSION_SECURE_COOKIE` | `true`                                                 |
| `CACHE_STORE`           | `database`                                             |
| `QUEUE_CONNECTION`      | `sync`                                                 |
| `MAIL_MAILER`           | `log`                                                  |
| `INERTIA_SSR_ENABLED`   | `false`                                                |

## Kalau ada masalah

| Gejala                                             | Kemungkinan penyebab dan perbaikan                                                                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Build gagal di tahap `composer install`            | Baca pesan di Build Logs. Biasanya ada ekstensi PHP yang kurang; tambahkan ke baris `install-php-extensions` di `Dockerfile.vercel`        |
| 502                                                | Server tidak jalan atau port salah. Pastikan `Caddyfile` memakai `:{$PORT:80}` dan cek Runtime Logs                                        |
| "No application encryption key"                    | `APP_KEY` belum diisi / belum redeploy                                                                                                     |
| Halaman putih / CSS tidak muncul / "mixed content" | Pastikan `APP_ENV=production` (memicu paksa https) dan `public/build` ikut ter-commit                                                      |
| 419 (sesi berakhir) terus                          | `SESSION_SECURE_COOKIE=true`, `SESSION_DRIVER=database`, dan tabel `sessions` sudah dimigrasi                                              |
| Error koneksi database                             | Periksa `DB_URL` (password URL-encoded), `DB_SSLMODE=require`. Jika muncul "too many connections", pakai connection string **pooled** Neon |
| "could not find driver"                            | Ekstensi `pdo_pgsql` tidak terpasang di image, cek `Dockerfile.vercel`                                                                     |
| Foto tidak tampil                                  | Pastikan migrasi `menu_photos` sudah jalan di Neon; buka `/foto-menu/<id>` langsung                                                        |
| Akses pertama setelah lama diam lambat             | Normal: Vercel dan Neon sama-sama "tidur" saat sepi                                                                                        |
| Tautan masih `http://`                             | Tambahkan di `bootstrap/app.php` pada `->withMiddleware(...)`: `$middleware->trustProxies(at: '*');`                                       |

## Keterbatasan yang perlu diketahui

- Fitur "Lupa kata sandi" tidak mengirim email (`MAIL_MAILER=log`). Admin bisa mengganti akses lewat Hak akses, atau pasang layanan SMTP
  nanti (mis. Brevo/Resend).
- Pemakaian paket gratis dibatasi kuota; periksa halaman pricing Vercel dan Neon. Paket Hobby Vercel dimaksudkan untuk pemakaian pribadi
  (cek syarat layanan terbarunya).
- Container Runtime berstatus Beta, perilakunya bisa berubah.
