# FlipPlay

FlipPlay adalah aplikasi web katalog dan koleksi film. Pengguna dapat melihat daftar film, membuat akun, login, dan menyimpan film ke koleksi pribadi. Pengguna dengan role `creator` dapat mengelola data film melalui halaman Creator Studio.

## Teknologi

- **Backend:** Laravel 12, PHP 8.2 atau lebih baru
- **Autentikasi API:** JWT (`tymon/jwt-auth`)
- **Database:** MySQL
- **Frontend:** HTML, CSS, dan JavaScript (Vanilla)
- **Penyimpanan gambar:** Laravel Storage (disk `public`)

## Fitur

- Registrasi, login, dan logout.
- Autentikasi menggunakan token JWT.
- Pengaturan akses berdasarkan role `user` dan `creator`.
- Menampilkan daftar dan detail film.
- Creator dapat menambah, mengedit, dan menghapus film.
- Creator dapat mengunggah thumbnail film.
- Pengguna dapat menambahkan film ke koleksi dan menghapusnya dari koleksi.
- Penanganan respons API seperti 401, 403, dan validasi 422.

## Struktur proyek

```text
FlipPlay/
├── app/                 # Controller, model, dan middleware Laravel
├── bootstrap/
├── config/
├── database/
│   ├── migrations/      # Struktur tabel database
│   └── seeders/         # Data awal / akun demo
├── public/              # File publik Laravel
├── routes/
│   └── api.php          # Daftar endpoint API
├── storage/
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

## Cara menjalankan backend

### 1. Clone repository

Jika repository belum ada di komputer:

```bash
git clone https://github.com/mpidermen/FlipPlay.git
cd FlipPlay
```

Jika folder proyek sudah tersedia, buka terminal pada folder proyek tersebut.

### 2. Install dependency Laravel

```bash
composer install
```

### 3. Buat file konfigurasi environment

Salin `.env.example` menjadi `.env`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

Command Prompt:

```cmd
copy .env.example .env
```

### 4. Atur koneksi database

Buat database MySQL dengan nama `flipplay_db`, kemudian ubah bagian database di file `.env` menjadi sesuai konfigurasi MySQL lokal:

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

Sesuaikan `DB_USERNAME` dan `DB_PASSWORD` dengan konfigurasi MySQL di perangkat masing-masing. Contoh di atas menggunakan user `root` tanpa password, yang umum pada konfigurasi Laragon lokal.

> Catatan: `.env.example` pada repository saat ini menggunakan SQLite sebagai konfigurasi bawaan. Untuk menjalankan proyek dengan database MySQL, ubah konfigurasi `.env` seperti contoh di atas.

### 5. Generate application key dan JWT secret

```bash
php artisan key:generate
php artisan jwt:secret
```

### 6. Jalankan migration dan seeder

```bash
php artisan migrate --seed
```

Perintah tersebut membuat tabel berdasarkan migration dan menjalankan `DatabaseSeeder`, yang memanggil `UserSeeder` untuk memasukkan data akun demo.

Jika database berisi data yang masih diperlukan, jangan menggunakan `migrate:fresh` karena perintah tersebut menghapus seluruh tabel sebelum membuatnya kembali.

### 7. Buat symbolic link untuk file upload

```bash
php artisan storage:link
```

Perintah ini membuat akses publik ke file yang disimpan pada Laravel Storage, termasuk thumbnail film.

### 8. Jalankan server Laravel

```bash
php artisan serve
```

Secara default backend berjalan di:

```text
http://127.0.0.1:8000
```

Base URL API:

```text
http://127.0.0.1:8000/api
```

Biarkan terminal backend tetap berjalan selama aplikasi digunakan.

## Cara menjalankan frontend

Frontend FlipPlay menggunakan HTML, CSS, dan JavaScript biasa, sehingga tidak memerlukan proses build npm.

1. Buka folder proyek `FlipPlay` di Visual Studio Code.
2. Pastikan backend Laravel sudah berjalan.
3. Buka folder `frontend`.
4. Klik kanan file `index.html`.
5. Pilih **Open with Live Server**.
6. Browser akan membuka halaman frontend melalui alamat Live Server.

Halaman yang tersedia:

- `index.html` — halaman utama.
- `login.html` — halaman login.
- `register.html` — halaman registrasi.
- `creator-studio.html` — halaman pengelolaan film untuk Creator.
- `collection.html` — halaman koleksi film pengguna.

### Konfigurasi alamat API

Alamat backend diatur melalui `frontend/js/config.js`:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000/api";
```

Jika backend berjalan pada host atau port yang berbeda, sesuaikan nilai tersebut. Pastikan alamat ini dapat diakses oleh browser frontend.

## Akun demo

File `database/seeders/UserSeeder.php` mendefinisikan akun berikut:

| Role yang ditetapkan seeder | Email | Password |
|---|---|---|
| Creator | bagas@gmail.com | password123 |
| User | dila@gmail.com | password123 |
| User | rendi@gmail.com | password123 |

Akun tersebut dimasukkan ketika menjalankan:

```bash
php artisan db:seed
```

**Penting sebelum demo:** definisi akun di seeder menunjukkan role yang dimaksud, tetapi pastikan kolom `role` tersedia pada tabel `users` dan nilai role benar-benar tersimpan. Pada kode model `app/Models/User.php` saat dokumentasi ini dibuat, properti `$fillable` belum mencantumkan `role`. Karena itu, akun Creator perlu diuji dengan login dan akses Creator Studio sebelum dipakai presentasi. Jangan menganggap akun Creator siap digunakan hanya karena seeder sudah dijalankan.

Registrasi melalui halaman aplikasi menetapkan role awal sebagai `user`.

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

Endpoint yang memerlukan autentikasi harus menyertakan header:

```http
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## Penanganan status respons

- **200:** Request berhasil.
- **201:** Data berhasil dibuat, misalnya registrasi atau penambahan film.
- **401:** Autentikasi gagal atau token tidak valid/kedaluwarsa.
- **403:** Pengguna tidak memiliki izin untuk mengakses fitur.
- **422:** Data yang dikirim tidak lolos validasi.

## Catatan keamanan

- Jangan mengunggah file `.env` ke repository.
- Jangan menggunakan password akun demo untuk akun pribadi atau produksi.
- Ganti kredensial demo sebelum aplikasi dipublikasikan.
- Gunakan konfigurasi `APP_DEBUG=false` dan kredensial database yang aman untuk lingkungan produksi.

## Pengembang

Proyek FlipPlay dikembangkan sebagai proyek pembelajaran integrasi frontend dengan REST API menggunakan Laravel dan JavaScript.
