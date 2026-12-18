const express = require('express');
const app = express();
const port = 3000;

// Import semua middleware
const logging = require('./middleware/logging');
const validasiProduk = require('./middleware/validasiProduk');
const auth = require('./middleware/auth');

// Middleware global untuk parsing JSON & logging
app.use(express.json());
app.use(logging);

// Data dummy sementara
let produkList = [
  { id: 1, nama: "Laptop Gaming", harga: 15000000 }
];

// Endpoint GET
app.get('/produk', (req, res) => {
  res.json({
    message: "Berhasil mengambil data produk",
    data: produkList
  });
});

// Praktikum 2: Endpoint POST dengan validasiProduk
app.post('/produk', validasiProduk, (req, res) => {
  const { nama, harga } = req.body;
  const produkBaru = {
    id: produkList.length + 1,
    nama,
    harga
  };
  produkList.push(produkBaru);

  res.status(201).json({
    message: "Produk berhasil ditambahkan",
    data: produkBaru
  });
});

// Praktikum 3: Endpoint DELETE dengan auth
app.delete('/produk/:id', auth, (req, res) => {
  const id = parseInt(req.params.id);
  const index = produkList.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Produk tidak ditemukan" });
  }

  produkList.splice(index, 1);
  res.json({
    message: `Produk dengan ID ${id} berhasil dihapus`
  });
});

// Jalankan server
app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});