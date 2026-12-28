# FlipPlay

FlipPlay adalah aplikasi web katalog dan koleksi film dan series dengan tampilan cinematic dark. Pengguna dapat menjelajahi katalog, mencari dan memfilter judul, melihat detail film, membuat akun, login, serta menyimpan judul ke koleksi pribadi. Pengguna dengan role `creator` memiliki akses ke Creator Studio untuk mengelola katalog dan thumbnail.

## Teknologi

- **Backend:** Laravel 12, PHP 8.2 atau lebih baru
- **Autentikasi API:** JWT (`tymon/jwt-auth`)
- **Database:** MySQL
- **Frontend:** HTML, CSS, dan JavaScript (Vanilla)
- **Penyimpanan thumbnail:** Laravel Storage (disk `public`)

## Fitur aplikasi

### Pengguna

- Registrasi akun dengan nama, email, password, dan konfirmasi password.
- Login dan logout menggunakan autentikasi JWT.
- Melihat katalog film dan series beserta thumbnail, genre, tahun rilis, dan deskripsi.
- Mencari katalog berdasarkan judul, genre, tahun rilis, atau deskripsi.
- Memfilter katalog berdasarkan tipe Movie, Series, atau genre yang tersedia.
- Melihat statistik jumlah judul, genre, film, dan series.
- Membuka modal detail film dari poster atau judul untuk melihat sinopsis dan informasi film.
- Menambahkan film ke koleksi pribadi.
- Melihat daftar film yang tersimpan di halaman Koleksi.
- Menghapus film dari koleksi pribadi.

### Creator

- Mengakses halaman Creator Studio (khusus role `creator`).
- Menambahkan film atau series dengan judul, tipe, genre, tahun rilis, deskripsi, dan thumbnail.
- Mengedit informasi film yang sudah tersedia.
- Mengganti thumbnail ketika mengedit film.
- Melihat preview thumbnail yang dipilih sebelum menyimpan.
- Menghapus film dari katalog.

### Penanganan akses dan error

- Token JWT dikirim melalui header `Authorization: Bearer <token>`.
- Halaman yang membutuhkan login memeriksa sesi pengguna.
- Halaman Creator Studio memeriksa role dari backend.
- Aplikasi menangani sesi tidak valid/kedaluwarsa (401), akses ditolak (403), dan kesalahan validasi (422).
- Kartu katalog menyediakan skeleton loading, tampilan kosong, dan fallback jika gambar poster gagal dimuat.

## Struktur proyek

```text
FlipPlay/
├── app/                 # Controller, model, dan middleware Laravel
├── bootstrap/
├── config/
├── database/
│   ├── migrations/      # Struktur tabel database
│   └── seeders/         # Data awal, akun demo, dan katalog film
│       └── posters/     # Poster untuk katalog demo
├── public/              # File publik Laravel
├── routes/
│   └── api.php          # Daftar endpoint API
├── storage/
├── DESIGN.md            # Panduan visual dan spesifikasi desain UI
└── frontend/
    ├── index.html
    ├── login.html
    ├── register.html
    ├── creator-studio.html
    ├── collection.html
    ├── css/
    │   └── style.css
    └── js/
        ├── config.js
        ├── api.js
        ├── auth.js
        ├── main.js
        ├── creator.js
        └── collection.js
```

## Persyaratan

Pastikan perangkat sudah memiliki:

- PHP 8.2 atau lebih baru.
- Composer.
- MySQL dan aplikasi pengelola database (misalnya Laragon).
- Visual Studio Code.
- Ekstensi **Live Server** pada Visual Studio Code untuk menjalankan frontend statis.

## Instalasi dan konfigurasi

### 1. Clone repository

```bash
git clone https://github.com/mpidermen/FlipPlay.git
cd FlipPlay
```

Jika folder proyek sudah tersedia, buka terminal pada folder proyek tersebut.

### 2. Install dependency Laravel

```bash
composer install
```

### 3. Buat file environment

Salin `.env.example` menjadi `.env`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

Command Prompt:

```cmd
copy .env.example .env
```

### 4. Siapkan database MySQL

Buat database dengan nama `flipplay_db`, kemudian sesuaikan konfigurasi database di file `.env`:

```env
APP_NAME=FlipPlay
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_db
DB_USERNAME=root
DB_PASSWORD=
```

Sesuaikan username dan password dengan konfigurasi MySQL di perangkat masing-masing. Contoh di atas menggunakan user `root` tanpa password, yang umum pada konfigurasi Laragon lokal.

> **Catatan:** `.env.example` pada repository menggunakan SQLite sebagai konfigurasi bawaan. Jika menjalankan aplikasi dengan MySQL, ubah konfigurasi `.env` seperti contoh di atas.

### 5. Generate application key dan JWT secret

```bash
php artisan key:generate
php artisan jwt:secret
```

### 6. Jalankan migration dan seeder

```bash
php artisan migrate --seed
```

Perintah ini membuat tabel database dan menjalankan data awal melalui `DatabaseSeeder`, termasuk `UserSeeder` dan `MediaSeeder`. `MediaSeeder` menyiapkan data katalog demo dan file poster yang tersedia pada `database/seeders/posters/`.

> Jangan gunakan `php artisan migrate:fresh` jika database berisi data yang masih diperlukan karena perintah tersebut menghapus seluruh tabel sebelum membuatnya kembali.

### 7. Buat symbolic link untuk thumbnail

```bash
php artisan storage:link
```

Perintah ini memungkinkan file yang disimpan pada Laravel Storage disk `public` diakses melalui URL publik.

### 8. Jalankan backend

```bash
php artisan serve
```

Backend secara default berjalan di `http://127.0.0.1:8000` dan API tersedia di:

```text
http://127.0.0.1:8000/api
```

Biarkan terminal backend tetap berjalan selama aplikasi digunakan.

## Menjalankan frontend

Frontend menggunakan HTML, CSS, dan JavaScript biasa sehingga tidak memerlukan proses build npm.

1. Buka folder `FlipPlay` di Visual Studio Code.
2. Pastikan backend Laravel sudah berjalan.
3. Buka folder `frontend`.
4. Klik kanan file `index.html`.
5. Pilih **Open with Live Server**.
6. Browser akan membuka aplikasi melalui alamat Live Server.

Alamat API frontend diatur melalui `frontend/js/config.js`:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000/api";
```

Jika backend berjalan pada host atau port berbeda, sesuaikan nilai tersebut. Pastikan browser dapat mengakses alamat API yang dikonfigurasi.

Halaman frontend:

| Halaman | Fungsi |
|---|---|
| `index.html` | Katalog film dan series |
| `login.html` | Form login |
| `register.html` | Form registrasi |
| `collection.html` | Koleksi pribadi pengguna |
| `creator-studio.html` | Pengelolaan katalog oleh Creator |

## Dokumentasi desain

Panduan identitas visual, warna, tipografi, komponen, dan arah desain antarmuka tersedia pada [DESIGN.md](DESIGN.md). Aplikasi menggunakan tema cinematic dark dengan aksen visual yang konsisten pada halaman Home, Koleksi, dan Creator Studio.

## Panduan penggunaan fitur

### 1. Membuat akun baru

1. Buka halaman `register.html` melalui browser.
2. Isi nama, email, password, dan konfirmasi password.
3. Pastikan password dan konfirmasi password sama. Password minimal 6 karakter.
4. Klik **Daftar**.
5. Jika registrasi berhasil, aplikasi menyimpan token dan data akun, lalu mengarahkan pengguna ke halaman Home.

Akun yang dibuat melalui formulir registrasi mendapatkan role `user`, bukan `creator`.

### 2. Login

1. Buka halaman `login.html`.
2. Masukkan email dan password yang telah didaftarkan.
3. Klik **Login**.
4. Jika data benar, aplikasi menyimpan token JWT dan informasi pengguna di browser, kemudian membuka halaman Home.

Jika sesi sebelumnya kedaluwarsa, aplikasi menampilkan pesan agar pengguna login kembali.

### 3. Melihat katalog film dan series

1. Setelah login, buka halaman **Home**.
2. Katalog ditampilkan dalam bentuk kartu.
3. Setiap kartu dapat menampilkan thumbnail, judul, tipe, genre, tahun rilis, dan deskripsi.
4. Gunakan kolom pencarian untuk mencari berdasarkan judul, genre, tahun rilis, atau deskripsi.
5. Gunakan filter **Semua**, **Movie**, **Series**, atau chip genre untuk menyaring katalog.
6. Klik poster atau judul untuk membuka modal detail yang menampilkan tipe, genre, tahun, dan sinopsis.
7. Jika katalog belum memiliki data, halaman menampilkan informasi bahwa belum ada film.

Katalog dapat dibaca oleh pengguna yang sudah login.

### 4. Menambahkan film ke koleksi

1. Pada halaman **Home**, pilih film yang ingin disimpan.
2. Klik tombol **Simpan Koleksi** pada kartu film atau **Simpan ke Koleksi** dari modal detail.
3. Jika berhasil, aplikasi menampilkan pesan bahwa film telah ditambahkan.
4. Jika film sudah pernah disimpan, aplikasi memberi tahu bahwa film tersebut sudah ada di koleksi.

### 5. Melihat dan menghapus koleksi

1. Klik menu **Koleksi** pada navigasi.
2. Halaman **Koleksi Saya** menampilkan film dan series yang telah disimpan oleh akun yang sedang login.
3. Untuk menghapus salah satu judul, klik **Hapus dari Koleksi**.
4. Konfirmasikan penghapusan pada dialog yang muncul.
5. Daftar koleksi akan dimuat kembali setelah penghapusan berhasil.

Penghapusan dari koleksi hanya menghapus hubungan film dengan koleksi pengguna, bukan menghapus film dari katalog.

### 6. Mengelola film melalui Creator Studio

Fitur ini hanya dapat digunakan oleh akun dengan role `creator`.

1. Login menggunakan akun Creator.
2. Buka menu **Creator Studio** pada navigasi Home.
3. Untuk menambahkan film, isi judul, tipe (Movie atau Series), genre, tahun rilis, dan deskripsi.
4. Pilih thumbnail jika tersedia. Format yang diterima adalah JPG, JPEG, PNG, atau WEBP dengan ukuran maksimal 2 MB.
5. Klik **Simpan Film**. Film yang berhasil disimpan akan muncul pada daftar film di Creator Studio dan katalog.
6. Untuk mengubah data, klik **Edit** pada kartu film. Form akan terisi dengan data saat ini. Ubah informasi yang diperlukan, pilih thumbnail baru bila diperlukan, periksa preview thumbnail, lalu klik **Update Film**.
7. Untuk membatalkan proses edit, klik **Batal Edit**.
8. Untuk menghapus film dari katalog, klik **Hapus** pada kartu film dan konfirmasikan tindakan tersebut.

Perubahan katalog oleh Creator berlaku pada data film di aplikasi, bukan hanya pada daftar pribadi Creator.

### 7. Logout

1. Klik tombol **Logout** pada navigasi.
2. Aplikasi mengirim permintaan logout ke backend.
3. Token dan data pengguna di browser dihapus.
4. Browser diarahkan kembali ke halaman login.

## Data katalog demo

Seeder `MediaSeeder` dipanggil otomatis oleh `DatabaseSeeder` saat menjalankan `php artisan migrate --seed`. Seeder ini mengisi katalog awal agar fitur pencarian, filter tipe/genre, statistik katalog, modal detail, dan koleksi dapat langsung dicoba. Poster demo disimpan pada `database/seeders/posters/` dan diproses melalui mekanisme penyimpanan Laravel.

Jika hanya ingin menjalankan ulang data katalog demo, gunakan:

```bash
php artisan db:seed --class=MediaSeeder
```

## Akun demo

Akun berikut didefinisikan pada `database/seeders/UserSeeder.php`:

| Role yang dimaksud seeder | Email | Password |
|---|---|---|
| Creator | `bagas@gmail.com` | `password123` |
| User | `dila@gmail.com` | `password123` |
| User | `rendi@gmail.com` | `password123` |

Akun demo dibuat melalui:

```bash
php artisan db:seed
```

**Penting: verifikasi akun Creator sebelum demo.** Pada source code model `app/Models/User.php` saat README ini diperbarui, properti `$fillable` hanya mencantumkan `name`, `email`, dan `password`, belum mencantumkan `role`. Sementara itu, `UserSeeder.php` mengisi atribut `role` melalui `User::updateOrCreate()`. Akibat mass assignment, role Creator berpotensi tidak tersimpan dan akun demo tersebut dapat terbentuk sebagai role default `user`.

Untuk memastikan fitur Creator Studio dapat didemokan, periksa nilai kolom `role` pada tabel `users` setelah seeder dijalankan dan uji login akun Creator. Perbaikan model yang diperlukan adalah memasukkan `role` ke daftar `$fillable` pada `app/Models/User.php`, kemudian jalankan kembali seeder:

```php
protected $fillable = [
    'name',
    'email',
    'password',
    'role',
];
```

Setelah memperbaiki model, jalankan:

```bash
php artisan db:seed --class=UserSeeder
```

Registrasi melalui aplikasi tetap menetapkan role awal sebagai `user`.

## Ringkasan endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/register` | Registrasi akun |
| POST | `/api/login` | Login dan mendapatkan JWT |
| GET | `/api/media` | Mengambil daftar film |
| GET | `/api/media/{id}` | Mengambil detail film |
| GET | `/api/me` | Mengambil informasi pengguna yang login |
| POST | `/api/logout` | Logout dan invalidasi token |
| POST | `/api/media` | Menambahkan film (Creator) |
| PUT/PATCH | `/api/media/{id}` | Mengedit film (Creator) |
| DELETE | `/api/media/{id}` | Menghapus film (Creator) |
| POST | `/api/users/{userId}/collection/{mediaId}` | Menambahkan film ke koleksi |
| GET | `/api/users/{userId}/collection` | Mengambil koleksi pengguna |
| DELETE | `/api/users/{userId}/collection/{mediaId}` | Menghapus film dari koleksi |

Endpoint yang membutuhkan autentikasi menggunakan header:

```http
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## Penanganan status respons

- **200:** Request berhasil.
- **201:** Data berhasil dibuat, misalnya registrasi atau penambahan film.
- **401:** Autentikasi gagal atau token tidak valid/kedaluwarsa.
- **403:** Pengguna tidak memiliki izin untuk mengakses fitur.
- **409:** Konflik data, misalnya film sudah ada di koleksi.
- **422:** Data yang dikirim tidak lolos validasi.

## Troubleshooting

- **Koneksi API gagal:** Pastikan `php artisan serve` masih berjalan dan `API_BASE_URL` di `frontend/js/config.js` sesuai dengan alamat backend.
- **Database tidak ditemukan:** Pastikan database `flipplay_db` sudah dibuat dan konfigurasi `.env` benar.
- **Tabel belum tersedia:** Jalankan `php artisan migrate --seed`.
- **Thumbnail tidak tampil:** Pastikan sudah menjalankan `php artisan storage:link`.
- **Tidak bisa membuka Creator Studio:** Pastikan akun memiliki nilai role `creator` pada database. Periksa catatan akun demo di atas.
- **Sesi berakhir:** Login kembali melalui halaman Login.

## Catatan keamanan

- Jangan mengunggah file `.env` ke repository.
- Jangan menggunakan password akun demo untuk akun pribadi atau produksi.
- Ganti kredensial demo sebelum aplikasi dipublikasikan.
- Gunakan `APP_DEBUG=false` dan kredensial database yang aman untuk lingkungan produksi.

## Pengembang

FlipPlay dikembangkan sebagai proyek pembelajaran integrasi frontend dengan REST API menggunakan Laravel dan JavaScript.
