<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $posterSourceDir = database_path('seeders/posters');

        $demoMedia = [
            [
                'title' => 'Interstellar',
                'type' => 'movie',
                'genre' => 'Sci-Fi',
                'release_year' => 2014,
                'description' => 'Sekelompok penjelajah luar angkasa melakukan perjalanan menembus lubang cacing demi mencari planet baru yang dapat dihuni untuk menyelamatkan masa depan umat manusia.',
                'poster_file' => 'real-interstellar.jpg',
            ],
            [
                'title' => 'Inception',
                'type' => 'movie',
                'genre' => 'Sci-Fi',
                'release_year' => 2010,
                'description' => 'Seorang pencuri ulung yang ahli menyusup ke alam mimpi diberi misi tersulit: menanamkan sebuah ide baru ke dalam pikiran bawah sadar seorang pewaris perusahaan.',
                'poster_file' => 'real-inception.jpg',
            ],
            [
                'title' => 'Stranger Things',
                'type' => 'series',
                'genre' => 'Sci-Fi',
                'release_year' => 2016,
                'description' => 'Hilangnya seorang anak di kota kecil Hawkins mengungkap serangkaian eksperimen rahasia, kekuatan supranatural, dan gerbang menuju dimensi misterius Upside Down.',
                'poster_file' => 'real-stranger-things.jpg',
            ],
            [
                'title' => 'The Dark Knight',
                'type' => 'movie',
                'genre' => 'Action',
                'release_year' => 2008,
                'description' => 'Batman bersama Letnan Jim Gordon dan Jaksa Harvey Dent menghadapi ancaman terbesar Gotham saat dalang kriminal anarkis bernama Joker menebar kekacauan tanpa aturan.',
                'poster_file' => 'real-the-dark-knight.jpg',
            ],
            [
                'title' => 'The Raid: Redemption',
                'type' => 'movie',
                'genre' => 'Action',
                'release_year' => 2011,
                'description' => 'Tim pasukan khusus menyerbu sebuah gedung apartemen kumuh yang dikuasai gembong narkoba kejam. Misi rahasia berubah menjadi pertarungan brutal untuk bertahan hidup.',
                'poster_file' => 'real-the-raid.jpg',
            ],
            [
                'title' => 'Dune: Part Two',
                'type' => 'movie',
                'genre' => 'Adventure',
                'release_year' => 2024,
                'description' => 'Paul Atreides bersatu dengan suku Fremen di gurun Arrakis untuk membalas kehancuran keluarganya sekaligus menentukan nasib seluruh galaksi.',
                'poster_file' => 'real-dune-part-two.jpg',
            ],
            [
                'title' => 'One Piece',
                'type' => 'series',
                'genre' => 'Adventure',
                'release_year' => 2023,
                'description' => 'Monkey D. Luffy bersama kru bajak laut Topi Jerami berlayar mengarungi lautan berbahaya demi menemukan harta karun legendaris One Piece dan menjadi Raja Bajak Laut.',
                'poster_file' => 'real-one-piece.jpg',
            ],
            [
                'title' => 'Agak Laen',
                'type' => 'movie',
                'genre' => 'Comedy',
                'release_year' => 2024,
                'description' => 'Empat sahabat penjaga rumah hantu di pasar malam terpaksa menyembunyikan kejadian tak terduga yang justru membuat wahana mereka mendadak viral dan penuh kelucuan.',
                'poster_file' => 'real-agak-laen.jpg',
            ],
            [
                'title' => 'The Grand Budapest Hotel',
                'type' => 'movie',
                'genre' => 'Comedy',
                'release_year' => 2014,
                'description' => 'Petualangan eksentrik seorang concierge legendaris dan pelayan mudanya ketika terseret misteri pencurian lukisan berharga di sebuah hotel mewah Eropa.',
                'poster_file' => 'real-grand-budapest.jpg',
            ],
            [
                'title' => 'Oppenheimer',
                'type' => 'movie',
                'genre' => 'Drama',
                'release_year' => 2023,
                'description' => 'Kisah nyata fisikawan teoretis J. Robert Oppenheimer yang memimpin Proyek Manhattan dan harus menghadapi dilema moral setelah penciptaan bom atom.',
                'poster_file' => 'real-oppenheimer.jpg',
            ],
            [
                'title' => 'Laskar Pelangi',
                'type' => 'movie',
                'genre' => 'Drama',
                'release_year' => 2008,
                'description' => 'Sepuluh anak pemberani di Pulau Belitung berjuang meraih mimpi melalui pendidikan di sebuah sekolah sederhana dengan dukungan guru yang penuh dedikasi.',
                'poster_file' => 'real-laskar-pelangi.jpg',
            ],
            [
                'title' => 'The Last of Us',
                'type' => 'series',
                'genre' => 'Drama',
                'release_year' => 2023,
                'description' => 'Dua dekade setelah pandemi menghancurkan peradaban, seorang penyelundup tangguh harus mengawal seorang remaja melewati Amerika yang berbahaya demi harapan masa depan.',
                'poster_file' => 'real-the-last-of-us.jpg',
            ],
            [
                'title' => 'Spirited Away',
                'type' => 'movie',
                'genre' => 'Animation',
                'release_year' => 2001,
                'description' => 'Seorang gadis cilik bernama Chihiro tersesat ke dunia arwah dan harus bekerja di pemandian mistis demi membebaskan kedua orang tuanya yang dikutuk.',
                'poster_file' => 'real-spirited-away.jpg',
            ],
            [
                'title' => 'Spider-Man: Into the Spider-Verse',
                'type' => 'movie',
                'genre' => 'Animation',
                'release_year' => 2018,
                'description' => 'Remaja Brooklyn Miles Morales mendapatkan kekuatan laba-laba dan bekerja sama dengan para Spider-Hero dari berbagai dimensi untuk menghentikan keruntuhan realitas.',
                'poster_file' => 'real-spider-verse.jpg',
            ],
            [
                'title' => 'Parasite',
                'type' => 'movie',
                'genre' => 'Thriller',
                'release_year' => 2019,
                'description' => 'Keluarga sederhana secara perlahan menyusup ke dalam kehidupan sebuah keluarga kaya, memicu rangkaian tipu daya dan ketegangan sosial yang tak terbendung.',
                'poster_file' => 'real-parasite.jpg',
            ],
            [
                'title' => 'Breaking Bad',
                'type' => 'series',
                'genre' => 'Thriller',
                'release_year' => 2008,
                'description' => 'Seorang guru kimia SMA yang didiagnosis sakit keras beralih ke dunia kriminal demi menjamin masa depan keluarganya, namun perlahan berubah menjadi figur berbahaya.',
                'poster_file' => 'real-breaking-bad.jpg',
            ],
        ];

        $disk = Storage::disk('public');

        foreach ($demoMedia as $item) {
            $thumbnailPath = 'thumbnails/' . $item['poster_file'];
            $sourceFile = $posterSourceDir . DIRECTORY_SEPARATOR . $item['poster_file'];

            if (File::exists($sourceFile) && !$disk->exists($thumbnailPath)) {
                $disk->put($thumbnailPath, File::get($sourceFile));
            }

            // Idempotent: tidak membuat duplikat dan tidak menimpa film yang sudah ada
            Media::firstOrCreate(
                ['title' => $item['title']],
                [
                    'type' => $item['type'],
                    'genre' => $item['genre'],
                    'release_year' => $item['release_year'],
                    'description' => $item['description'],
                    'thumbnail' => $disk->exists($thumbnailPath) ? $thumbnailPath : null,
                ]
            );
        }
    }
}
