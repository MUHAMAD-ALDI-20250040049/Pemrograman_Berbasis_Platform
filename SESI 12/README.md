# Praktikum TMDb API - Sesi 12

Project Node.js dan Express untuk mengakses Public API TMDb, menerapkan validasi query menggunakan middleware, serta menangani error.

## Teknologi
- Node.js (disarankan versi 18 atau lebih baru)
- Express.js
- dotenv
- TMDb API

## Struktur folder

```text
praktik-tmdb-api/
├── middleware/
│   ├── validateQuery.js
│   └── errorHandler.js
├── .env.example
├── .gitignore
├── app.js
├── package.json
└── README.md
```

## Cara menjalankan

1. Pastikan Node.js versi 18 atau lebih baru sudah terpasang.
2. Buka terminal di folder project.
3. Install package:

   ```bash
   npm install
   ```

4. Salin `.env.example` menjadi `.env`.
5. Isi `TMDB_API_KEY` pada file `.env` dengan API Key milik sendiri. Jangan unggah file `.env` ke GitHub.
6. Jalankan server:

   ```bash
   npm start
   ```

7. Buka `http://localhost:3000/` untuk memeriksa server.

## Endpoint

### Pencarian film

```http
GET /movie/search?q=avatar
```

Contoh URL lokal:

```text
http://localhost:3000/movie/search?q=avatar
```

Respons sukses berupa JSON dengan `status`, `jumlah_data`, dan array `data` yang berisi id, judul, tanggal rilis, serta rating film.

## Skenario pengujian

| No. | Skenario | Contoh request | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Query tidak diisi | `/movie/search` | HTTP 400 |
| 2 | Query kurang dari 3 karakter | `/movie/search?q=it` | HTTP 400 |
| 3 | Pencarian film valid | `/movie/search?q=avatar` | HTTP 200 jika API berhasil dan hasil tersedia |
| 4 | Film tidak ditemukan | `/movie/search?q=xyzabc123` | HTTP 404 jika hasil TMDb kosong |
| 5 | API Key tidak valid | Cari film dengan API Key salah | HTTP 401 |
| 6 | Koneksi bermasalah | Putus koneksi lalu kirim request | Error ditangani middleware; status dapat berupa 500 |

Hasil pencarian bergantung pada respons TMDb saat aplikasi dijalankan. Ambil screenshot dari Postman atau browser untuk bukti pengujian aktual.

## Catatan
- API Key TMDb disimpan di `.env`.
- File `.env` dan `node_modules` dikecualikan oleh `.gitignore`.
- `fetch` tersedia secara bawaan pada Node.js 18+.
