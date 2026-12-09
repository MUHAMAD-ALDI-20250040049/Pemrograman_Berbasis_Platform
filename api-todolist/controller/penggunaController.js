const db = require('../config/connection');

// GET semua pengguna
const getAllPengguna = (req, res) => {
    db.query('SELECT * FROM pengguna', (err, results) => {
        if (err) return res.status(500).json({ message: 'Gagal mengambil data', error: err.message });
        res.status(200).json({ message: 'Berhasil mengambil data pengguna', data: results });
    });
};

// GET pengguna by ID
const getPenggunaById = (req, res) => {
    const { id } = req.params;
    db.query('SELECT * FROM pengguna WHERE id_user = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error server', error: err.message });
        if (results.length === 0) return res.status(404).json({ message: `Pengguna ID ${id} tidak ditemukan` });
        res.status(200).json({ message: 'Detail pengguna ditemukan', data: results[0] });
    });
};

// POST tambah pengguna
const createPengguna = (req, res) => {
    const { nama_user } = req.body;
    if (!nama_user) return res.status(400).json({ message: 'nama_user wajib diisi!' });

    db.query('INSERT INTO pengguna (nama_user) VALUES (?)', [nama_user], (err, result) => {
        if (err) return res.status(500).json({ message: 'Gagal menambah pengguna', error: err.message });
        res.status(201).json({
            message: 'Pengguna berhasil ditambahkan',
            data: { id_user: result.insertId, nama_user }
        });
    });
};

// PUT update pengguna
const updatePengguna = (req, res) => {
    const { id } = req.params;
    const { nama_user } = req.body;
    db.query('UPDATE pengguna SET nama_user = ? WHERE id_user = ?', [nama_user, id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Gagal update pengguna', error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: `Pengguna ID ${id} tidak ditemukan` });
        res.status(200).json({ message: 'Data pengguna berhasil diperbarui', data: { id_user: id, nama_user } });
    });
};

// DELETE hapus pengguna
const deletePengguna = (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM pengguna WHERE id_user = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Gagal menghapus pengguna', error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: `Pengguna ID ${id} tidak ditemukan` });
        res.status(200).json({ message: `Pengguna ID ${id} berhasil dihapus` });
    });
};

module.exports = {
    getAllPengguna,
    getPenggunaById,
    createPengguna,
    updatePengguna,
    deletePengguna
};