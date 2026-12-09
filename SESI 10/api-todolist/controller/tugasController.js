const db = require('../config/connection');

// 1. GET: Lihat semua tugas (beserta nama pemilik tugasnya)
const getAllTugas = (req, res) => {
    const sql = `
        SELECT tugas.*, pengguna.nama_user 
        FROM tugas 
        JOIN pengguna ON tugas.id_user = pengguna.id_user
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ message: 'Gagal mengambil data tugas', error: err.message });
        res.status(200).json({ message: 'Berhasil mengambil semua tugas', data: results });
    });
};

// 2. GET by ID: Lihat detail 1 tugas
const getTugasById = (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT tugas.*, pengguna.nama_user 
        FROM tugas 
        JOIN pengguna ON tugas.id_user = pengguna.id_user 
        WHERE tugas.id_tugas = ?
    `;
    db.query(sql, [id], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error server', error: err.message });
        if (results.length === 0) return res.status(404).json({ message: `Tugas ID ${id} tidak ditemukan` });
        res.status(200).json({ message: 'Detail tugas ditemukan', data: results[0] });
    });
};

// 3. POST: Tambah tugas baru
const createTugas = (req, res) => {
    const { judul, deskripsi, status, tanggal_deadline, id_user } = req.body;

    if (!judul || !id_user) {
        return res.status(400).json({ message: 'judul dan id_user wajib diisi!' });
    }

    const sql = 'INSERT INTO tugas (judul, deskripsi, status, tanggal_deadline, id_user) VALUES (?, ?, ?, ?, ?)';
    const statusTugas = status || 'Pending';

    db.query(sql, [judul, deskripsi, statusTugas, tanggal_deadline, id_user], (err, result) => {
        if (err) return res.status(500).json({ message: 'Gagal menambah tugas (pastikan id_user terdaftar)', error: err.message });
        res.status(201).json({
            message: 'Tugas berhasil ditambahkan',
            data: { id_tugas: result.insertId, judul, deskripsi, status: statusTugas, tanggal_deadline, id_user }
        });
    });
};

// 4. PUT: Edit tugas
const updateTugas = (req, res) => {
    const { id } = req.params;
    const { judul, deskripsi, status, tanggal_deadline } = req.body;

    const sql = 'UPDATE tugas SET judul = ?, deskripsi = ?, status = ?, tanggal_deadline = ? WHERE id_tugas = ?';
    db.query(sql, [judul, deskripsi, status, tanggal_deadline, id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Gagal memperbarui tugas', error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: `Tugas ID ${id} tidak ditemukan` });
        res.status(200).json({
            message: 'Tugas berhasil diperbarui',
            data: { id_tugas: id, judul, deskripsi, status, tanggal_deadline }
        });
    });
};

// 5. DELETE: Hapus tugas
const deleteTugas = (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM tugas WHERE id_tugas = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Gagal menghapus tugas', error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: `Tugas ID ${id} tidak ditemukan` });
        res.status(200).json({ message: `Tugas ID ${id} berhasil dihapus` });
    });
};

module.exports = { getAllTugas, getTugasById, createTugas, updateTugas, deleteTugas };