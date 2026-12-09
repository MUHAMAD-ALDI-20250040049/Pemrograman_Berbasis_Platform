const express = require('express');
const router = express.Router();
const penggunaController = require('../controller/penggunaController');
const tugasController = require('../controller/tugasController');

// Endpoint Pengguna
router.get('/pengguna', penggunaController.getAllPengguna);
router.get('/pengguna/:id', penggunaController.getPenggunaById);
router.post('/pengguna', penggunaController.createPengguna);
router.put('/pengguna/:id', penggunaController.updatePengguna);
router.delete('/pengguna/:id', penggunaController.deletePengguna);

// Endpoint Tugas
router.get('/tugas', tugasController.getAllTugas);
router.get('/tugas/:id', tugasController.getTugasById);
router.post('/tugas', tugasController.createTugas);
router.put('/tugas/:id', tugasController.updateTugas);
router.delete('/tugas/:id', tugasController.deleteTugas);

module.exports = router;    