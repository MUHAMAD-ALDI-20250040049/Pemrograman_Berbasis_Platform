const express = require('express');
const app = express();
const db = require('./config/connection');
const mahasiswaRoutes = require('./router/route');

// Middleware untuk membaca request body berformat JSON
app.use(express.json());

// Halaman utama API
app.get('/', (req, res) => {
    res.json({
        message: 'API Mahasiswa Berhasil Berjalan!'
    });
});

// Endpoint pengecekan koneksi database
app.get('/cek-db', (req, res) => {
    db.query('SELECT 1', (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Database gagal terhubung',
                error: err.message
            });
        }
        res.json({
            message: 'Database berhasil terhubung!'
        });
    });
});

// Menggunakan router mahasiswa dengan prefix /api
app.use('/api', mahasiswaRoutes);

// Menjalankan server
app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});